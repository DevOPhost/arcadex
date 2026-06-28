"use client";

import { useCallback, useEffect, useState } from "react";

type SecurityMatch = {
  id: string;
  user_id: string;
  game_id: string;
  score_value: number;
  score_unit: string;
  result: string | null;
  duration_ms: number | null;
  validation_status: string;
  security_flags: unknown;
  validation_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
  invalidated_at: string | null;
};

type SecurityEvent = {
  id: string;
  user_id: string | null;
  match_id: string | null;
  event_type: string;
  severity: string;
  flags: unknown;
  created_at: string;
  reviewed_at: string | null;
};

type AuditLog = {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: unknown;
  created_at: string;
};

export default function AdminSecurityReview() {
  const [matches, setMatches] = useState<SecurityMatch[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totals, setTotals] = useState({ matches: 0, events: 0, auditLogs: 0 });
  const pageSize = 20;

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await fetch(`/api/admin/security?${params.toString()}`);
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      setError(payload?.error ?? "Não foi possível carregar segurança.");
      setLoading(false);
      return;
    }

    setMatches(payload.matches ?? []);
    setEvents(payload.events ?? []);
    setAuditLogs(payload.auditLogs ?? []);
    setTotals(payload.totals ?? { matches: 0, events: 0, auditLogs: 0 });
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function review(matchId: string, action: "review" | "invalidate") {
    setPendingId(matchId);
    setMessage("");
    setError("");

    const response = await fetch("/api/admin/security", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId, action }),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);

    if (!response.ok) {
      setError(payload?.error ?? "Não foi possível revisar a partida.");
      return;
    }

    setMessage(action === "invalidate" ? "Partida invalidada e auditada." : "Partida marcada como revisada.");
    await reload();
  }

  function flagsLabel(flags: unknown) {
    if (Array.isArray(flags)) return flags.join(", ");
    if (typeof flags === "string") return flags;
    return JSON.stringify(flags ?? []);
  }

  return (
    <div className="space-y-8">
      {(message || error) && (
        <p className={`rounded-xl border px-4 py-3 font-body text-xs ${error ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-cyan/20 bg-cyan/10 text-cyan"}`}>
          {error || message}
        </p>
      )}

      <section className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">Partidas em revisão</p>
        <div className="overflow-x-auto rounded-2xl border border-white/8 bg-panel">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="border-b border-white/8 font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="px-4 py-3 font-medium">Partida</th>
                <th className="px-4 py-3 font-medium">Jogo</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && <tr><td colSpan={6} className="px-4 py-5 font-body text-sm text-muted">Carregando...</td></tr>}
              {!loading && matches.length === 0 && <tr><td colSpan={6} className="px-4 py-5 font-body text-sm text-muted">Nenhuma partida suspeita recente.</td></tr>}
              {!loading && matches.map((match) => (
                <tr key={match.id}>
                  <td className="px-4 py-3">
                    <p className="font-mono text-[10px] text-muted">{match.id}</p>
                    <p className="font-body text-xs text-muted">{new Date(match.created_at).toLocaleString("pt-BR")}</p>
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-ink">{match.game_id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{match.score_value} {match.score_unit}</td>
                  <td className="px-4 py-3 font-mono text-xs text-amber">{match.validation_status}</td>
                  <td className="px-4 py-3 font-body text-xs text-muted">{flagsLabel(match.security_flags)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => review(match.id, "review")}
                        disabled={pendingId === match.id || Boolean(match.reviewed_at)}
                        className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-50"
                      >
                        Revisar
                      </button>
                      <button
                        onClick={() => review(match.id, "invalidate")}
                        disabled={pendingId === match.id || Boolean(match.invalidated_at)}
                        className="rounded-full border border-red-400/30 px-3 py-1.5 font-body text-xs text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
                      >
                        Invalidar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Eventos de segurança</p>
        <div className="overflow-x-auto rounded-2xl border border-white/8 bg-panel">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-white/8 font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="px-4 py-3 font-medium">Evento</th>
                <th className="px-4 py-3 font-medium">Severidade</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium">Criado em</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && <tr><td colSpan={4} className="px-4 py-5 font-body text-sm text-muted">Carregando...</td></tr>}
              {!loading && events.length === 0 && <tr><td colSpan={4} className="px-4 py-5 font-body text-sm text-muted">Nenhum evento recente.</td></tr>}
              {!loading && events.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-3 font-body text-sm text-ink">{event.event_type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-amber">{event.severity}</td>
                  <td className="px-4 py-3 font-body text-xs text-muted">{flagsLabel(event.flags)}</td>
                  <td className="px-4 py-3 font-body text-xs text-muted">{new Date(event.created_at).toLocaleString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet">Auditoria administrativa</p>
        <div className="overflow-x-auto rounded-2xl border border-white/8 bg-panel">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-white/8 font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="px-4 py-3 font-medium">Ação</th>
                <th className="px-4 py-3 font-medium">Entidade</th>
                <th className="px-4 py-3 font-medium">Responsável</th>
                <th className="px-4 py-3 font-medium">Criado em</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && <tr><td colSpan={4} className="px-4 py-5 font-body text-sm text-muted">Carregando...</td></tr>}
              {!loading && auditLogs.length === 0 && <tr><td colSpan={4} className="px-4 py-5 font-body text-sm text-muted">Nenhuma ação administrativa registrada.</td></tr>}
              {!loading && auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-body text-sm text-ink">{log.action}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {log.entity_type}{log.entity_id ? ` · ${log.entity_id}` : ""}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{log.actor_id ?? "sistema"}</td>
                  <td className="px-4 py-3 font-body text-xs text-muted">{new Date(log.created_at).toLocaleString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
          Página {page} · {totals.matches} partidas · {totals.events} eventos · {totals.auditLogs} ações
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
            disabled={loading || page * pageSize >= Math.max(totals.matches, totals.events, totals.auditLogs)}
            className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
