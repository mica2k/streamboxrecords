import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import studioVocal from '@/assets/studio-1.webp';
import studioConsole from '@/assets/studio-2.webp';

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-[calc(100dvh-2.5rem)] overflow-hidden bg-background px-6 pb-16 pt-28 md:px-12 md:pb-20 md:pt-32" aria-label="Streambox Records">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
        <aside className="order-2 flex flex-col justify-between border-t border-border pt-5 lg:order-1 lg:col-span-3">
          <div>
            <p className="mb-5 font-ui text-[0.65rem] font-semibold uppercase text-primary">{t.about.sectionLabel}</p>
            <p className="max-w-xs font-ui text-sm leading-7 text-muted-foreground">{t.about.body1}</p>
          </div>
          <div className="mt-10 border-t border-border pt-5">
            <p className="mb-4 font-ui text-[0.65rem] font-semibold uppercase text-muted-foreground">{t.releases.sectionTitle}</p>
            <div className="space-y-3 font-ui text-sm">
              <div className="flex justify-between gap-4"><span>{t.releases.teaser2025}</span><span className="text-muted-foreground">SBR—01</span></div>
              <div className="flex justify-between gap-4"><span>{t.releases.teaser2026}</span><span className="text-muted-foreground">SBR—02</span></div>
            </div>
          </div>
          <a href="#about" className="mt-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary" aria-label={t.hero.scroll}>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </aside>

        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-[4/5] max-h-[66vh] overflow-hidden bg-card">
            <img src={studioVocal} alt="Session vocale en studio" className="h-full w-full object-cover grayscale" width={768} height={1024} fetchPriority="high" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5 md:inset-x-8 md:bottom-8">
              <p className="mb-3 font-ui text-[0.65rem] font-semibold uppercase text-primary">{t.hero.label}</p>
              <h1 className="max-w-3xl font-editorial text-[clamp(4.25rem,10vw,8.5rem)] uppercase leading-[0.78] text-foreground">
                Streambox<br />Records
              </h1>
            </div>
          </div>
          <div className="grid gap-5 border-b border-border py-6 md:grid-cols-[1fr_auto] md:items-center">
            <p className="max-w-xl font-ui text-xl font-light leading-snug text-foreground md:text-2xl">
              {t.hero.line1} {t.hero.line2Start}<span className="text-primary">{t.hero.line2Highlight}</span>{t.hero.line2End}
            </p>
            <Link to="/demos#submission-form" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-primary px-5 py-3 font-ui text-xs font-semibold uppercase text-primary-foreground transition-colors hover:bg-primary/90">
              {t.join.cta}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <aside className="order-3 hidden flex-col gap-7 lg:col-span-3 lg:flex">
          <figure className="relative aspect-square overflow-hidden bg-card">
            <img src={studioConsole} alt="Console de mixage du studio" className="h-full w-full object-cover grayscale opacity-80" width={1024} height={768} />
            <figcaption className="absolute inset-x-5 bottom-5 font-ui text-xs uppercase text-foreground">Studio notes / 01</figcaption>
          </figure>
          <div className="border-l border-primary pl-5">
            <p className="mb-4 font-ui text-[0.65rem] font-semibold uppercase text-muted-foreground">Manifesto</p>
            <blockquote className="font-editorial text-3xl uppercase leading-none text-foreground">“{t.about.pullQuote}”</blockquote>
          </div>
          <div className="mt-auto border-t border-border pt-5">
            <p className="font-ui text-xs uppercase text-muted-foreground">Rhode-Saint-Genèse</p>
            <p className="mt-2 font-ui text-sm text-foreground">Belgium — Est. 2025</p>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default HeroSection;