import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const HeroSection = () => {
  const { t } = useLanguage();
  const [showText, setShowText] = useState(false);
  const [vinylFalling, setVinylFalling] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  // Brush stroke: show filled text after draw animation completes (0.8s delay + 2.5s animation)
  useEffect(() => {
    const timer = setTimeout(() => setShowText(true), 3300);
    return () => clearTimeout(timer);
  }, []);

  // Vinyl fall + parallax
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
      {/* Subtle diagonal gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card opacity-50" />

      <div className="relative z-10 max-w-[1200px] w-full" style={{ transform: `translateY(${parallaxY}px)`, willChange: 'transform' }}>
        {/* Label */}
        <p className="small-caps text-primary text-[0.65rem] md:text-xs tracking-[0.3em] mb-8 md:mb-12" data-reveal>
          {t.hero.label}
        </p>

        {/* Main heading */}
        <h1 className="mb-6 md:mb-8">
          <span className="block font-editorial font-black text-foreground text-[12vw] md:text-[7vw] leading-[0.9] tracking-tight">
            {t.hero.line1}
          </span>
          {/* Brush stroke draw-on + text reveal */}
          <span className="relative block mt-2">
            {/* SVG brush stroke path */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 600 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="brush-path"
                d="M10,65 C40,55 70,25 120,35 S200,75 270,40 S370,20 430,55 S510,30 560,45 S585,40 590,50"
                stroke="hsl(42, 50%, 54%)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="block font-script text-primary text-[13vw] md:text-[8vw] leading-[1.1]"
              style={{
                opacity: showText ? 1 : 0,
                transition: 'opacity 0.6s ease',
              }}
            >
              {t.hero.line2}
            </span>
          </span>
        </h1>

        {/* Gold rule */}
        <div className="w-[40%] h-px bg-primary mb-8" data-reveal />

        {/* Manifesto line */}
        <p className="small-caps text-muted-foreground text-xs md:text-sm font-ui font-light tracking-[0.15em]" data-reveal>
          {t.hero.manifesto}
        </p>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="w-px h-10 bg-primary animate-scroll-pulse" />
        </div>
      </div>

      {/* ANIMATION 3 — Rotating Hero Vinyl */}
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
              <stop offset="0%" stopColor="#222" />
              <stop offset="100%" stopColor="#1a1a1a" />
            </radialGradient>
          </defs>
          <circle cx="140" cy="140" r="138" fill="url(#vinylGrad)" stroke="#333" strokeWidth="0.5" />
          {/* 8 concentric groove rings */}
          {[40, 50, 60, 70, 80, 90, 100, 110].map((r) => (
            <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="#222222" strokeWidth="0.5" />
          ))}
          {/* Center label */}
          <circle cx="140" cy="140" r="30" fill="#C9A84C" />
          <text x="140" y="145" textAnchor="middle" fill="white" fontSize="12" fontFamily="Inter, sans-serif" fontWeight="700">
            SBR
          </text>
        </svg>
      </div>

      {/* Mobile vinyl (smaller) */}
      <div
        className={`absolute md:hidden ${vinylFalling ? 'vinyl-falling' : 'animate-vinyl-spin'}`}
        style={{
          right: '-20px',
          top: '15%',
          opacity: vinylFalling ? 0 : 0.3,
          transition: vinylFalling
            ? 'transform 1.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.8s ease'
            : 'none',
        }}
      >
        <svg width="160" height="160" viewBox="0 0 280 280" aria-hidden="true">
          <circle cx="140" cy="140" r="138" fill="#1a1a1a" stroke="#333" strokeWidth="0.5" />
          {[50, 70, 90, 110].map((r) => (
            <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="#222" strokeWidth="0.5" />
          ))}
          <circle cx="140" cy="140" r="30" fill="#C9A84C" />
          <text x="140" y="145" textAnchor="middle" fill="white" fontSize="12" fontFamily="Inter, sans-serif" fontWeight="700">SBR</text>
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
