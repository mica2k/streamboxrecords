import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import PencilCircle from '@/components/PencilCircle';

const JoinSection = () => {
  const { t } = useLanguage();

  // Split heading to wrap "music" with pencil circle
  const headingParts = t.join.heading.split(/(music|musique|muziek)/i);

  return (
    <section className="py-24 md:py-40 px-6 md:px-12" aria-label="Join SBR">
      <div className="max-w-[700px] mx-auto text-center">
        <h2 className="font-editorial font-bold text-foreground text-4xl md:text-6xl mb-4" data-reveal>
          {headingParts.map((part, i) =>
            /^(music|musique|muziek)$/i.test(part) ? (
              <PencilCircle key={i}>{part}</PencilCircle>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </h2>
        <p className="font-script text-primary text-2xl md:text-4xl mb-8 italic" data-reveal>
          {t.join.subheading}
        </p>
        <p className="font-ui font-light text-muted-foreground text-base md:text-lg leading-[1.9] mb-12" data-reveal>
          {t.join.body}
        </p>

        <div data-reveal>
          <Link
            to="/demos#submission-form"
            className="inline-block rounded-[10px] bg-primary text-primary-foreground px-8 py-4 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
          >
            {t.join.cta}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default JoinSection;
