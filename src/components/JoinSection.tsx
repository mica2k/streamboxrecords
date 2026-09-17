import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import abstractGesture from '@/assets/abstract-session-gesture.jpg';

const JoinSection = () => {
  const { t } = useLanguage();

  return (
    <section className="bg-surface px-6 py-28 md:px-12 md:py-44" aria-label="Join SBR">
      <div className="mx-auto grid max-w-[1400px] gap-16 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5" data-reveal>
          <img src={abstractGesture} alt="Geste musical flou sur un clavier" className="aspect-[4/5] w-full object-cover grayscale" loading="lazy" width={1280} height={1600} />
        </div>
        <div className="md:col-span-6 md:col-start-7">
        <p className="mb-16 font-ui text-[0.65rem] font-medium text-primary">04 / A&amp;R</p>
        <h2 className="font-editorial text-[clamp(2.8rem,6vw,5.75rem)] font-light leading-[0.95] text-foreground" data-reveal>
          {t.join.heading}
        </h2>
        <p className="ml-[10%] mt-5 font-editorial text-[clamp(1.8rem,4vw,3.75rem)] font-light leading-none text-muted-foreground" data-reveal>
          {t.join.subheading}
        </p>
        <p className="mb-10 mt-8 max-w-2xl font-ui text-base font-light leading-8 text-muted-foreground md:text-lg" data-reveal>
          {t.join.body}
        </p>

        <div data-reveal className="flex flex-col items-start gap-4 sm:flex-row">
          <Link
            to="/demos#submission-form"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-primary px-7 py-4 font-ui text-xs font-semibold text-primary-foreground transition-colors duration-500 hover:bg-foreground"
          >
            {t.join.cta}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/vision"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-border px-7 py-4 font-ui text-xs font-semibold text-foreground transition-colors duration-500 hover:border-primary hover:text-primary"
          >
            {t.nav.vision}
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-border px-7 py-4 font-ui text-xs font-semibold text-foreground transition-colors duration-500 hover:border-primary hover:text-primary"
          >
            {t.nav.contact}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
};

export default JoinSection;
