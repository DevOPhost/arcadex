export default function StatusBadge({ status }: { status: "Ativo" | "Inativo" | "Publicado" | "Ativa" | "Bloqueado" }) {
  const positive = status === "Ativo" || status === "Publicado" || status === "Ativa";

  return (
    <span
      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
        positive ? "border-cyan/30 text-cyan" : "border-white/15 text-muted"
      }`}
    >
      {status}
    </span>
  );
}
