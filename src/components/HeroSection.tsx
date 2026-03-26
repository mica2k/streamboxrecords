import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const HeroSection = () => {
  const { t } = useLanguage();
  const [showLine2, setShowLine2] = useState(false);
  const [showManifesto, setShowManifesto] = useState(false);
  const [vinylFalling, setVinylFalling] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setShowLine2(true), 600);
    const t2 = setTimeout(() => setShowManifesto(true), 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setVinylFalling(sy > window.innerHeight * 0.7);
      setParallaxY(sy * 0.3);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={heroRef} className="relative min-h-[100dvh] flex items-center justify-center px-6 md:px-12 overflow-hidden" aria-label="Hero">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card opacity-50" />

      <div className="relative z-10 max-w-[1200px] w-full" style={{ transform: `translateY(${parallaxY}px)`, willChange: 'transform' }}>
        {/* Label */}
        <p className="small-caps text-muted-foreground text-xs md:text-sm tracking-[0.3em] mb-8 md:mb-12" data-reveal>
          {t.hero.label}
        </p>

        {/* Main heading */}
        <h1 className="mb-8 md:mb-10">
          <span className="block font-editorial font-black text-foreground text-[12vw] md:text-[7vw] leading-[0.9] tracking-tight">
            {t.hero.line1}
          </span>
          <span
            className="block font-editorial italic text-primary text-[12vw] md:text-[7vw] leading-[1] mt-2"
            style={{
              opacity: showLine2 ? 1 : 0,
              transform: showLine2 ? 'translateY(0)' : 'translateY(20px)',
              transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {t.hero.line2}
          </span>
        </h1>

        {/* Minimal line — thin, animated width */}
        <div
          className="h-px bg-primary mb-8 origin-left"
          style={{
            width: showManifesto ? '120px' : '0px',
            transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {/* Manifesto */}
        <p
          className="small-caps text-muted-foreground text-sm md:text-base font-ui font-light tracking-[0.15em]"
          style={{
            opacity: showManifesto ? 1 : 0,
            transform: showManifesto ? 'translateY(0)' : 'translateY(10px)',
            transition: 'opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s',
          }}
        >
          {t.hero.manifesto}
        </p>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="w-px h-10 bg-primary/40 animate-scroll-pulse" />
        </div>
      </div>

      {/* Rotating Hero Vinyl */}
      <div
        className={`absolute hidden md:block ${vinylFalling ? 'vinyl-falling' : 'animate-vinyl-spin'}`}
        style={{
          left: '60%',
          top: '50%',
          transform: vinylFalling ? 'translateY(200px) rotate(720deg)' : 'translateY(-50%)',
          opacity: vinylFalling ? 0 : 1,
          transition: vinylFalling
            ? 'transform 1.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.8s ease'
            : 'none',
          willChange: 'transform, opacity',
        }}
      >
        <svg width="280" height="280" viewBox="0 0 280 280" aria-hidden="true">
          <defs>
            <radialGradient id="vinylGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="hsl(0 0% 10%)" />
              <stop offset="100%" stopColor="hsl(0 0% 6%)" />
            </radialGradient>
          </defs>
          <circle cx="140" cy="140" r="138" fill="url(#vinylGrad)" stroke="hsl(0 0% 16%)" strokeWidth="0.5" />
          {[40, 55, 70, 85, 100, 115].map((r) => (
            <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="hsl(0 0% 12%)" strokeWidth="0.3" />
          ))}
          <circle cx="140" cy="140" r="28" fill="hsl(38 65% 50%)" />
          <text x="140" y="144" textAnchor="middle" fill="hsl(0 0% 2.5%)" fontSize="10" fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="0.1em">
            SBR
          </text>
        </svg>
      </div>

      {/* Mobile vinyl */}
      <div
        className={`absolute md:hidden ${vinylFalling ? 'vinyl-falling' : 'animate-vinyl-spin'}`}
        style={{
          right: '-20px',
          top: '15%',
          opacity: vinylFalling ? 0 : 0.25,
          transition: vinylFalling
            ? 'transform 1.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.8s ease'
            : 'none',
        }}
      >
        <svg width="160" height="160" viewBox="0 0 280 280" aria-hidden="true">
          <circle cx="140" cy="140" r="138" fill="hsl(0 0% 6%)" stroke="hsl(0 0% 16%)" strokeWidth="0.5" />
          {[55, 80, 105].map((r) => (
            <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="hsl(0 0% 12%)" strokeWidth="0.3" />
          ))}
          <circle cx="140" cy="140" r="28" fill="hsl(38 65% 50%)" />
          <text x="140" y="144" textAnchor="middle" fill="hsl(0 0% 2.5%)" fontSize="10" fontFamily="'DM Sans', sans-serif" fontWeight="700">SBR</text>
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
