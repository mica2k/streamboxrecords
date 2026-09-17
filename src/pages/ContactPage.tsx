import { useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { z } from 'zod';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import abstractGlass from '@/assets/abstract-session-glass.jpg';
import abstractGesture from '@/assets/abstract-session-gesture.jpg';

type ContactValues = { name: string; email: string; subject: string; message: string; website: string };
const EMPTY: ContactValues = { name: '', email: '', subject: '', message: '', website: '' };
const inputClass = 'w-full rounded-[10px] border border-border bg-background px-4 py-3 font-ui text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-primary focus:outline-none';

const ContactPage = () => {
  const { t, lang } = useLanguage();
  const c = t.contact;
  const m = c.manifesto;
  const f = c.form;
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactValues, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const schema = z.object({
    name: z.string().trim().min(2, f.errors.name).max(100, f.errors.name),
    email: z.string().trim().email(f.errors.email).max(255, f.errors.email),
    subject: z.string().trim().min(2, f.errors.subject).max(140, f.errors.subject),
    message: z.string().trim().min(10, f.errors.message).max(2000, f.errors.message),
    website: z.string().max(0),
  });

  const update = (key: keyof ContactValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (status !== 'idle') setStatus('idle');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = schema.safeParse(values);
    if (!result.success) {
      const nextErrors: Partial<Record<keyof ContactValues, string>> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof ContactValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setStatus('sending');
    const { error } = await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'contact-message',
        recipientEmail: 'pascal@streambox.be',
        idempotencyKey: `contact-${crypto.randomUUID()}`,
        templateData: { ...result.data, lang },
      },
    });
    if (error) {
      setStatus('error');
      return;
    }
    setValues(EMPTY);
    setStatus('sent');
  };

  const details = [
    { icon: Mail, label: c.email, value: 'pascal@streambox.be', href: 'mailto:pascal@streambox.be' },
    { icon: Phone, label: c.phone, value: '+32 475 20 22 05', href: 'tel:+32475202205' },
    { icon: MapPin, label: c.address, value: 'Rue de la Station 141, Rhode-Saint-Genèse', href: undefined },
  ];

  return (
    <>
      <SEO path="/contact" title={c.meta?.title} description={c.meta?.description} ogTitle={c.meta?.ogTitle} ogDescription={c.meta?.ogDescription} schemaType="ContactPage" breadcrumbs={[{ name: t.nav?.contact ?? 'Contact', path: '/contact' }]} structuredData={{ '@type': 'Organization', '@id': 'https://streambox-records.com/#organization', name: 'Streambox Records', alternateName: 'SBR', url: 'https://streambox-records.com', logo: { '@type': 'ImageObject', url: 'https://streambox-records.com/icon-512.png', width: 512, height: 512 }, email: 'pascal@streambox.be', telephone: '+32475202205', address: { '@type': 'PostalAddress', streetAddress: 'Rue de la Station 141', addressLocality: 'Rhode-Saint-Genèse', postalCode: '1640', addressRegion: 'Vlaams-Brabant', addressCountry: 'BE' }, contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: 'pascal@streambox.be', telephone: '+32475202205', availableLanguage: ['French', 'English', 'Dutch'] }] }} />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="bg-background px-6 pb-28 pt-32 md:px-12 md:pb-40 md:pt-40">
        <div className="mx-auto max-w-[1400px]">
          <header className="grid gap-12 border-b border-border pb-20 lg:grid-cols-12 lg:pb-28">
            <p className="font-ui text-[0.65rem] font-medium text-primary lg:col-span-3">01 / {t.nav.contact}</p>
            <div className="lg:col-span-8">
              <h1 className="font-editorial text-[clamp(3.5rem,8vw,7.5rem)] font-light leading-[0.9] text-foreground">{c.title}</h1>
              <p className="ml-[12%] mt-8 max-w-xl font-editorial text-[clamp(1.5rem,3vw,2.75rem)] font-light leading-tight text-muted-foreground">{c.subtitle}</p>
            </div>
          </header>

          <section className="grid gap-16 py-24 lg:grid-cols-12 lg:py-36" aria-labelledby="contact-story-title">
            <figure className="lg:col-span-7" data-reveal>
              <img src={abstractGlass} alt={c.photos[0].alt} className="aspect-[16/11] w-full object-cover grayscale" width={1600} height={1100} />
              <figcaption className="mt-4 flex justify-between gap-4 font-ui text-[0.65rem] text-muted-foreground"><span>{c.photos[0].caption}</span><span>{c.photos[0].credit}</span></figcaption>
            </figure>
            <div className="lg:col-span-5 lg:pt-20" data-reveal>
              <p className="mb-12 font-ui text-[0.65rem] font-medium text-primary">02 / {m.label}</p>
              <h2 id="contact-story-title" className="font-editorial text-[clamp(2rem,4vw,3.75rem)] font-light leading-tight text-foreground">{m.intro}</h2>
              <div className="mt-10 space-y-6 border-l border-border pl-7 font-ui text-base font-light leading-8 text-muted-foreground"><p>{m.whatWeDo}</p><p>{m.why}</p></div>
            </div>
          </section>

          <section className="grid gap-16 border-t border-border py-24 lg:grid-cols-12 lg:py-36" aria-labelledby="contact-form-title">
            <div className="lg:col-span-4" data-reveal>
              <p className="mb-12 font-ui text-[0.65rem] font-medium text-primary">03 / {f.label}</p>
              <h2 id="contact-form-title" className="font-editorial text-[clamp(2.5rem,5vw,4.75rem)] font-light leading-[0.95] text-foreground">{f.title}</h2>
              <p className="mt-7 max-w-md font-ui text-base font-light leading-8 text-muted-foreground">{f.intro}</p>
              <div className="mt-12 divide-y divide-border border-y border-border">
                {details.map(({ icon: Icon, label, value, href }) => {
                  const content = <><Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><span><span className="block font-ui text-[0.65rem] uppercase text-muted-foreground">{label}</span><span className="mt-1 block font-ui text-sm text-foreground">{value}</span></span></>;
                  return href ? <a key={label} href={href} className="flex gap-4 py-6 transition-colors hover:text-primary">{content}</a> : <div key={label} className="flex gap-4 py-6">{content}</div>;
                })}
              </div>
            </div>

            <div className="lg:col-span-7 lg:col-start-6" data-reveal>
              {status === 'sent' ? (
                <div className="border-y border-border py-16" role="status">
                  <p className="font-ui text-[0.65rem] font-medium text-primary">{f.sentLabel}</p>
                  <h3 className="mt-5 font-editorial text-3xl font-light text-foreground md:text-5xl">{f.sentTitle}</h3>
                  <p className="mt-5 max-w-xl font-ui leading-8 text-muted-foreground">{f.sentBody}</p>
                  <Button type="button" variant="outline" className="mt-8 min-h-12 px-6" onClick={() => setStatus('idle')}>{f.again}</Button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-7">
                  <div className="grid gap-7 sm:grid-cols-2">
                    <Field id="contact-name" label={f.name} error={errors.name}><input id="contact-name" value={values.name} onChange={update('name')} maxLength={100} autoComplete="name" className={inputClass} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} /></Field>
                    <Field id="contact-email" label={f.email} error={errors.email}><input id="contact-email" type="email" value={values.email} onChange={update('email')} maxLength={255} autoComplete="email" className={inputClass} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} /></Field>
                  </div>
                  <Field id="contact-subject" label={f.subject} error={errors.subject}><input id="contact-subject" value={values.subject} onChange={update('subject')} maxLength={140} className={inputClass} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined} /></Field>
                  <Field id="contact-message" label={f.message} error={errors.message}><textarea id="contact-message" value={values.message} onChange={update('message')} maxLength={2000} rows={8} className={inputClass} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} /></Field>
                  <div className="sr-only" aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update('website')} /></div>
                  {status === 'error' && <p role="alert" className="rounded-[10px] border border-destructive/40 bg-destructive/5 p-4 font-ui text-sm text-destructive">{f.error}</p>}
                  <Button type="submit" disabled={status === 'sending'} className="min-h-12 px-7 font-ui text-xs font-semibold">
                    {status === 'sending' ? f.sending : f.submit}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
              )}
            </div>
          </section>

          <section className="grid gap-10 border-t border-border pt-24 lg:grid-cols-12" data-reveal>
            <figure className="lg:col-span-5 lg:col-start-2"><img src={abstractGesture} alt={c.photos[2].alt} className="aspect-[4/5] w-full object-cover grayscale" loading="lazy" width={1280} height={1600} /><figcaption className="mt-4 flex justify-between font-ui text-[0.65rem] text-muted-foreground"><span>{c.photos[2].caption}</span><span>{c.photos[2].credit}</span></figcaption></figure>
            <p className="self-end font-editorial text-[clamp(2rem,4vw,4rem)] font-light leading-tight text-foreground lg:col-span-5 lg:pb-16">{m.closing}</p>
          </section>
        </div>
      </main>
      <FooterSection />
    </>
  );
};

const Field = ({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) => (
  <div>
    <label htmlFor={id} className="mb-2 block font-ui text-[0.65rem] uppercase text-muted-foreground">{label}</label>
    {children}
    {error && <p id={`${id}-error`} role="alert" className="mt-2 font-ui text-xs text-destructive">{error}</p>}
  </div>
);

export default ContactPage;