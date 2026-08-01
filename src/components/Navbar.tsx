import { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage, Lang } from '@/contexts/LanguageContext';
import { Link, useLocation } from 'react-router-dom';
import sbrLogo from '@/assets/sbr-logo.webp';

const Navbar = () => {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Track whether content should animate (delayed on open, instant on close)
  const [showContent, setShowContent] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Stagger content in after overlay fades in, reverse on close
  useEffect(() => {
    if (mobileOpen) {
      closeTimer.current = setTimeout(() => setShowContent(true), 80);
    } else {
      setShowContent(false);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    }
    return () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  }, [mobileOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const langs: Lang[] = ['fr', 'nl', 'en'];

  const pageLinks = [
    { to: '/', label: t.nav.home },
    { to: '/vision', label: t.nav.vision },
    { to: '/demos', label: t.nav.demos },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'nav-scrolled bg-background'
          : 'bg-background md:bg-transparent'
      }`}
      style={{
        backdropFilter: mobileOpen ? 'none' : 'blur(12px)',
        WebkitBackdropFilter: mobileOpen ? 'none' : 'blur(12px)',
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center z-50 relative"
          aria-label="Streambox Records home"
        >
          <img
            src={sbrLogo}
            alt="Streambox Records"
            className="h-9 md:h-10 w-9 md:w-10 rounded-full object-cover"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            width={40}
            height={40}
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

        {/* Desktop language switcher */}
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
          aria-controls="mobile-main-menu"
        >
          <span
            className="block w-5 h-px bg-foreground origin-center"
            style={{
              transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
              transform: mobileOpen ? 'rotate(45deg) translateY(3.5px)' : 'none',
            }}
          />
          <span
            className="block w-5 h-px bg-foreground origin-center"
            style={{
              transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
              transform: mobileOpen ? 'rotate(-45deg) translateY(-3.5px)' : 'none',
            }}
          />
        </button>
      </div>

      {/* Mobile fullscreen menu */}
      <div
        id="mobile-main-menu"
        className="md:hidden fixed inset-0 z-40"
        style={{
          backgroundColor: 'hsl(var(--background))',
          opacity: mobileOpen ? 1 : 0,
          visibility: mobileOpen ? 'visible' : 'hidden',
          transition: mobileOpen
            ? 'opacity 450ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0ms'
            : 'opacity 350ms cubic-bezier(0.4, 0, 1, 1) 50ms, visibility 0ms 400ms',
          pointerEvents: mobileOpen ? 'auto' : 'none',
        }}
        aria-hidden={!mobileOpen}
      >
        <div className="h-full w-full flex flex-col justify-between px-8 pt-24 pb-12">
          {/* Language selector — top */}
          <div
            className="flex items-center gap-4 mb-12"
            style={{
              opacity: showContent ? 1 : 0,
              transform: showContent ? 'translateY(0)' : 'translateY(-12px)',
              transition: showContent
                ? 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1) 120ms, transform 500ms cubic-bezier(0.16, 1, 0.3, 1) 120ms'
                : 'opacity 200ms ease 0ms, transform 200ms ease 0ms',
            }}
          >
            {langs.map((l) => (
              <button
                key={l}
                onClick={() => { setLang(l); closeMobile(); }}
                className={`small-caps text-xs tracking-[0.25em] px-3 py-1.5 rounded-full border transition-all duration-300 ${
                  lang === l
                    ? 'text-primary-foreground bg-primary border-primary'
                    : 'text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
                }`}
                aria-label={`Switch to ${l.toUpperCase()}`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Navigation links — center */}
          <div className="flex-1 flex flex-col justify-center gap-8">
            {pageLinks.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMobile}
                className={`group font-editorial text-5xl leading-[1.1] tracking-tight ${
                  location.pathname === link.to ? 'text-primary' : 'text-foreground'
                }`}
                style={{
                  opacity: showContent ? 1 : 0,
                  transform: showContent ? 'translateX(0)' : 'translateX(-24px)',
                  transition: showContent
                    ? `opacity 600ms cubic-bezier(0.16, 1, 0.3, 1) ${200 + i * 70}ms, transform 600ms cubic-bezier(0.16, 1, 0.3, 1) ${200 + i * 70}ms`
                    : `opacity 180ms ease ${(pageLinks.length - 1 - i) * 30}ms, transform 180ms ease ${(pageLinks.length - 1 - i) * 30}ms`,
                }}
              >
                <span className="inline-block group-hover:translate-x-3 group-hover:text-primary transition-all duration-300">
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Bottom — subtle branding */}
          <div
            className="text-muted-foreground/40 text-xs font-ui tracking-widest small-caps"
            style={{
              opacity: showContent ? 1 : 0,
              transform: showContent ? 'translateY(0)' : 'translateY(8px)',
              transition: showContent
                ? 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1) 500ms, transform 500ms cubic-bezier(0.16, 1, 0.3, 1) 500ms'
                : 'opacity 150ms ease 0ms, transform 150ms ease 0ms',
            }}
          >
            Streambox Records
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
