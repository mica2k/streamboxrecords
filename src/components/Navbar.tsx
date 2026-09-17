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

  // Escape closes the mobile menu and returns focus to the toggle
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const langs: Lang[] = ['fr', 'nl', 'en'];

  const skipLabel =
    lang === 'fr' ? 'Aller au contenu principal' : lang === 'nl' ? 'Naar hoofdinhoud' : 'Skip to main content';
  const menuLabel = lang === 'fr' ? 'Menu principal' : lang === 'nl' ? 'Hoofdmenu' : 'Main menu';

  const pageLinks = [
    { to: '/', label: t.nav.home },
    { to: '/vision', label: t.nav.vision },
    { to: '/demos', label: t.nav.demos },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <>
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-[10px] focus:border focus:border-primary focus:bg-background focus:px-4 focus:py-2 focus:font-ui focus:text-xs focus:uppercase focus:tracking-widest focus:text-foreground"
    >
      {skipLabel}
    </a>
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
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex items-center justify-between h-20 md:h-24">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-3 z-50 relative rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="Streambox Records home"
        >
          <img
            src={sbrLogo}
            alt="Streambox Records"
            className="h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 shrink-0 rounded-full object-contain transition-transform duration-300 hover:scale-105"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            width={40}
            height={40}
          />
          <span className="hidden sm:block">
            <span className="block font-ui text-[0.55rem] font-semibold uppercase text-muted-foreground">Independent music label</span>
            <span className="block font-editorial text-2xl uppercase leading-none text-foreground">Streambox.</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {pageLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={location.pathname === link.to ? 'page' : undefined}
              className={`nav-link-hover text-[0.65rem] font-ui font-semibold uppercase transition-colors rounded-[10px] px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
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
        <div className="hidden md:flex items-center gap-1 text-[0.65rem] font-ui font-semibold" role="group" aria-label="Language">
          {langs.map((l, i) => (
            <span key={l} className="flex items-center">
              <button
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`small-caps px-2 py-1 rounded-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  lang === l ? 'text-primary lang-active' : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label={`Switch to ${l.toUpperCase()}`}
              >
                {l.toUpperCase()}
              </button>
              {i < langs.length - 1 && (
                <span aria-hidden="true" className="text-muted-foreground/40 mx-0.5">|</span>
              )}
            </span>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          ref={toggleRef}
          className="md:hidden flex flex-col items-center justify-center gap-1.5 min-h-11 min-w-11 p-2 z-50 relative rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
        role="dialog"
        aria-modal={mobileOpen || undefined}
        aria-label={menuLabel}
        {...(!mobileOpen ? { inert: '' as unknown as boolean } : {})}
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
                aria-pressed={lang === l}
                className={`small-caps text-xs tracking-[0.25em] px-4 min-h-11 rounded-full border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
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
                aria-current={location.pathname === link.to ? 'page' : undefined}
                className={`group font-editorial text-5xl leading-[1.1] tracking-tight rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background ${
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
    </>
  );
};

export default Navbar;
