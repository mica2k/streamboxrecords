import { useLanguage } from '@/contexts/LanguageContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';
import anwarCover from '@/assets/anwar-lights-cover.jpg';

const artists = [
  {
    name: 'Anwar',
    role: 'Singer · Songwriter',
    image: anwarCover,
    slug: 'anwar',
    featured: true,
  },
  {
    name: 'Coming Soon',
    role: '',
    image: null,
    slug: null,
    featured: false,
  },
  {
    name: 'Coming Soon',
    role: '',
    image: null,
    slug: null,
    featured: false,
  },
];

const ArtistsPage = () => {
  const { t } = useLanguage();
  useScrollReveal();

  return (
    <>
      <SEO
        path="/artists"
        title={`${t.artistsPage.title} — Streambox Records`}
        description={t.artistsPage.subtitle}
        schemaType="CollectionPage"
      />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen pt-32 md:pt-40 pb-24 px-6 md:px-12">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-24" data-reveal>
            <h1 className="font-editorial text-foreground text-3xl md:text-5xl tracking-tight mb-4">
              {t.artistsPage.title}
            </h1>
            <p className="font-ui text-muted-foreground text-base md:text-lg font-light">
              {t.artistsPage.subtitle}
            </p>
          </div>

          {/* Artist Grid — Sequoia "Our Founders" style */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
            {artists.map((artist, i) => (
              <div
                key={i}
                className="group relative aspect-[3/4] overflow-hidden bg-surface"
                data-reveal
              >
                {artist.image ? (
                  <>
                    <img
                      src={artist.image}
                      alt={artist.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors duration-500" />
                    {/* Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                      <h2 className="font-editorial text-foreground text-2xl md:text-3xl mb-1">
                        {artist.name}
                      </h2>
                      <p className="font-ui text-primary text-sm tracking-wide">
                        {artist.role}
                      </p>
                    </div>
                    {/* Name always visible at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-background/80 to-transparent group-hover:opacity-0 transition-opacity duration-500">
                      <h2 className="font-editorial text-foreground text-xl">
                        {artist.name}
                      </h2>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center border border-border">
                    <div className="w-12 h-12 border border-muted-foreground/30 rounded-full flex items-center justify-center mb-4">
                      <span className="text-muted-foreground text-lg">+</span>
                    </div>
                    <p className="font-ui text-muted-foreground text-sm tracking-[0.15em] small-caps">
                      {artist.name}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <FooterSection />
    </>
  );
};

export default ArtistsPage;
