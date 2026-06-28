import Navbar from "./Navbar";
import Footer from "./Footer";
import BrandMark from "./BrandMark";

type Section = {
  title: string;
  body: string[];
};

export default function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
}) {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <section className="mx-auto max-w-5xl px-6 py-14">
        <div className="rounded-3xl border border-white/8 bg-panel p-6 sm:p-8">
          <BrandMark />
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-cyan">{eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-3xl font-body text-base leading-relaxed text-muted">{intro}</p>
          <p className="mt-4 font-body text-xs text-muted">
            Ultima atualizacao: 26 de junho de 2026.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          {sections.map((section, index) => (
            <section key={section.title} className="rounded-3xl border border-white/8 bg-panel/70 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink">{section.title}</h2>
              <div className="mt-4 space-y-3">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="font-body text-sm leading-relaxed text-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
