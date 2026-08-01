import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';

const InvestorLoginPage = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Auth will be implemented with Lovable Cloud
  };

  return (
    <>
      <SEO
        path="/investors"
        title={`${t.investorLogin.title} — Streambox Records`}
        description={t.investorLogin.subtitle}
        noIndex
      />
      <CustomCursor />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen flex items-center justify-center px-6">
        <div className="w-full max-w-[420px]">
          {/* Header */}
          <div className="mb-12 text-center">
            <span className="font-ui text-primary text-xs tracking-[0.3em] small-caps block mb-4">
              SBR
            </span>
            <h1 className="font-editorial text-foreground text-2xl md:text-3xl tracking-tight mb-3">
              {t.investorLogin.title}
            </h1>
            <p className="font-ui text-muted-foreground text-sm font-light">
              {t.investorLogin.subtitle}
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="font-ui text-muted-foreground text-xs tracking-[0.1em] block mb-2">
                {t.investorLogin.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-b border-border text-foreground font-ui text-base py-3 px-0 focus:outline-none focus:border-primary transition-colors duration-300 placeholder:text-muted-foreground/40"
                required
              />
            </div>

            <div>
              <label className="font-ui text-muted-foreground text-xs tracking-[0.1em] block mb-2">
                {t.investorLogin.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-b border-border text-foreground font-ui text-base py-3 px-0 focus:outline-none focus:border-primary transition-colors duration-300"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full border border-primary text-primary font-ui text-sm tracking-[0.15em] py-4 relative overflow-hidden group transition-colors duration-500 hover:text-primary-foreground mt-4"
            >
              <span className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
              <span className="relative z-10">{t.investorLogin.login}</span>
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-8 text-center space-y-3">
            <button className="font-ui text-muted-foreground text-xs hover:text-primary transition-colors">
              {t.investorLogin.forgot}
            </button>
            <p className="font-ui text-muted-foreground/60 text-xs">
              {t.investorLogin.noAccess}
            </p>
          </div>
        </div>
      </main>
    </>
  );
};

export default InvestorLoginPage;
