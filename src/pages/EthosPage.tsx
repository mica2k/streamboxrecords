import { useLanguage } from '@/contexts/LanguageContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';

const EthosPage = () => {
  const { t } = useLanguage();
  useScrollReveal();

  const paragraphs = [
    t.ethos.p1,
    t.ethos.p2,
    t.ethos.p3,
    t.ethos.p4,
    t.ethos.p5,
    t.ethos.p6,
    t.ethos.p7,
    t.ethos.p8,
  ];

  return (
    <>
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen pt-32 md:pt-40 pb-24 px-6">
        <article className="max-w-[680px] mx-auto">
          {/* Title — Sequoia editorial style */}
          <h1
            className="font-editorial text-foreground text-2xl md:text-3xl tracking-tight mb-16 md:mb-24"
            data-reveal
          >
            {t.ethos.title}
          </h1>

          {/* Manifesto paragraphs */}
          <div className="space-y-10 md:space-y-14">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className={`font-ui leading-[1.9] ${
                  i === 0
                    ? 'text-foreground font-medium text-xl md:text-2xl leading-[1.6]'
                    : 'text-muted-foreground text-base md:text-lg font-light'
                }`}
                data-reveal
              >
                {p}
              </p>
            ))}
          </div>

          {/* Closing mark */}
          <div className="mt-20 md:mt-28 flex items-center gap-4" data-reveal>
            <div className="w-12 h-px bg-primary" />
            <span className="font-ui text-primary text-xs tracking-[0.3em] small-caps">
              SBR — 2025
            </span>
          </div>
        </article>
      </main>
      <FooterSection />
    </>
  );
};

export default EthosPage;
