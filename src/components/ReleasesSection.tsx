import { useLanguage } from '@/contexts/LanguageContext';

const ReleasesSection = () => {
  const { t } = useLanguage();
  const releases = [
    { title: t.releases.teaser2025, year: '2025', ref: 'SBR—001' },
    { title: t.releases.teaser2026, year: '2026', ref: 'SBR—002' },
  ];

  return (
    <section id="releases" className="overflow-hidden bg-background px-6 py-24 md:px-12 md:py-32" aria-label={t.releases.sectionTitle}>
      <div className="mx-auto max-w-[1400px]">
        <header className="grid gap-5 border-b border-border pb-8 md:grid-cols-12 md:items-end">
          <p className="font-ui text-xs font-semibold uppercase text-primary md:col-span-3">02 — {t.releases.sectionTitle}</p>
          <h2 className="font-editorial text-[clamp(4rem,10vw,9rem)] uppercase leading-[0.8] text-foreground md:col-span-9">Next<br />chapters</h2>
        </header>

        <div className="divide-y divide-border">
          {releases.map((release, index) => (
            <article key={release.ref} className="group grid gap-5 py-8 md:grid-cols-12 md:items-center" data-reveal>
              <p className="font-ui text-xs text-muted-foreground md:col-span-3">{release.ref}</p>
              <div className="md:col-span-6">
                <p className="font-editorial text-[clamp(2.8rem,6vw,5.5rem)] uppercase leading-none text-foreground transition-colors group-hover:text-primary">{release.title}</p>
                <p className="mt-2 font-ui text-xs font-semibold uppercase text-primary">{t.releases.comingSoon}</p>
              </div>
              <p className="font-editorial text-5xl text-muted-foreground md:col-span-3 md:text-right">{release.year}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReleasesSection;