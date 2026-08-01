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
    <section className="py-24 md:py-32 px-6 md:px-12 bg-surface border-y border-border" aria-label={n.title}>
      <div className="max-w-[800px] mx-auto text-center" data-reveal>
        <p className="small-caps text-primary text-xs tracking-[0.2em] mb-4">{n.title}</p>
        <h2 className="font-editorial text-foreground text-[clamp(1.75rem,4vw,3rem)] leading-[1.15] mb-4">
          {n.title}
        </h2>
        <p className="font-ui text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[600px] mx-auto">
          {n.body}
        </p>

        {success ? (
          <div role="status" aria-live="polite" className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-5 py-3 rounded-full">
            <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="font-ui text-sm text-primary">{n.success}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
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
        <p className="font-ui text-muted-foreground/60 text-[0.65rem] tracking-widest uppercase mt-5">
          {n.privacy}
        </p>
      </div>
    </section>
  );
};

export default NewsletterSection;
