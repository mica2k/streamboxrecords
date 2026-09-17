import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import studioVocal from '@/assets/studio-1.webp';

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="bg-background px-6 pb-16 pt-28 md:px-12 md:pb-24 md:pt-32" aria-label="Streambox Records">
      <div className="mx-auto max-w-[1400px]">
        <div className="relative min-h-[620px] overflow-hidden md:min-h-[720px]">
          <img
            src={studioVocal}
            alt="Artiste en session d'enregistrement"
            className="absolute inset-0 h-full w-full object-cover grayscale"
            width={768}
            height={1024}
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-background/10" />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 lg:p-14">
            <p className="mb-5 font-ui text-xs font-semibold uppercase text-primary">{t.hero.label}</p>
            <h1 className="max-w-5xl font-editorial text-[clamp(4rem,11vw,9.5rem)] font-bold leading-[0.78] text-foreground">
              Streambox<br /><span className="italic">Records</span>
            </h1>
          </div>
        </div>

        <div className="grid gap-8 border-b border-border py-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="max-w-4xl font-editorial text-[clamp(2.2rem,5vw,5rem)] leading-[0.98] text-foreground">
              {t.about.pullQuote}
            </p>
            <p className="mt-6 max-w-2xl font-ui text-base font-light leading-8 text-muted-foreground md:text-lg">
              {t.about.body1}
            </p>
          </div>
          <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
            <Link to="/demos#submission-form" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-6 py-4 font-ui text-xs font-semibold uppercase text-primary-foreground transition-colors hover:bg-primary/90 md:w-auto">
              {t.join.cta}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="#about" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-border px-6 py-4 font-ui text-xs font-semibold uppercase text-foreground transition-colors hover:border-primary hover:text-primary md:w-auto" aria-label={t.hero.scroll}>
              {t.hero.scroll}<ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;