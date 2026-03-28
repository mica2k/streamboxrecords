import { useRef, useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIsMobile } from '@/hooks/use-mobile';

const AboutSection = () => {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeBlock, setActiveBlock] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) return;

    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const scrollRange = sectionRef.current.offsetHeight - window.innerHeight;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollRange));
      setActiveBlock(Math.min(Math.floor(progress * 3), 2));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  const textBlocks = [t.about.body1, t.about.body2, t.about.body3];

  const valueCards = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M12 16L15 19L21 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      title: t.about.card1Title,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4C12 4 8 8 8 12C8 18 16 28 16 28C16 28 24 18 24 12C24 8 20 4 16 4Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <circle cx="16" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      ),
      title: t.about.card2Title,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="4" y="8" width="24" height="20" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M4 14H28" stroke="currentColor" strokeWidth="1" />
          <path d="M10 4V8M22 4V8" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      ),
      title: t.about.card3Title,
    },
  ];

  // Mobile: regular stacked layout
  if (isMobile) {
    return (
      <section id="about" className="bg-surface py-24 px-6" aria-label={t.about.sectionLabel}>
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-16" data-reveal>
            <p className="small-caps text-primary text-xs tracking-[0.2em] mb-8">{t.about.sectionLabel}</p>
            <blockquote className="font-script text-primary text-[7vw] leading-[1.3]">
              &ldquo;{t.about.pullQuote}&rdquo;
            </blockquote>
          </div>
          {textBlocks.map((text, i) => (
            <p key={i} className="font-ui font-light text-foreground leading-[1.9] text-base mb-6" data-reveal>
              {text}
            </p>
          ))}
          <div className="grid grid-cols-1 gap-6 mt-12">
            {valueCards.map((card, i) => (
              <div
                key={i}
                className="border border-primary/30 bg-background/50 p-8 flex flex-col items-center text-center gap-4 hover:border-primary hover:-translate-y-2 transition-all duration-500 group"
                data-reveal
              >
                <span className="text-primary transition-transform duration-500 group-hover:scale-110">{card.icon}</span>
                <h3 className="font-ui text-sm text-foreground small-caps tracking-[0.15em]">{card.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: sticky scrollytelling — unchanged below
          </div>
          {textBlocks.map((text, i) => (
            <p key={i} className="font-ui font-light text-foreground leading-[1.9] text-base mb-6" data-reveal>
              {text}
            </p>
          ))}
          <div className="grid grid-cols-1 gap-6 mt-12">
            {valueCards.map((card, i) => (
              <div
                key={i}
                className="border border-primary/30 bg-background/50 p-8 flex flex-col items-center text-center gap-4 hover:border-primary hover:-translate-y-2 transition-all duration-500 group"
                data-reveal
              >
                <span className="text-primary transition-transform duration-500 group-hover:scale-110">{card.icon}</span>
                <h3 className="font-ui text-sm text-foreground small-caps tracking-[0.15em]">{card.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: sticky scrollytelling
  return (
    <>
      <section
        id="about"
        ref={sectionRef}
        className="relative bg-surface"
        style={{ minHeight: '300vh' }}
        aria-label={t.about.sectionLabel}
      >
        <div className="sticky top-0 h-screen overflow-hidden flex items-center">
          <div className="max-w-[1200px] mx-auto px-12 grid md:grid-cols-2 gap-20 w-full">
            {/* Left: sticky pull quote */}
            <div>
              <p className="small-caps text-primary text-xs tracking-[0.2em] mb-8">{t.about.sectionLabel}</p>
              <blockquote className="font-script text-primary text-[2.8vw] leading-[1.3]">
                &ldquo;{t.about.pullQuote}&rdquo;
              </blockquote>
            </div>

            {/* Right: 3 text blocks */}
            <div className="relative flex items-center min-h-[200px]">
              {textBlocks.map((text, i) => (
                <p
                  key={i}
                  className="absolute inset-0 flex items-center font-ui font-light text-foreground leading-[1.9] text-lg"
                  style={{
                    opacity: activeBlock === i ? 1 : 0,
                    transform: `translateY(${activeBlock === i ? 0 : 30}px)`,
                    transition: 'opacity 0.6s ease, transform 0.6s ease',
                  }}
                >
                  {text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value cards after sticky section */}
      <div className="bg-surface py-16 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto grid md:grid-cols-3 gap-6">
          {valueCards.map((card, i) => (
            <div
              key={i}
              className="border border-primary/30 bg-background/50 p-8 flex flex-col items-center text-center gap-4 hover:border-primary hover:-translate-y-2 transition-all duration-500 group"
              data-reveal
            >
              <span className="text-primary transition-transform duration-500 group-hover:scale-110">{card.icon}</span>
              <h3 className="font-ui text-sm text-foreground small-caps tracking-[0.15em]">{card.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AboutSection;
