import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import abstractCables from '@/assets/abstract-session-cables.jpg';

const HeroSection = () => {
  const { t } = useLanguage();

  return (
    <section className="bg-background px-6 pb-24 pt-32 md:px-12 md:pb-40 md:pt-40" aria-label="Streambox Records">
      <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 lg:pr-10">
          <p className="mb-16 font-ui text-[0.65rem] font-medium text-primary md:mb-28">01 / {t.hero.label}</p>
          <h1 className="font-editorial text-[clamp(3.8rem,8vw,7.5rem)] font-light leading-[0.9] text-foreground">
            Streambox<br /><span className="ml-[12%] text-muted-foreground">Records</span>
          </h1>
          <div className="ml-auto mt-14 max-w-xl border-l border-border pl-7 md:mr-10">
            <p className="font-editorial text-[clamp(1.65rem,3vw,2.75rem)] font-light leading-tight text-foreground">{t.about.pullQuote}</p>
            <p className="mt-6 max-w-lg font-ui text-base font-light leading-8 text-muted-foreground">{t.about.body1}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/demos#submission-form" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-primary px-6 py-4 font-ui text-xs font-semibold text-primary-foreground transition-colors duration-500 hover:bg-foreground">
                {t.join.cta}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#about" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] border border-border px-6 py-4 font-ui text-xs font-medium text-foreground transition-colors duration-500 hover:border-primary hover:text-primary" aria-label={t.hero.scroll}>
                {t.hero.scroll}<ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5" data-reveal>
          <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={abstractCables}
            alt="Câbles audio dans la pénombre d'un studio"
            className="h-full w-full object-cover grayscale transition-opacity duration-700 hover:opacity-80"
            width={1280}
            height={1600}
            fetchPriority="high"
          />
          <div className="absolute -bottom-8 -left-8 h-28 w-28 border-b border-l border-border" aria-hidden="true" />
        </div>
          <div className="mt-10 flex items-end justify-between border-t border-border pt-5 font-ui text-[0.65rem] text-muted-foreground">
            <span>Rhode-Saint-Genèse<br />Belgique</span>
            <span className="text-right text-primary">Développement<br />Production</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;