import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Mail, MapPin, Phone } from 'lucide-react';

const ContactPage = () => {
  const { t } = useLanguage();
  const c = t.contact;
  const m = c.manifesto;

  return (
    <>
      <SEO
        path="/contact"
        title={c.meta?.title}
        description={c.meta?.description}
        ogTitle={c.meta?.ogTitle}
        ogDescription={c.meta?.ogDescription}
        schemaType="ContactPage"
        breadcrumbs={[{ name: t.nav?.contact ?? 'Contact', path: '/contact' }]}
        structuredData={{
          '@type': 'Organization',
          '@id': 'https://streambox-records.com/#organization',
          name: 'Streambox Records',
          alternateName: 'SBR',
          url: 'https://streambox-records.com',
          logo: {
            '@type': 'ImageObject',
            url: 'https://streambox-records.com/icon-512.png',
            width: 512,
            height: 512,
          },
          email: 'pascal@streambox.be',
          telephone: '+32475202205',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Rue de la Station 141',
            addressLocality: 'Rhode-Saint-Genèse',
            postalCode: '1640',
            addressRegion: 'Vlaams-Brabant',
            addressCountry: 'BE',
          },
          contactPoint: [
            {
              '@type': 'ContactPoint',
              name: 'Streambox Records — General enquiries',
              contactType: 'customer support',
              email: 'pascal@streambox.be',
              telephone: '+32475202205',
              url: 'https://streambox-records.com/contact',
              areaServed: ['BE', 'FR', 'NL', 'EU'],
              availableLanguage: ['French', 'English', 'Dutch'],
            },
            {
              '@type': 'ContactPoint',
              name: 'Streambox Records — A&R / demo submissions',
              contactType: 'A&R / demo submissions',
              email: 'pascal@streambox.be',
              telephone: '+32475202205',
              url: 'https://streambox-records.com/demos',
              areaServed: ['BE', 'FR', 'NL', 'EU'],
              availableLanguage: ['French', 'English', 'Dutch'],
            },
          ],
        }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen pt-24 md:pt-32 pb-16 px-6 md:px-12 bg-background">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-16 md:mb-24">
            <p className="small-caps text-primary text-xs tracking-[0.2em] mb-4" data-reveal>
              {t.nav.contact}
            </p>
            <h1 className="font-editorial text-foreground text-[clamp(2.5rem,6vw,5rem)] leading-[1.05] mb-6" data-reveal>
              {c.title}
            </h1>
            <p className="font-ui text-muted-foreground text-base md:text-lg leading-relaxed max-w-xl" data-reveal>
              {c.subtitle}
            </p>
          </div>

          {/* Content grid */}
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left: contact info */}
            <div className="lg:sticky lg:top-32 lg:self-start space-y-6" data-reveal>
              <a
                href="mailto:pascal@streambox.be"
                className="flex items-start gap-4 group p-4 -mx-4 rounded-[10px] transition-colors hover:bg-surface"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/30 text-primary">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-ui text-xs text-muted-foreground tracking-widest uppercase mb-1">{c.email}</p>
                  <p className="font-ui text-foreground group-hover:text-primary transition-colors">pascal@streambox.be</p>
                </div>
              </a>

              <div className="flex items-start gap-4 p-4 -mx-4 rounded-[10px]">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/30 text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-ui text-xs text-muted-foreground tracking-widest uppercase mb-1">{c.address}</p>
                  <address className="font-ui text-foreground not-italic leading-relaxed">
                    Streambox Records / Streambox SRL<br />
                    Rue de la Station 141<br />
                    Rhode-Saint-Genèse, Belgique
                  </address>
                </div>
              </div>

              <a
                href="tel:+32475202205"
                className="flex items-start gap-4 group p-4 -mx-4 rounded-[10px] transition-colors hover:bg-surface"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/30 text-primary">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-ui text-xs text-muted-foreground tracking-widest uppercase mb-1">{c.phone}</p>
                  <p className="font-ui text-foreground group-hover:text-primary transition-colors">+32 475 20 22 05</p>
                </div>
              </a>
            </div>

            {/* Right: artistic manifesto + images */}
            <div className="space-y-12" data-reveal>
              <div>
                <p className="small-caps text-primary text-[0.65rem] tracking-[0.2em] mb-4">{m.label}</p>
                <p className="font-editorial text-foreground text-2xl md:text-3xl leading-[1.25] mb-6">
                  {m.intro}
                </p>
              </div>

              {/* Image grid */}
              <div className="grid grid-cols-2 gap-4">
                {c.photos.map((photo, index) => {
                  const isWide = index === 0;
                  return (
                    <figure
                      key={index}
                      className={`group overflow-hidden rounded-[10px] border border-border ${isWide ? 'col-span-2' : ''}`}
                    >
                      <div className="overflow-hidden">
                        <img
                          src={`/contact-studio-${index + 1}.jpg`}
                          alt={photo.alt}
                          className={`w-full object-cover grayscale group-hover:scale-105 transition-transform duration-700 ${isWide ? 'h-56 md:h-72' : 'h-48 md:h-64'}`}
                          loading="lazy"
                          width={1024}
                          height={768}
                        />
                      </div>

                      <figcaption className="px-4 py-3 bg-surface border-t border-border">
                        <p className="font-editorial text-foreground text-sm md:text-base leading-snug">
                          {photo.caption}
                        </p>
                        <p className="font-ui text-muted-foreground text-[0.65rem] tracking-widest uppercase mt-1">
                          {photo.credit}
                        </p>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>


              <div className="space-y-6 font-ui text-muted-foreground text-base leading-relaxed">
                <p>{m.whatWeDo}</p>
                <p>{m.why}</p>
              </div>

              <p className="font-editorial text-foreground text-xl md:text-2xl leading-[1.3] pt-6 border-t border-border">
                {m.closing}
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default ContactPage;
