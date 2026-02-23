import { useLanguage } from '@/contexts/LanguageContext';

const ReleasesSection = () => {
  const { t } = useLanguage();

  const releases = [
    {
      artist: 'Anwar',
      title: 'Lights',
      year: '2025',
      status: t.releases.outNow,
      live: true,
      gradient: 'linear-gradient(135deg, #1a1209 0%, #2a1f0a 60%, #3a2f1a 100%)',
    },
    {
      artist: '???',
      title: t.releases.tba,
      year: '2025',
      status: t.releases.comingSoon,
      live: false,
      gradient: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)',
    },
    {
      artist: '???',
      title: t.releases.tba,
      year: '2025',
      status: t.releases.comingSoon,
      live: false,
      gradient: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)',
    },
  ];

  return (
    <section id="releases" className="bg-surface py-24 md:py-32 px-6 md:px-12" aria-label={t.releases.sectionTitle}>
      <div className="max-w-[1200px] mx-auto">
        <p className="small-caps text-primary text-xs tracking-[0.2em] mb-16 reveal">{t.releases.sectionTitle}</p>

        <div className="grid md:grid-cols-3 gap-6">
          {releases.map((release, i) => (
            <article key={i} className="group reveal">
              {/* Album art placeholder */}
              <div
                className="aspect-square mb-5 overflow-hidden"
                style={{ background: release.gradient }}
              >
                {release.live && (
                  <div className="w-full h-full flex items-end p-6">
                    <span className="font-script text-primary text-4xl italic opacity-60">Lights</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <p className="font-editorial text-foreground text-lg">{release.artist}</p>
              <p className="font-ui text-primary italic text-sm mt-1">{release.title}</p>
              <div className="flex items-center gap-2 mt-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    release.live ? 'bg-primary' : 'bg-muted-foreground/40'
                  }`}
                />
                <span className={`font-ui text-[0.65rem] tracking-[0.15em] uppercase ${
                  release.live ? 'text-primary' : 'text-muted-foreground'
                }`}>
                  {release.status}
                </span>
                <span className="text-muted-foreground text-xs ml-auto">{release.year}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReleasesSection;
