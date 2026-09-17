import { useLanguage } from '@/contexts/LanguageContext';
import studioGuitar from '@/assets/abstract-session-glass.jpg';

const AboutSection = () => {
  const { t } = useLanguage();
  const textBlocks = [t.about.body1, t.about.body2, t.about.body3];
  const values = [t.about.card1Title, t.about.card2Title, t.about.card3Title];

  return (
    <section id="about" className="bg-surface px-6 py-28 md:px-12 md:py-44" aria-label={t.about.sectionLabel}>
      <div className="mx-auto max-w-[1400px]">
        <header className="grid gap-8 md:grid-cols-12 md:items-start">
          <p className="font-ui text-[0.65rem] font-medium text-primary md:col-span-3">02 / {t.about.sectionLabel}</p>
          <h2 className="font-editorial text-[clamp(2.8rem,6vw,5.75rem)] font-light leading-[0.95] text-foreground md:col-span-8">
            {t.about.pullQuote}
          </h2>
        </header>

        <div className="grid gap-14 pt-20 lg:grid-cols-12 lg:gap-16">
          <figure className="relative lg:col-span-7" data-reveal>
            <img src={studioGuitar} alt="Silhouette derrière la vitre d'un studio" className="aspect-[16/11] h-full w-full object-cover grayscale" loading="lazy" width={1600} height={1104} />
            <figcaption className="mt-4 flex justify-between font-ui text-[0.65rem] text-muted-foreground">
              <span>Studio SBR</span><span>Rhode-Saint-Genèse</span>
            </figcaption>
          </figure>

          <div className="flex flex-col justify-between lg:col-span-5 lg:pt-20">
            <div className="divide-y divide-border border-t border-border">
              {textBlocks.map((text, index) => (
                <div key={text} className="grid gap-4 py-7 md:grid-cols-[3rem_1fr]" data-reveal>
                  <span className="font-ui text-xs text-primary">0{index + 1}</span>
                  <p className="max-w-2xl font-ui text-base font-light leading-8 text-foreground md:text-lg">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-16 grid grid-cols-1 border-y border-border sm:grid-cols-3 lg:grid-cols-1">
              {values.map((value, index) => (
                <div key={value} className="border-b border-border py-6 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0" data-reveal>
                  <span className="mb-6 block font-editorial text-4xl text-primary">0{index + 1}</span>
                  <h3 className="font-ui text-xs font-semibold uppercase text-foreground">{value}</h3>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;