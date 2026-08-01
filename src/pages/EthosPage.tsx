import { useLanguage } from '@/contexts/LanguageContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import PencilCircle from '@/components/PencilCircle';
import SEO from '@/components/SEO';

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

  // Wrap "rare" with pencil circle in p2
  const renderParagraph = (p: string, i: number) => {
    if (i === 1) {
      const parts = p.split(/(rare|rares)/i);
      return parts.map((part, j) =>
        /^(rare|rares)$/i.test(part) ? (
          <PencilCircle key={j}>{part}</PencilCircle>
        ) : (
          <span key={j}>{part}</span>
        )
      );
    }
    return p;
  };

  return (
    <>
      <SEO
        path="/vision"
        title={`${t.ethos.title} — Streambox Records`}
        description={t.ethos.p1}
        schemaType="AboutPage"
        breadcrumbs={[{ name: t.ethos.title, path: '/vision' }]}
      />
      <CustomCursor />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen pt-32 md:pt-40 pb-24 px-6">
        <article className="max-w-[680px] mx-auto">
          <h1
            className="font-editorial text-foreground text-2xl md:text-3xl tracking-tight mb-16 md:mb-24"
            data-reveal
          >
            {t.ethos.title}
          </h1>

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
                {renderParagraph(p, i)}
              </p>
            ))}
          </div>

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
