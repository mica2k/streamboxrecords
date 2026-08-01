import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import PencilCircle from '@/components/PencilCircle';

const JoinSection = () => {
  const { t } = useLanguage();

  // Split heading to wrap "music" with pencil circle
  const headingParts = t.join.heading.split(/(music|musique|muziek)/i);

  return (
    <section className="py-24 md:py-40 px-6 md:px-12" aria-label="Join SBR">
      <div className="max-w-[760px] mx-auto text-center">
        <h2 className="font-editorial font-bold text-foreground text-[clamp(2rem,5vw,3.75rem)] leading-[1.1] mb-4" data-reveal>
          {headingParts.map((part, i) =>
            /^(music|musique|muziek)$/i.test(part) ? (
              <PencilCircle key={i}>{part}</PencilCircle>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </h2>
        <p className="font-script text-primary text-[clamp(1.5rem,3vw,2.5rem)] mb-8 italic" data-reveal>
          {t.join.subheading}
        </p>
        <p className="font-ui font-light text-muted-foreground text-base md:text-lg leading-[1.9] mb-12" data-reveal>
          {t.join.body}
        </p>

        <div data-reveal className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/demos#submission-form"
            className="inline-flex items-center gap-2 rounded-[10px] bg-primary text-primary-foreground px-8 py-4 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] hover:-translate-y-0.5"
          >
            {t.join.cta}
          </Link>
          <Link
            to="/vision"
            className="inline-flex items-center gap-2 rounded-[10px] border border-border px-8 py-4 text-sm font-ui text-foreground transition-all duration-300 hover:border-primary hover:text-primary"
          >
            {t.nav.vision}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default JoinSection;
