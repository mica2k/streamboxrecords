import { useLanguage } from '@/contexts/LanguageContext';
import studioGuitar from '@/assets/studio-3.webp';

const AboutSection = () => {
  const { t } = useLanguage();
  const textBlocks = [t.about.body1, t.about.body2, t.about.body3];
  const values = [t.about.card1Title, t.about.card2Title, t.about.card3Title];

  return (
    <section id="about" className="bg-surface px-6 py-24 md:px-12 md:py-32" aria-label={t.about.sectionLabel}>
      <div className="mx-auto max-w-[1400px]">
        <header className="grid gap-6 border-b border-border pb-8 md:grid-cols-12 md:items-end">
          <p className="font-ui text-xs font-semibold uppercase text-primary md:col-span-3">01 — {t.about.sectionLabel}</p>
          <h2 className="font-editorial text-[clamp(4rem,9vw,8.5rem)] uppercase leading-[0.82] text-foreground md:col-span-9">
            {t.about.pullQuote}
          </h2>
        </header>

        <div className="grid gap-10 pt-10 lg:grid-cols-12 lg:gap-14">
          <figure className="relative overflow-hidden lg:col-span-5" data-reveal>
            <img src={studioGuitar} alt="Musicien travaillant en studio" className="aspect-[4/5] h-full w-full object-cover grayscale" loading="lazy" width={1024} height={768} />
            <figcaption className="absolute inset-x-4 bottom-4 flex justify-between font-ui text-[0.65rem] uppercase text-foreground">
              <span>Studio SBR</span><span>Rhode-Saint-Genèse</span>
            </figcaption>
          </figure>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="divide-y divide-border border-t border-border">
              {textBlocks.map((text, index) => (
                <div key={text} className="grid gap-4 py-7 md:grid-cols-[3rem_1fr]" data-reveal>
                  <span className="font-ui text-xs text-primary">0{index + 1}</span>
                  <p className="max-w-2xl font-ui text-lg font-light leading-8 text-foreground md:text-xl">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 grid grid-cols-1 border-y border-border sm:grid-cols-3">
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