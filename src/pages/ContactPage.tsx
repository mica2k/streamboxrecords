import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Mail, MapPin, Phone } from 'lucide-react';

const ContactPage = () => {
  const { t } = useLanguage();
  const c = t.contact;
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <SEO
        path="/contact"
        schemaType="ContactPage"
        breadcrumbs={[{ name: t.nav?.contact ?? 'Contact', path: '/contact' }]}
        structuredData={{
          '@type': 'Organization',
          '@id': 'https://streambox-records.com/#organization',
          name: 'Streambox Records',
          url: 'https://streambox-records.com',
          email: 'contact@streambox-records.com',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Rue de la Station 141',
            addressLocality: 'Rhode-Saint-Genèse',
            postalCode: '1640',
            addressCountry: 'BE',
          },
        }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen pt-24 md:pt-32 pb-16 px-6 md:px-12 bg-background">
        <div className="max-w-[1100px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Left: info */}
            <div>
              <p className="small-caps text-primary text-xs tracking-[0.2em] mb-4" data-reveal>
                {t.nav.contact}
              </p>
              <h1 className="font-editorial text-foreground text-[clamp(2.5rem,5vw,4rem)] leading-[1.1] mb-6" data-reveal>
                {c.title}
              </h1>
              <p className="font-ui text-muted-foreground text-base md:text-lg leading-relaxed mb-12" data-reveal>
                {c.subtitle}
              </p>

              <div className="space-y-6" data-reveal>
                <a
                  href="mailto:music@streambox-records.com"
                  className="flex items-start gap-4 group p-4 -mx-4 rounded-[10px] transition-colors hover:bg-surface"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/30 text-primary">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-ui text-xs text-muted-foreground tracking-widest uppercase mb-1">{c.email}</p>
                    <p className="font-ui text-foreground group-hover:text-primary transition-colors">music@streambox-records.com</p>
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
                  href="tel:+3220000000"
                  className="flex items-start gap-4 group p-4 -mx-4 rounded-[10px] transition-colors hover:bg-surface"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-primary/30 text-primary">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-ui text-xs text-muted-foreground tracking-widest uppercase mb-1">{c.phone}</p>
                    <p className="font-ui text-foreground group-hover:text-primary transition-colors">+32 2 000 00 00</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right: form */}
            <div className="border border-border bg-surface rounded-[10px] p-6 md:p-10" data-reveal>
              {sent ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-primary/30 bg-primary/10 mb-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 className="font-editorial text-foreground text-2xl mb-2">{c.form.success}</h2>
                  <p className="font-ui text-muted-foreground text-sm">{c.subtitle}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="contact-name" className="block font-ui text-xs text-muted-foreground tracking-widest uppercase mb-2">
                      {c.form.name}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      className="w-full bg-background border border-border text-foreground px-4 py-3 font-ui text-sm focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block font-ui text-xs text-muted-foreground tracking-widest uppercase mb-2">
                      {t.demos.email}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      className="w-full bg-background border border-border text-foreground px-4 py-3 font-ui text-sm focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block font-ui text-xs text-muted-foreground tracking-widest uppercase mb-2">
                      {c.form.message}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      className="w-full bg-background border border-border text-foreground px-4 py-3 font-ui text-sm focus:border-primary focus:outline-none transition-colors resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-[10px] bg-primary text-primary-foreground px-6 py-4 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] hover:-translate-y-0.5"
                  >
                    {c.form.send}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default ContactPage;
