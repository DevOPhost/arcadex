"use client";

import { useCallback, useEffect, useState } from "react";
import StatusBadge from "./StatusBadge";

type AdminUser = {
  id: string;
  username: string | null;
  display_name: string | null;
  level: number;
  xp: number;
  x_coins: number;
  status: "active" | "blocked";
  matches: number;
  roles: string[];
};

export default function AdminUsersManager() {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    const response = await fetch(`/api/admin/users?${params.toString()}`);
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      setError(payload?.error ?? "Não foi possível carregar usuários.");
      setLoading(false);
      return;
    }
    setRows(payload.rows ?? []);
    setTotal(payload.total ?? 0);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function runAction(userId: string, body: Record<string, unknown>, success: string) {
    setPendingId(userId);
    setMessage("");
    setError("");

    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...body }),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);

    if (!response.ok) {
      setError(payload?.error ?? "Não foi possível executar a ação.");
      return;
    }

    setMessage(success);
    await reload();
  }

  return (
    <div className="space-y-4">
      {(message || error) && (
        <p className={`rounded-xl border px-4 py-3 font-body text-xs ${error ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-cyan/20 bg-cyan/10 text-cyan"}`}>
          {error || message}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-white/8 bg-panel">
        <table className="w-full min-w-[880px] text-left">
          <thead>
            <tr className="border-b border-white/8 font-mono text-[10px] uppercase tracking-wider text-muted">
              <th className="px-5 py-3 font-medium">Jogador</th>
              <th className="px-5 py-3 font-medium">Nível</th>
              <th className="px-5 py-3 font-medium">XP</th>
              <th className="px-5 py-3 font-medium">X-Coins</th>
              <th className="px-5 py-3 font-medium">Partidas</th>
              <th className="px-5 py-3 font-medium">Roles</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading && (
              <tr><td colSpan={8} className="px-5 py-5 font-body text-sm text-muted">Carregando...</td></tr>
            )}
            {!loading && rows.map((user) => {
              const isAdmin = user.roles.includes("admin");
              return (
                <tr key={user.id}>
                  <td className="px-5 py-3">
                    <p className="font-body text-sm text-ink">{user.display_name || user.username || user.id.slice(0, 8)}</p>
                    <p className="font-mono text-[10px] text-muted">{user.id}</p>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">Nv. {user.level}</td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">{user.xp.toLocaleString("pt-BR")}</td>
                  <td className="px-5 py-3 font-mono text-xs text-amber">{user.x_coins.toLocaleString("pt-BR")}</td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">{user.matches}</td>
                  <td className="px-5 py-3 font-body text-xs text-muted">{user.roles.join(", ") || "user"}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={user.status === "active" ? "Ativo" : "Bloqueado"} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => runAction(user.id, { action: isAdmin ? "removeRole" : "addRole", role: "admin" }, isAdmin ? "Admin removido." : "Admin promovido.")}
                        disabled={pendingId === user.id}
                        className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-cyan/40 hover:text-ink disabled:opacity-60"
                      >
                        {isAdmin ? "Remover admin" : "Promover admin"}
                      </button>
                      <button
                        onClick={() => runAction(user.id, { action: "setStatus", status: user.status === "active" ? "blocked" : "active" }, "Status atualizado.")}
                        disabled={pendingId === user.id}
                        className="rounded-full border border-white/10 px-3 py-1.5 font-body text-xs text-muted transition hover:border-violet/40 hover:text-ink disabled:opacity-60"
                      >
                        {user.status === "active" ? "Bloquear" : "Desbloquear"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
          Página {page} · {total.toLocaleString("pt-BR")} usuário{total === 1 ? "" : "s"}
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
