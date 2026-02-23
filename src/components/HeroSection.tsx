import { useLanguage } from '@/contexts/LanguageContext';

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-[100dvh] flex items-center justify-center px-6 md:px-12 overflow-hidden" aria-label="Hero">
      {/* Subtle diagonal gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card opacity-50" />

      <div className="relative z-10 max-w-[1200px] w-full">
        {/* Label */}
        <p className="small-caps text-primary text-[0.65rem] md:text-xs tracking-[0.3em] mb-8 md:mb-12 reveal">
          {t.hero.label}
        </p>

        {/* Main heading */}
        <h1 className="mb-6 md:mb-8">
          <span className="block font-editorial font-black text-foreground text-[12vw] md:text-[7vw] leading-[0.9] tracking-tight">
            {t.hero.line1}
          </span>
          <span className="block font-script text-primary text-[13vw] md:text-[8vw] leading-[1.1] mt-2">
            {t.hero.line2}
          </span>
        </h1>

        {/* Gold rule */}
        <div className="w-[40%] h-px bg-primary mb-8 reveal" />

        {/* Manifesto line */}
        <p className="small-caps text-muted-foreground text-xs md:text-sm font-ui font-light tracking-[0.15em] reveal">
          {t.hero.manifesto}
        </p>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="w-px h-10 bg-primary animate-scroll-pulse" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
