import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';

const FooterSection = () => {
  const { t } = useLanguage();

  return (
    <footer id="contact" className="bg-surface py-16 md:py-24 px-6 md:px-12 border-t border-border" role="contentinfo">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid md:grid-cols-3 gap-12 mb-16">
          {/* Address */}
          <div>
            <p className="small-caps text-primary text-[0.65rem] tracking-[0.2em] mb-4">{t.footer.addressLabel}</p>
            <address className="font-ui font-light text-base text-foreground not-italic leading-relaxed">
              Streambox Records / Streambox SRL<br />
              Rue de la Station 141<br />
              Rhode-Saint-Genèse, Belgique
            </address>
          </div>

          {/* Center: logo + tagline */}
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-px bg-primary mb-6" />
            <span className="font-ui font-bold text-foreground tracking-[0.15em] text-sm mb-2 relative inline-block">
              SBR
              <span className="absolute bottom-0 left-0 w-full h-px bg-primary" />
            </span>
            <p className="small-caps text-muted-foreground text-[0.6rem] tracking-[0.2em] mt-3">
              {t.footer.tagline}
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col items-start md:items-end gap-3">
            <a
              href="mailto:contact@streambox-records.com"
              className="font-ui text-sm text-foreground hover:text-primary transition-colors"
              aria-label="Email contact@streambox-records.com"
            >
              contact@streambox-records.com
            </a>
            <div className="flex gap-4 mt-2">
              {/* Instagram */}
              <a href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
                </svg>
              </a>
              {/* Spotify */}
              <a href="#" aria-label="Spotify" className="text-muted-foreground hover:text-primary transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 15C10 14 14 13.5 17 15" strokeLinecap="round" />
                  <path d="M7 12C10 10.5 14.5 10 18 12" strokeLinecap="round" />
                  <path d="M6.5 9C10 7 15 6.5 19 9" strokeLinecap="round" />
                </svg>
              </a>
              {/* SoundCloud */}
              <a href="#" aria-label="SoundCloud" className="text-muted-foreground hover:text-primary transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M3 17V13M6 17V10M9 17V8M12 17V6M15 17V9M18 17V11" strokeLinecap="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-6 flex items-center justify-between">
          <p className="font-ui text-[0.6rem] text-muted-foreground tracking-[0.2em] uppercase">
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
