import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const NewsletterSection = () => {
  const { t } = useLanguage();
  const n = t.newsletter;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast({ title: t.demos.invalidEmail, variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from('newsletter_subscribers' as any).insert({ email: value });
      if (error) throw error;
      setSuccess(true);
      setEmail('');
      // Send welcome email via edge function
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'newsletter-welcome',
          recipientEmail: value,
          idempotencyKey: `newsletter-welcome-${value}`,
          templateData: { email: value },
        },
      });
    } catch (err) {
      console.error('newsletter error', err);
      toast({ title: (n as any).error || 'Error', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="border-b border-border bg-background px-6 py-24 md:px-12 md:py-28" aria-label={n.title}>
      <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-12 md:items-end" data-reveal>
        <div className="md:col-span-7">
        <p className="mb-5 font-ui text-xs font-semibold uppercase text-primary">04 — Newsletter</p>
        <h2 className="font-editorial text-[clamp(4rem,9vw,8rem)] uppercase leading-[0.82] text-foreground">
          {n.title}
        </h2>
        <p className="mt-6 max-w-xl font-ui text-base leading-7 text-muted-foreground md:text-lg">
          {n.body}
        </p>
        </div>

        <div className="md:col-span-5">
        {success ? (
          <div role="status" aria-live="polite" className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-5 py-3 rounded-full">
            <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-ui text-sm text-primary">{n.success}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              {n.placeholder}
            </label>
            <input
              id="newsletter-email"
              name="email"
              autoComplete="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={n.placeholder}
              required
              className="flex-1 min-h-11 bg-background border border-border text-foreground px-5 py-3 font-ui text-sm transition-colors focus:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 rounded-[10px] bg-primary text-primary-foreground px-6 py-3 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {loading ? <span aria-live="polite">…</span> : n.submit}
            </button>
          </form>
        )}
        <p className="mt-5 font-ui text-[0.65rem] uppercase text-muted-foreground/60">
          {n.privacy}
        </p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
