import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';
import SubmissionSuccess from '@/components/SubmissionSuccess';

type Values = {
  artist_name: string;
  real_name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  project_title: string;
  genre: string;
  release_status: string;
  release_date: string;
  music_link: string;
  extra_link: string;
  instagram: string;
  tiktok: string;
  audience: string;
  message: string;
};

const EMPTY: Values = {
  artist_name: '', real_name: '', email: '', phone: '', city: '', country: '',
  project_title: '', genre: '', release_status: 'unreleased', release_date: '',
  music_link: '', extra_link: '', instagram: '', tiktok: '', audience: '', message: '',
};

const MAX_FILE = 50 * 1024 * 1024;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const isUrl = (v: string) => /^https?:\/\/\S+\.\S+/.test(v.trim());

const inputClass =
  'w-full bg-surface border border-border px-4 py-3 text-sm font-ui text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none transition-colors';

const DemosPage = () => {
  const { t } = useLanguage();
  const d = t.demos;

  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = (index: number) => {
    const e: Record<string, string> = {};
    if (index === 0) {
      if (!values.artist_name.trim()) e.artist_name = d.required;
      if (!isEmail(values.email)) e.email = d.invalidEmail;
    }
    if (index === 1) {
      if (!values.project_title.trim()) e.project_title = d.required;
    }
    if (index === 2) {
      if (!isUrl(values.music_link)) e.music_link = d.invalidUrl;
      if (values.extra_link.trim() && !isUrl(values.extra_link)) e.extra_link = d.invalidUrl;
      if (file && file.size > MAX_FILE) e.file = d.fileTooLarge;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => {
    if (!validate(step)) return;
    setStep((s) => Math.min(s + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(0) || !validate(1) || !validate(2)) return;
    setSending(true);
    setFailed(false);
    try {
      let audio_path: string | null = null;
      if (file) {
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
        const path = `${crypto.randomUUID()}-${safe}`;
        const { error: upErr } = await supabase.storage.from('demos').upload(path, file);
        if (upErr) throw upErr;
        audio_path = path;
      }
      const { error } = await supabase.from('demo_submissions').insert({ ...values, audio_path });
      if (error) throw error;
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const field = (
    key: keyof Values,
    label: string,
    opts: { type?: string; textarea?: boolean; placeholder?: string } = {}
  ) => (
    <div>
      <label htmlFor={key} className="block font-ui text-xs tracking-widest small-caps text-muted-foreground mb-2">
        {label}
      </label>
      {opts.textarea ? (
        <textarea
          id={key}
          rows={5}
          maxLength={2000}
          value={values[key]}
          onChange={set(key)}
          placeholder={opts.placeholder}
          className={inputClass}
        />
      ) : (
        <input
          id={key}
          type={opts.type ?? 'text'}
          value={values[key]}
          onChange={set(key)}
          placeholder={opts.placeholder}
          className={inputClass}
        />
      )}
      {errors[key] && <p className="mt-2 text-xs font-ui text-destructive">{errors[key]}</p>}
    </div>
  );

  return (
    <>
      <SEO
        path="/demos"
        title={`${d.title} — Streambox Records`}
        description={d.subtitle}
        schemaType="ContactPage"
      />
      <CustomCursor />
      <Navbar />
      <main className="min-h-screen pt-32 md:pt-40 pb-24 px-6 md:px-12">
        <div className="max-w-[720px] mx-auto">
          <header className="mb-12 md:mb-16">
            <h1 className="font-editorial text-foreground text-3xl md:text-5xl tracking-tight mb-4">
              {d.title}
            </h1>
            <p className="font-ui text-muted-foreground text-base md:text-lg font-light">
              {d.subtitle}
            </p>
          </header>

          {done ? (
            <div className="border border-border bg-surface p-8 md:p-12 text-center">
              <h2 className="font-editorial text-primary text-2xl md:text-3xl mb-4">{d.successTitle}</h2>
              <p className="font-ui text-muted-foreground text-sm md:text-base leading-[1.9] mb-8">
                {d.successBody}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => { setValues(EMPTY); setFile(null); setStep(0); setDone(false); }}
                  className="border border-border px-6 py-3 text-sm font-ui text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {d.again}
                </button>
                <Link
                  to="/"
                  className="bg-primary text-primary-foreground px-6 py-3 text-sm font-ui font-medium tracking-wide"
                >
                  {d.backHome}
                </Link>
              </div>
            </div>
          ) : (
            <form id="submission-form" onSubmit={handleSubmit} noValidate>
              {/* Progress */}
              <div className="mb-10">
                <div className="flex items-center justify-between font-ui text-xs tracking-widest small-caps text-muted-foreground mb-3">
                  <span>{`${d.stepLabel} ${step + 1} ${d.of} 4`}</span>
                  <span className="text-primary">{d.steps[step]}</span>
                </div>
                <div className="flex gap-1">
                  {d.steps.map((_, i) => (
                    <span
                      key={i}
                      className={`h-px flex-1 transition-colors duration-500 ${i <= step ? 'bg-primary' : 'bg-border'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {step === 0 && (
                  <>
                    {field('artist_name', d.artistName)}
                    {field('real_name', d.realName)}
                    {field('email', d.email, { type: 'email', placeholder: 'your@email.com' })}
                    {field('phone', d.phone, { type: 'tel' })}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {field('city', d.city)}
                      {field('country', d.country)}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    {field('project_title', d.projectTitle)}
                    {field('genre', d.genre)}
                    <div>
                      <label htmlFor="release_status" className="block font-ui text-xs tracking-widest small-caps text-muted-foreground mb-2">
                        {d.releaseStatus}
                      </label>
                      <select
                        id="release_status"
                        value={values.release_status}
                        onChange={set('release_status')}
                        className={inputClass}
                      >
                        <option value="unreleased">{d.statusUnreleased}</option>
                        <option value="released">{d.statusReleased}</option>
                      </select>
                    </div>
                    {field('release_date', d.releaseDate, { type: 'date' })}
                  </>
                )}

                {step === 2 && (
                  <>
                    {field('music_link', d.musicLink, { placeholder: 'https://' })}
                    {field('extra_link', d.extraLink, { placeholder: 'https://' })}
                    <div>
                      <label htmlFor="audio" className="block font-ui text-xs tracking-widest small-caps text-muted-foreground mb-2">
                        {d.audioFile}
                      </label>
                      <input
                        id="audio"
                        type="file"
                        accept="audio/*"
                        onChange={(e) => {
                          setFile(e.target.files?.[0] ?? null);
                          setErrors((prev) => ({ ...prev, file: '' }));
                        }}
                        className="w-full bg-surface border border-border px-4 py-3 text-sm font-ui text-muted-foreground file:mr-4 file:border file:border-border file:bg-transparent file:px-3 file:py-1 file:text-xs file:text-foreground"
                      />
                      {errors.file && <p className="mt-2 text-xs font-ui text-destructive">{errors.file}</p>}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    {field('instagram', d.instagram, { placeholder: '@' })}
                    {field('tiktok', d.tiktok, { placeholder: '@' })}
                    {field('audience', d.audience)}
                    {field('message', d.message, { textarea: true })}
                  </>
                )}
              </div>

              {failed && (
                <div className="mt-8 border border-destructive/40 p-4">
                  <p className="font-ui text-sm text-destructive">{d.errorTitle}</p>
                  <p className="font-ui text-xs text-muted-foreground mt-1">{d.errorBody}</p>
                </div>
              )}

              <div className="mt-12 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={step === 0}
                  className="border border-border px-6 py-3 text-sm font-ui text-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:pointer-events-none"
                >
                  {d.back}
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="bg-primary text-primary-foreground px-8 py-3 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
                  >
                    {d.next}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={sending}
                    className="bg-primary text-primary-foreground px-8 py-3 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] disabled:opacity-50"
                  >
                    {sending ? d.sending : d.submit}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </main>
      <FooterSection />
    </>
  );
};

export default DemosPage;
