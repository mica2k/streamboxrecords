import { useState, useEffect } from 'react';
import { useLanguage, Lang } from '@/contexts/LanguageContext';
import { Link, useLocation } from 'react-router-dom';
import sbrLogo from '@/assets/sbr-logo.png';

const Navbar = () => {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const langs: Lang[] = ['fr', 'nl', 'en'];

  const pageLinks = [
    { to: '/', label: t.nav.home },
    { to: '/vision', label: t.nav.vision },
    { to: '/artists', label: t.nav.artistsPage },
    { to: '/team', label: t.nav.team },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'nav-scrolled bg-background/80' : 'bg-transparent'
      }`}
      style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center"
          aria-label="Streambox Records home"
        >
          <img
            src={sbrLogo}
            alt="Streambox Records"
            className="h-9 md:h-10 w-auto"
            loading="eager"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {pageLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link-hover small-caps text-xs font-ui transition-colors ${
                location.pathname === link.to
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-primary'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Language switcher */}
        <div className="hidden md:flex items-center gap-1 text-xs font-ui">
          {langs.map((l, i) => (
            <span key={l} className="flex items-center">
              <button
                onClick={() => setLang(l)}
                className={`small-caps px-1 py-1 transition-colors ${
                  lang === l ? 'text-primary lang-active' : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label={`Switch to ${l.toUpperCase()}`}
              >
                {l.toUpperCase()}
              </button>
              {i < langs.length - 1 && <span className="text-muted-foreground/40 mx-0.5">|</span>}
            </span>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 z-50 relative"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          <span className={`block w-5 h-px bg-foreground transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-[3.5px]' : ''}`} />
          <span className={`block w-5 h-px bg-foreground transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-[3.5px]' : ''}`} />
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed inset-0 bg-background z-40 transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="h-full w-full flex items-center">
          <div className="max-w-[1400px] mx-auto w-full px-6 md:px-12">
            <div className="flex flex-col items-start gap-6">
              {pageLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`font-editorial text-3xl tracking-tight transition-colors duration-300 ${
                    location.pathname === link.to ? 'text-primary' : 'text-foreground hover:text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="w-20 h-px bg-border my-8" />

            <div className="flex items-center gap-3">
              {langs.map((l) => (
                <button
                  key={l}
                  onClick={() => {
                    setLang(l);
                    setMobileOpen(false);
                  }}
                  className={`small-caps text-sm px-3 py-1.5 border transition-colors duration-300 ${
                    lang === l
                      ? 'text-primary border-primary/50'
                      : 'text-muted-foreground border-transparent hover:text-foreground'
                  }`}
                  aria-label={`Switch to ${l.toUpperCase()}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
