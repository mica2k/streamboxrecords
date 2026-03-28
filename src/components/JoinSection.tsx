import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import PencilCircle from '@/components/PencilCircle';

const JoinSection = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      window.location.href = `mailto:contact@streambox-records.be?subject=Demo%20Submission&body=From:%20${encodeURIComponent(email)}`;
      setSent(true);
    }
  };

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

        {!sent ? (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" data-reveal>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.join.placeholder}
              aria-label="Email"
              className="flex-1 bg-surface border border-border px-4 py-3 text-sm font-ui text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="relative overflow-hidden bg-primary text-primary-foreground px-6 py-3 text-sm font-ui font-medium tracking-wide group/submit transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
            >
              <span className="relative z-10">{t.join.submit}</span>
            </button>
          </form>
        ) : (
          <p className="text-primary font-ui text-sm">✓ Message envoyé</p>
        )}
      </div>
    </section>
  );
};

export default JoinSection;
