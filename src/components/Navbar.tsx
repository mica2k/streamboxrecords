import { useState, useEffect } from 'react';
import { useLanguage, Lang } from '@/contexts/LanguageContext';

const Navbar = () => {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const langs: Lang[] = ['fr', 'nl', 'en'];
  const navLinks = [
    { href: '#about', label: t.nav.about },
    { href: '#artists', label: t.nav.artists },
    { href: '#releases', label: t.nav.releases },
    { href: '#contact', label: t.nav.contact },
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
        <a href="#" className="font-ui font-bold text-foreground tracking-[0.15em] text-sm relative" aria-label="Streambox Records home">
          SBR
          <span className="absolute bottom-0 left-0 w-full h-px bg-primary" />
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="small-caps text-muted-foreground hover:text-primary transition-colors text-xs font-ui"
            >
              {link.label}
            </a>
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
        <div className="md:hidden fixed inset-0 top-16 bg-background/95 z-40 flex flex-col items-center justify-center gap-8"
          style={{ backdropFilter: 'blur(20px)' }}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="font-editorial text-2xl text-foreground hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="flex items-center gap-2 mt-8">
            {langs.map((l) => (
              <button
                key={l}
                onClick={() => { setLang(l); setMobileOpen(false); }}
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
