import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import anwarCover from '@/assets/anwar-lights-cover.jpg';
import PencilCircle from '@/components/PencilCircle';

const ArtistsSection = () => {
  const { t } = useLanguage();

  return (
    <section id="artists" className="py-24 md:py-32 px-6 md:px-12" aria-label={t.artists.sectionTitle}>
      <div className="max-w-[1200px] mx-auto">
        <p className="small-caps text-primary text-xs tracking-[0.2em] mb-16" data-reveal>{t.artists.sectionTitle}</p>

        {/* Anwar spotlight */}
        <div className="grid md:grid-cols-2 gap-0" data-reveal>
          {/* Left: editorial photo */}
          <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[600px] overflow-hidden group">
            <img
              src={anwarCover}
              alt="Anwar – Lights"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
            <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 z-10">
              <h2 className="font-editorial font-black text-foreground text-[15vw] md:text-[6vw] leading-[0.85] tracking-tight">
                ANWAR
              </h2>
              <div className="w-20 h-[2px] bg-primary mt-3 mb-3 origin-left transition-transform duration-700 group-hover:scale-x-150" />
              <p className="font-script text-primary text-2xl md:text-3xl italic">
                <PencilCircle>Lights</PencilCircle>
              </p>
            </div>
          </div>

          {/* Right: bio + CTA */}
          <div className="bg-surface p-8 md:p-12 flex flex-col justify-center">
            <p className="font-ui font-light text-foreground leading-[1.9] text-base md:text-lg mb-10">
              {t.artists.anwarBio}
            </p>
            <a
              href="#"
              className="inline-flex self-start items-center border border-primary text-primary px-6 py-3 text-sm font-ui tracking-wide group/btn relative overflow-hidden transition-colors duration-500"
              aria-label={t.artists.listenCta}
            >
              <span className="absolute inset-0 bg-primary translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500 ease-out" />
              <span className="relative z-10 group-hover/btn:text-primary-foreground transition-colors duration-500">
                {t.artists.listenCta}
              </span>
            </a>
          </div>
        </div>

        {/* Link to artists page */}
        <div className="mt-10 text-right" data-reveal>
          <Link
            to="/artists"
            className="inline-flex items-center font-ui text-sm text-primary hover:text-foreground transition-colors duration-300 tracking-wide group/link"
          >
            <span>{t.artists.discoverAll}</span>
            <span className="ml-2 transition-transform duration-300 group-hover/link:translate-x-1">→</span>
          </Link>
        </div>

        {/* Marquee */}
        <div className="mt-12 overflow-hidden py-4 border-t border-b border-border" aria-hidden="true">
          <div className="animate-marquee whitespace-nowrap flex">
            {[...Array(4)].map((_, i) => (
              <span key={i} className="font-ui text-primary text-[0.75rem] tracking-[0.3em] uppercase mx-4">
                {t.artists.marquee}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ArtistsSection;
