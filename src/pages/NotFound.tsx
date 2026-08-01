import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '@/contexts/LanguageContext';

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>404 — Page not found | Streambox Records</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
        <div className="relative mb-8" aria-hidden="true">
          <svg width="120" height="120" viewBox="0 0 280 280" className="animate-vinyl-spin opacity-20">
            <defs>
              <radialGradient id="notFoundVinyl" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="hsl(0 0% 15%)" />
                <stop offset="100%" stopColor="hsl(0 0% 6%)" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="140" r="138" fill="url(#notFoundVinyl)" stroke="hsl(0 0% 20%)" strokeWidth="0.5" />
            {[40, 55, 70, 85, 100, 115].map((r) => (
              <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="hsl(0 0% 18%)" strokeWidth="0.3" />
            ))}
            <circle cx="140" cy="140" r="28" fill="hsl(38 65% 50%)" />
            <text x="140" y="144" textAnchor="middle" fill="hsl(0 0% 2.5%)" fontSize="10" fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="0.1em">
              SBR
            </text>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-editorial text-foreground/90 text-4xl">404</span>
          </div>
        </div>

        <h1 className="font-editorial text-foreground text-3xl md:text-5xl tracking-tight mb-4 text-center">
          {(t as any).notFound?.title || 'Page not found'}
        </h1>
        <p className="font-ui text-muted-foreground text-base md:text-lg max-w-md text-center mb-10 leading-relaxed">
          {(t as any).notFound?.body || "The page you're looking for doesn't exist or has been moved."}
        </p>
        <Link
          to="/"
          className="inline-block rounded-[10px] bg-primary text-primary-foreground px-8 py-4 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
        >
          {(t as any).notFound?.cta || 'Return to Home'}
        </Link>
      </div>
    </>
  );
};

export default NotFound;
