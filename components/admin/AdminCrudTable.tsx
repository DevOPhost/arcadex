"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type RowValue = string | number | boolean | null | undefined;
type AdminRow = Record<string, RowValue>;

export type AdminField = {
  key: string;
  label: string;
  type: "text" | "number" | "checkbox" | "select";
  options?: string[];
  readOnly?: boolean;
};

type Props = {
  endpoint: string;
  fields: AdminField[];
  createDefaults?: AdminRow;
  allowCreate?: boolean;
  emptyLabel: string;
};

function valueForField(row: AdminRow, field: AdminField) {
  const value = row[field.key];
  if (field.type === "checkbox") return Boolean(value);
  return value ?? "";
}

export default function AdminCrudTable({
  endpoint,
  fields,
  createDefaults = {},
  allowCreate = false,
  emptyLabel,
}: Props) {
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [draft, setDraft] = useState<AdminRow>(createDefaults);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const pageSize = 20;

  const editableFields = useMemo(() => fields.filter((field) => !field.readOnly), [fields]);

  const reload = useCallback(async (fresh = false) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        ...(fresh ? { refresh: String(Date.now()) } : {}),
      });
      const response = await fetch(`${endpoint}?${params.toString()}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error ?? "Não foi possível carregar dados.");
      setRows(payload.rows ?? []);
      setTotal(payload.total ?? payload.rows?.length ?? 0);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar dados.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, page]);

  useEffect(() => {
    void reload();
  }, [reload]);

  function updateLocalRow(id: string, key: string, value: RowValue) {
    setRows((current) => current.map((row) => String(row.id) === id ? { ...row, [key]: value } : row));
  }

  function updateDraft(key: string, value: RowValue) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function save(row: AdminRow) {
    const id = String(row.id);
    setPendingId(id);
    setMessage("");
    setError("");

    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);

    if (!response.ok) {
    setError(payload?.error ?? "Não foi possível salvar.");
      return;
    }

    setMessage("Alteração salva e auditada.");
    await reload(true);
  }

  async function createRow() {
    setPendingId("new");
    setMessage("");
    setError("");

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);

    if (!response.ok) {
    setError(payload?.error ?? "Não foi possível criar.");
      return;
    }

    setDraft(createDefaults);
    setMessage("Registro criado e auditado.");
    setPage(1);
    await reload(true);
  }

  function renderField(row: AdminRow, field: AdminField, onChange: (value: RowValue) => void) {
    if (field.type === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={Boolean(valueForField(row, field))}
          disabled={field.readOnly}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 accent-violet"
          aria-label={field.label}
        />
      );
    }

    if (field.type === "select") {
      return (
        <select
          value={String(valueForField(row, field))}
          disabled={field.readOnly}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-white/10 bg-void px-2 py-1.5 font-body text-xs text-ink outline-none transition focus:border-cyan"
        >
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>{option || "Nenhum"}</option>
          ))}
        </select>
      );
    }

    return (
      <input
        type={field.type}
        value={String(valueForField(row, field))}
        readOnly={field.readOnly}
        onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)}
        className="w-full rounded-lg border border-white/10 bg-void px-2 py-1.5 font-body text-xs text-ink outline-none transition read-only:text-muted focus:border-cyan"
      />
    );
  }

  return (
    <div className="space-y-4">
      {(message || error) && (
        <p className={`rounded-xl border px-4 py-3 font-body text-xs ${error ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-cyan/20 bg-cyan/10 text-cyan"}`}>
          {error || message}
        </p>
      )}

      {allowCreate && (
        <div className="rounded-2xl border border-white/8 bg-panel p-4">
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
            {editableFields.map((field) => (
              <label key={field.key} className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{field.label}</span>
                {renderField(draft, field, (value) => updateDraft(field.key, value))}
              </label>
            ))}
          </div>
          <button
            onClick={createRow}
            disabled={pendingId === "new"}
            className="mt-4 rounded-full bg-violet px-4 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 disabled:opacity-60"
          >
            {pendingId === "new" ? "Criando..." : "Criar"}
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-white/8 bg-panel">
        <table className="w-full min-w-[900px] text-left">
          <thead>
            <tr className="border-b border-white/8 font-mono text-[10px] uppercase tracking-wider text-muted">
              {fields.map((field) => (
                <th key={field.key} className="px-4 py-3 font-medium">{field.label}</th>
              ))}
              <th className="px-4 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading && (
              <tr><td colSpan={fields.length + 1} className="px-4 py-5 font-body text-sm text-muted">Carregando...</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={fields.length + 1} className="px-4 py-5 font-body text-sm text-muted">{emptyLabel}</td></tr>
            )}
            {!loading && rows.map((row) => {
              const id = String(row.id);
              return (
                <tr key={id}>
                  {fields.map((field) => (
                    <td key={field.key} className="px-4 py-3 align-top">
                      {renderField(row, field, (value) => updateLocalRow(id, field.key, value))}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right align-top">
                    <button
                      onClick={() => save(row)}
                      disabled={pendingId === id}
                      className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-60"
                    >
                      {pendingId === id ? "Salvando..." : "Salvar"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
          Página {page} · {total.toLocaleString("pt-BR")} registro{total === 1 ? "" : "s"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1 || loading}
            className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={loading || page * pageSize >= total}
            className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
