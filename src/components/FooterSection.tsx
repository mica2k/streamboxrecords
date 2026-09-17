import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import sbrLogo from '@/assets/sbr-logo.webp';

const FooterSection = () => {
  const { t } = useLanguage();

  // Social links are hidden until real URLs are provided
  const socialLinks: { label: string; href: string; icon: React.ReactNode }[] = [];

  return (
    <footer id="contact" className="bg-surface px-6 py-16 md:px-12 md:py-20" role="contentinfo">
      <div className="max-w-[1400px] mx-auto">
        <p className="mb-20 font-editorial text-[clamp(3.5rem,9vw,8rem)] font-light leading-[0.9] text-foreground">Streambox<br /><span className="ml-[10%] text-muted-foreground">Records.</span></p>
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Address */}
          <div className="md:col-span-2">
            <p className="small-caps text-primary text-[0.65rem] tracking-[0.2em] mb-4">{t.footer.addressLabel}</p>
            <address className="font-ui font-light text-base text-foreground not-italic leading-relaxed">
              Streambox Records / Streambox SRL<br />
              Rue de la Station 141<br />
              Rhode-Saint-Genèse, Belgique
            </address>
            <a
              href="mailto:pascal@streambox.be"
              className="inline-block mt-4 font-ui text-sm text-muted-foreground hover:text-primary transition-colors duration-300 story-link"
              aria-label="Email pascal@streambox.be"
            >
              pascal@streambox.be
            </a>
            <a
              href="tel:+32475202205"
              className="inline-block mt-2 font-ui text-sm text-muted-foreground hover:text-primary transition-colors duration-300 story-link"
              aria-label="Téléphone +32 475 20 22 05"
            >
              +32 475 20 22 05
            </a>
          </div>

          {/* Center: logo + tagline */}
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-px bg-primary mb-6" />
            <img
              src={sbrLogo}
              alt="Logo Streambox Records"
              className="h-12 w-12 md:h-14 md:w-14 mb-2 rounded-full object-contain transition-transform duration-300 hover:scale-105"
              loading="lazy"
              decoding="async"
              width={56}
              height={56}
            />
            <p className="small-caps text-muted-foreground text-[0.6rem] tracking-[0.2em] mt-3">
              {t.footer.tagline}
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col items-start md:items-end gap-3">
            <Link
              to="/contact"
              className="font-ui text-sm text-foreground hover:text-primary transition-colors duration-300 story-link"
            >
              {t.nav.contact}
            </Link>
            <Link
              to="/vision"
              className="font-ui text-sm text-foreground hover:text-primary transition-colors duration-300 story-link"
            >
              {t.nav.vision}
            </Link>
            <Link
              to="/demos"
              className="font-ui text-sm text-foreground hover:text-primary transition-colors duration-300 story-link"
            >
              {t.nav.demos}
            </Link>

            {socialLinks.length > 0 && (
              <div className="flex gap-4 mt-4">
                {socialLinks.map(({ label, href, icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-muted-foreground hover:text-primary transition-colors duration-300 hover:scale-110"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-ui text-[0.6rem] text-muted-foreground tracking-[0.2em] uppercase text-center md:text-left">
            {t.footer.rights}
          </p>
          <Link
            to="/investors"
            className="font-ui text-[0.55rem] text-muted-foreground/40 hover:text-muted-foreground tracking-[0.15em] uppercase transition-colors duration-300"
          >
            {t.nav.investors}
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
