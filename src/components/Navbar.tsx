import { useState, useEffect } from 'react';
import { useLanguage, Lang } from '@/contexts/LanguageContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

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

  // Hybrid nav: home anchors + page links
  const homeAnchors = isHome
    ? [
        { href: '#about', label: t.nav.about },
        { href: '#artists', label: t.nav.artists },
        { href: '#releases', label: t.nav.releases },
        { href: '#contact', label: t.nav.contact },
      ]
    : [];

  const pageLinks = [
    { to: '/vision', label: t.nav.vision },
    { to: '/artists', label: t.nav.artistsPage },
    { to: '/team', label: t.nav.team },
    { to: '/investors', label: t.nav.investors },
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
          className="font-ui font-bold text-foreground tracking-[0.15em] text-sm relative"
          aria-label="Streambox Records home"
        >
          SBR
          <span className="absolute bottom-0 left-0 w-full h-px bg-primary" />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {/* Home anchors (only on homepage) */}
          {homeAnchors.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link-hover small-caps text-muted-foreground hover:text-primary transition-colors text-xs font-ui"
            >
              {link.label}
            </a>
          ))}

          {/* Separator if on homepage */}
          {isHome && homeAnchors.length > 0 && (
            <span className="w-px h-4 bg-border" />
          )}

          {/* Page links */}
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
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          <span className={`block w-5 h-px bg-foreground transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-[3.5px]' : ''}`} />
          <span className={`block w-5 h-px bg-foreground transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-[3.5px]' : ''}`} />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 top-16 bg-background/95 z-40 flex flex-col items-center justify-center gap-6"
          style={{ backdropFilter: 'blur(20px)' }}
        >
          {/* Home anchors */}
          {isHome &&
            homeAnchors.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-editorial text-2xl text-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}

          {isHome && <div className="w-12 h-px bg-border" />}

          {/* Page links */}
          {pageLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`font-editorial text-xl transition-colors ${
                location.pathname === link.to ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="flex items-center gap-2 mt-6">
            {langs.map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLang(l);
                  setMobileOpen(false);
                }}
                className={`small-caps text-sm px-2 py-1 ${
                  lang === l ? 'text-primary lang-active' : 'text-muted-foreground'
                }`}
                aria-label={`Switch to ${l.toUpperCase()}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
