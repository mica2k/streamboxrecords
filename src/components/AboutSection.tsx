import { useLanguage } from '@/contexts/LanguageContext';

const AboutSection = () => {
  const { t } = useLanguage();

  return (
    <section id="about" className="bg-surface py-24 md:py-32 px-6 md:px-12" aria-label={t.about.sectionLabel}>
      <div className="max-w-[1200px] mx-auto">
        {/* Two columns */}
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 mb-20">
          {/* Left - pull quote */}
          <div className="reveal">
            <p className="small-caps text-primary text-xs tracking-[0.2em] mb-8">{t.about.sectionLabel}</p>
            <blockquote className="font-script text-primary text-[6vw] md:text-[2.8vw] leading-[1.3]">
              "{t.about.pullQuote}"
            </blockquote>
          </div>

          {/* Right - body */}
          <div className="reveal">
            <p className="font-ui font-light text-foreground leading-[1.8] text-sm md:text-base">
              {t.about.body}
            </p>
          </div>
        </div>

        {/* Value cards */}
        <div className="grid md:grid-cols-3 gap-6 reveal">
          {[
            {
              icon: (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M16 4C12 4 8 8 8 12C8 18 16 28 16 28C16 28 24 18 24 12C24 8 20 4 16 4Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <circle cx="16" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <path d="M10 20L6 24M22 20L26 24" stroke="currentColor" strokeWidth="1" opacity="0.5"/>
                </svg>
              ),
              title: t.about.card1Title,
            },
            {
              icon: (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M16 4L16 28M4 16L28 16" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
                  <circle cx="16" cy="16" r="6" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <circle cx="16" cy="16" r="2" fill="currentColor"/>
                </svg>
              ),
              title: t.about.card2Title,
            },
            {
              icon: (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect x="4" y="8" width="24" height="20" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <path d="M4 14H28" stroke="currentColor" strokeWidth="1"/>
                  <path d="M10 4V8M22 4V8" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
              ),
              title: t.about.card3Title,
            },
          ].map((card, i) => (
            <div
              key={i}
              className="border border-primary/30 bg-background/50 p-8 flex flex-col items-center text-center gap-4 hover:border-primary transition-colors duration-500"
            >
              <span className="text-primary">{card.icon}</span>
              <h3 className="font-ui text-sm text-foreground small-caps tracking-[0.15em]">{card.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
