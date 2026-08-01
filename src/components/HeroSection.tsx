import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  const { t } = useLanguage();
  const [showLine2, setShowLine2] = useState(false);
  const [drawCircle, setDrawCircle] = useState(false);
  const [showManifesto, setShowManifesto] = useState(false);
  const [vinylFalling, setVinylFalling] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setShowLine2(true), 400);
    const t2 = setTimeout(() => setDrawCircle(true), 1200);
    const t3 = setTimeout(() => setShowManifesto(true), 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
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

      <div
        className="relative z-10 max-w-[900px] w-full text-center"
        style={{ transform: `translateY(${parallaxY}px)`, willChange: 'transform' }}
      >
        {/* Main heading — Sequoia style: centered, one statement */}
        <h1
          className="font-editorial text-foreground leading-[1.12] tracking-tight text-[clamp(2rem,6vw,4.2rem)]"
          style={{
            opacity: showLine2 ? 1 : 0,
            transform: showLine2 ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {t.hero.line1}{' '}
          {t.hero.line2Start}
          <span className="relative inline-block">
            {t.hero.line2Highlight}
            <svg
              className="absolute pointer-events-none"
              style={{
                left: '-14%',
                top: '-25%',
                width: '128%',
                height: '150%',
              }}
              viewBox="0 0 200 80"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M30,55 C10,40 8,20 40,12 C72,4 130,2 165,12 C200,22 198,45 175,58 C152,71 90,72 50,65 C25,60 18,50 30,42"
                stroke="hsl(var(--primary))"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                style={{
                  strokeDasharray: 420,
                  strokeDashoffset: drawCircle ? 0 : 420,
                  transition: 'stroke-dashoffset 1.2s cubic-bezier(0.65, 0, 0.35, 1)',
                }}
              />
            </svg>
          </span>
          {t.hero.line2End}
        </h1>

        {/* Manifesto */}
        <p
          className="font-ui text-muted-foreground text-sm md:text-base font-light tracking-[0.12em] mt-8 md:mt-12 uppercase"
          style={{
            opacity: showManifesto ? 1 : 0,
            transform: showManifesto ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s',
          }}
        >
          {t.hero.manifesto}
        </p>

        {/* CTA to demo submission form */}
        <div
          className="mt-10"
          style={{
            opacity: showManifesto ? 1 : 0,
            transform: showManifesto ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s',
          }}
        >
          <Link
            to="/demos#submission-form"
            className="inline-flex items-center gap-2 rounded-[10px] bg-primary text-primary-foreground px-8 py-4 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] hover:-translate-y-0.5"
          >
            {t.join.cta}
          </Link>
        </div>

        {/* Scroll indicator */}
        <a
          href="#about"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/60 hover:text-primary transition-colors duration-300"
          aria-label="Scroll to learn more"
          style={{
            opacity: showManifesto ? 1 : 0,
            transition: 'opacity 0.6s ease 0.5s',
          }}
        >
          <span className="font-ui text-[0.6rem] tracking-[0.2em] uppercase">{(t.hero as any).scroll || 'Scroll'}</span>
          <span className="w-px h-8 bg-current animate-scroll-pulse" />
        </a>
      </div>

      {/* Rotating Hero Vinyl */}
      <div
        className={`absolute hidden md:block ${vinylFalling ? 'vinyl-falling' : 'animate-vinyl-spin'}`}
        style={{
          right: '5%',
          top: '50%',
          transform: vinylFalling ? 'translateY(200px) rotate(720deg)' : 'translateY(-50%)',
          opacity: vinylFalling ? 0 : 0.15,
          transition: vinylFalling
            ? 'transform 1.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.8s ease'
            : 'none',
          willChange: 'transform, opacity',
        }}
      >
        <svg width="240" height="240" viewBox="0 0 280 280" aria-hidden="true">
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
          opacity: vinylFalling ? 0 : 0.15,
          transition: vinylFalling
            ? 'transform 1.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.8s ease'
            : 'none',
        }}
      >
        <svg width="140" height="140" viewBox="0 0 280 280" aria-hidden="true">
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
