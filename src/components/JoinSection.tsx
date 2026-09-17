import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const JoinSection = () => {
  const { t } = useLanguage();

  return (
    <section className="bg-surface px-6 py-24 md:px-12 md:py-32" aria-label="Join SBR">
      <div className="mx-auto grid max-w-[1400px] gap-10 border-y border-border py-10 md:grid-cols-12 md:py-16">
        <p className="font-ui text-xs font-semibold uppercase text-primary md:col-span-3">03 — A&amp;R</p>
        <div className="md:col-span-9">
        <h2 className="font-editorial text-[clamp(4rem,10vw,9rem)] uppercase leading-[0.8] text-foreground" data-reveal>
          {t.join.heading}
        </h2>
        <p className="mt-5 font-editorial text-[clamp(2rem,5vw,4.5rem)] uppercase leading-none text-primary" data-reveal>
          {t.join.subheading}
        </p>
        <p className="mb-10 mt-8 max-w-2xl font-ui text-base font-light leading-8 text-muted-foreground md:text-lg" data-reveal>
          {t.join.body}
        </p>

        <div data-reveal className="flex flex-col items-start gap-4 sm:flex-row">
          <Link
            to="/demos#submission-form"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-primary px-7 py-4 font-ui text-xs font-semibold uppercase text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.join.cta}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/vision"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-border px-7 py-4 font-ui text-xs font-semibold uppercase text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {t.nav.vision}
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
};

export default JoinSection;
