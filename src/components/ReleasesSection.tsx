import { useRef, useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
const fanTransforms = [
  { rotate: -4, x: -120 },
  { rotate: 4, x: 120 },
];

const ReleasesSection = () => {
  const { t } = useLanguage();
  const fanRef = useRef<HTMLDivElement>(null);
  const [fanned, setFanned] = useState(false);

  useEffect(() => {
    if (!fanRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFanned(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(fanRef.current);
    return () => obs.disconnect();
  }, []);

  const releases = [
    {
      artist: 'Streambox Records',
      title: t.releases.teaser2025,
      year: '2025',
      status: t.releases.comingSoon,
      live: false,
      gradient: 'linear-gradient(145deg, hsl(0 0% 6%) 0%, hsl(0 0% 10%) 100%)',
    },
    {
      artist: 'Streambox Records',
      title: t.releases.teaser2026,
      year: '2026',
      status: t.releases.comingSoon,
      live: false,
      gradient: 'linear-gradient(145deg, hsl(0 0% 6%) 0%, hsl(0 0% 10%) 100%)',
    },
  ];

  return (
    <section id="releases" className="bg-surface py-24 md:py-32 px-6 md:px-12 overflow-hidden" aria-label={t.releases.sectionTitle}>
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-16">
          <p className="small-caps text-primary text-xs tracking-[0.2em]" data-reveal>
            {t.releases.sectionTitle}
          </p>
          <p className="font-ui text-muted-foreground text-xs md:text-sm max-w-md" data-reveal>
            {t.newsletter.body}
          </p>
        </div>

        {/* Decorative vinyl groove motif */}
        <div className="relative" ref={fanRef}>
          <svg
            className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 opacity-[0.06] pointer-events-none hidden md:block"
            width="400" height="400" viewBox="0 0 400 400"
            aria-hidden="true"
          >
            {Array.from({ length: 20 }).map((_, i) => (
              <circle key={i} cx="200" cy="200" r={20 + i * 10} fill="none" stroke="#C9A84C" strokeWidth="0.5" />
            ))}
          </svg>

          {/* Desktop: Fan layout */}
          <div className="hidden md:flex justify-center items-center relative py-24" style={{ minHeight: 360 }}>
            {releases.map((release, i) => {
              const ft = fanTransforms[i];
              return (
                <div
                  key={i}
                  className="absolute group"
                  style={{
                    width: 240,
                    transform: fanned
                      ? `rotate(${ft.rotate}deg) translateX(${ft.x}px)`
                      : 'rotate(0deg) translateX(0)',
                    transition: `transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 150}ms`,
                    willChange: 'transform',
                  }}
                >
                  <div
                    className="border border-primary/30 bg-surface transition-all duration-700 ease-out group-hover:-translate-y-5 group-hover:rotate-0 group-hover:shadow-[0_25px_70px_rgba(201,168,76,0.22)] group-hover:border-primary/70 overflow-hidden rounded-[10px]"
                    style={{ width: 240, height: 280 }}
                  >
                    <div className="w-full h-[170px] overflow-hidden flex items-center justify-center relative" style={{ background: release.gradient }}>
                      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-radial-gradient(circle at center, transparent 0, transparent 8px, hsl(0 0% 18%) 8.5px, hsl(0 0% 18%) 9px)' }} />
                      <div className="relative w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center bg-surface/80 backdrop-blur-sm">
                        <span className="font-editorial text-primary text-xl">?</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="font-editorial text-foreground text-sm">{release.artist}</p>
                      <p className="font-ui text-primary italic text-xs mt-1">{release.title}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className={`w-1.5 h-1.5 rounded-full ${release.live ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
                        <span className={`font-ui text-[0.6rem] tracking-[0.15em] uppercase ${release.live ? 'text-primary' : 'text-muted-foreground'}`}>
                          {release.status}
                        </span>
                        <span className="text-muted-foreground text-[0.6rem] ml-auto">{release.year}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile: stacked grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:hidden">
            {releases.map((release, i) => (
              <article key={i} data-reveal className="border border-primary/30 bg-surface rounded-[10px] overflow-hidden transition-all duration-500 hover:border-primary/70">
                <div className="aspect-[4/3] overflow-hidden flex items-center justify-center relative" style={{ background: release.gradient }}>
                  <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-radial-gradient(circle at center, transparent 0, transparent 8px, hsl(0 0% 18%) 8.5px, hsl(0 0% 18%) 9px)' }} />
                  <div className="relative w-14 h-14 rounded-full border border-primary/40 flex items-center justify-center bg-surface/80 backdrop-blur-sm">
                    <span className="font-editorial text-primary text-lg">?</span>
                  </div>
                </div>
                <div className="p-4">
                  <p className="font-editorial text-foreground text-sm">{release.artist}</p>
                  <p className="font-ui text-primary italic text-xs mt-1">{release.title}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${release.live ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
                    <span className={`font-ui text-[0.55rem] tracking-[0.1em] uppercase ${release.live ? 'text-primary' : 'text-muted-foreground'}`}>
                      {release.status}
                    </span>
                    <span className="text-muted-foreground text-[0.55rem] ml-auto">{release.year}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReleasesSection;
