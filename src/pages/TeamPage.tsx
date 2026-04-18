import { useLanguage } from '@/contexts/LanguageContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';

const TeamPage = () => {
  const { t } = useLanguage();
  useScrollReveal();

  const team = [
    {
      name: 'À annoncer',
      role: t.teamPage.roles.founder,
      initials: 'SBR',
    },
    {
      name: 'À annoncer',
      role: t.teamPage.roles.creative,
      initials: 'SBR',
    },
    {
      name: 'À annoncer',
      role: t.teamPage.roles.operations,
      initials: 'SBR',
    },
  ];

  return (
    <>
      <SEO
        path="/team"
        title={`${t.teamPage.title} — Streambox Records`}
        description={t.teamPage.subtitle}
        schemaType="AboutPage"
      />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen pt-32 md:pt-40 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-24" data-reveal>
            <h1 className="font-editorial text-foreground text-3xl md:text-5xl tracking-tight mb-4">
              {t.teamPage.title}
            </h1>
            <p className="font-ui text-muted-foreground text-base md:text-lg font-light">
              {t.teamPage.subtitle}
            </p>
          </div>

          {/* Team grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
            {team.map((member, i) => (
              <div
                key={i}
                className="group relative aspect-[3/4] overflow-hidden bg-surface border border-border flex flex-col items-center justify-center text-center p-8"
                data-reveal
              >
                {/* Avatar placeholder */}
                <div className="w-24 h-24 md:w-28 md:h-28 border border-primary/40 rounded-full flex items-center justify-center mb-6 group-hover:border-primary transition-colors duration-500">
                  <span className="font-editorial text-primary text-lg tracking-wider">
                    {member.initials}
                  </span>
                </div>

                <h2 className="font-editorial text-foreground text-xl md:text-2xl mb-2">
                  {member.name}
                </h2>
                <p className="font-ui text-muted-foreground text-sm tracking-wide small-caps">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <FooterSection />
    </>
  );
};

export default TeamPage;
