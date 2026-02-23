import { useRef, useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import anwarCover from '@/assets/anwar-lights-cover.jpg';

const fanTransforms = [
  { rotate: -6, x: -180 },
  { rotate: -2, x: -60 },
  { rotate: 3, x: 60 },
  { rotate: 7, x: 180 },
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
    {
      artist: '???',
      title: t.releases.tba,
      year: '2026',
      status: t.releases.comingSoon,
      live: false,
      gradient: 'linear-gradient(135deg, #111 0%, #1a1a1a 100%)',
    },
  ];

  return (
    <section id="releases" className="bg-surface py-24 md:py-32 px-6 md:px-12 overflow-hidden" aria-label={t.releases.sectionTitle}>
      <div className="max-w-[1200px] mx-auto">
        <p className="small-caps text-primary text-xs tracking-[0.2em] mb-16" data-reveal>
          {t.releases.sectionTitle}
        </p>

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
          <div className="hidden md:flex justify-center items-center relative py-20" style={{ minHeight: 320 }}>
            {releases.map((release, i) => {
              const ft = fanTransforms[i];
              return (
                <div
                  key={i}
                  className="absolute group"
                  style={{
                    width: 220,
                    transform: fanned
                      ? `rotate(${ft.rotate}deg) translateX(${ft.x}px)`
                      : 'rotate(0deg) translateX(0)',
                    transition: `transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${i * 150}ms`,
                    willChange: 'transform',
                  }}
                >
                  <div
                    className="border border-primary/30 bg-surface transition-all duration-500 group-hover:-translate-y-4 group-hover:rotate-0 group-hover:shadow-[0_20px_60px_rgba(201,168,76,0.25)]"
                    style={{ width: 220, height: 220 }}
                  >
                    <div className="w-full h-[140px]" style={{ background: release.gradient }}>
                      {release.live && (
                        <div className="w-full h-full flex items-end p-4">
                          <span className="font-script text-primary text-2xl italic opacity-60">Lights</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="font-editorial text-foreground text-sm">{release.artist}</p>
                      <p className="font-ui text-primary italic text-xs mt-1">{release.title}</p>
                      <div className="flex items-center gap-2 mt-2">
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
          <div className="grid grid-cols-2 gap-4 md:hidden">
            {releases.map((release, i) => (
              <article key={i} data-reveal>
                <div className="aspect-square mb-3 overflow-hidden" style={{ background: release.gradient }}>
                  {release.live && (
                    <div className="w-full h-full flex items-end p-4">
                      <span className="font-script text-primary text-xl italic opacity-60">Lights</span>
                    </div>
                  )}
                </div>
                <p className="font-editorial text-foreground text-sm">{release.artist}</p>
                <p className="font-ui text-primary italic text-xs mt-1">{release.title}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${release.live ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
                  <span className={`font-ui text-[0.55rem] tracking-[0.1em] uppercase ${release.live ? 'text-primary' : 'text-muted-foreground'}`}>
                    {release.status}
                  </span>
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
