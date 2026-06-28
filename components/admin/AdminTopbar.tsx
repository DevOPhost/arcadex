import { ShieldAlert } from "lucide-react";

export default function AdminTopbar({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/8 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-1 font-body text-sm text-muted">{subtitle}</p>
      </div>
      <span className="flex w-fit items-center gap-1.5 rounded-full border border-amber/30 bg-amber/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-amber">
        <ShieldAlert className="h-3 w-3" />
        Operacao segura
      </span>
    </div>
  );
}
