import { useState } from 'react';
import abstractCables from '@/assets/abstract-session-cables.jpg';
import abstractGlass from '@/assets/abstract-session-glass.jpg';
import abstractGesture from '@/assets/abstract-session-gesture.jpg';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';
import SubmissionSuccess from '@/components/SubmissionSuccess';
import { Progress } from '@/components/ui/progress';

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
const MIN_DURATION = 30;
const MAX_DURATION = 12 * 60;
const ALLOWED_EXT = ['mp3', 'wav', 'aif', 'aiff', 'm4a', 'flac'];

const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const readDuration = (file: File) =>
  new Promise<number | null>((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const cleanup = () => URL.revokeObjectURL(url);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      const dur = audio.duration;
      cleanup();
      resolve(Number.isFinite(dur) && dur > 0 ? dur : null);
    };
    audio.onerror = () => {
      cleanup();
      resolve(null);
    };
    audio.src = url;
  });

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
// Accepts links pasted without a scheme (open.spotify.com/..., www.…) by normalizing them.
const normalizeUrl = (v: string) => {
  const raw = v.trim();
  if (!raw) return '';
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+/, '')}`;
};

const isUrl = (v: string) => {
  const raw = v.trim();
  if (!raw) return true; // empty is always valid — the field is optional
  if (/\s/.test(raw)) return false;
  try {
    const url = new URL(normalizeUrl(raw));
    return (url.protocol === 'http:' || url.protocol === 'https:') && /\.[a-z]{2,}$/i.test(url.hostname);
  } catch {
    return false;
  }
};

const uploadWithProgress = (path: string, file: File, onProgress: (percent: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/demos/${path}`;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
    });
    xhr.addEventListener('error', () => reject(new Error('Upload failed')));
    xhr.addEventListener('abort', () => reject(new Error('Upload aborted')));

    xhr.open('POST', url);
    xhr.setRequestHeader('apikey', key);
    if (!key?.startsWith('sb_publishable_') && !key?.startsWith('sb_secret_')) {
      xhr.setRequestHeader('Authorization', `Bearer ${key}`);
    }
    xhr.send(file);
  });

const inputClass =
  'w-full rounded-[10px] bg-background border border-border px-4 py-3 text-sm font-ui text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none transition-colors';

// FAQ structured data (rich results) for the demo submission page.
const FAQ_CONTENT: Record<string, { q: string; a: string }[]> = {
  fr: [
    { q: 'Comment envoyer ma démo à Streambox Records ?', a: 'Remplissez le formulaire en 4 étapes sur la page « Déposer sa musique » : identité, projet, fichier audio ou lien d’écoute, puis réseaux et message. Vous recevez un e-mail de confirmation immédiat.' },
    { q: 'Quels formats audio sont acceptés ?', a: 'MP3, WAV, AIFF, M4A et FLAC, jusqu’à 50 Mo, pour une durée comprise entre 30 secondes et 12 minutes. Un lien Spotify, SoundCloud ou YouTube est également possible.' },
    { q: 'Combien de temps avant une réponse ?', a: 'Chaque démo est écoutée par un humain. Le délai d’étude est de 10 à 14 jours ; seuls les projets retenus reçoivent une réponse directe.' },
    { q: 'La soumission est-elle gratuite ?', a: 'Oui, envoyer sa musique à Streambox Records est entièrement gratuit et sans clause cachée.' },
  ],
  en: [
    { q: 'How do I send my demo to Streambox Records?', a: 'Fill in the 4-step form on the “Submit music” page: identity, project, audio file or listening link, then socials and message. You get an instant confirmation email.' },
    { q: 'Which audio formats are accepted?', a: 'MP3, WAV, AIFF, M4A and FLAC, up to 50 MB, between 30 seconds and 12 minutes long. A Spotify, SoundCloud or YouTube link also works.' },
    { q: 'How long does a reply take?', a: 'Every demo is listened to by a human. Review takes 10 to 14 days; only selected projects receive a direct answer.' },
    { q: 'Is submitting free?', a: 'Yes, sending your music to Streambox Records is completely free with no hidden clauses.' },
  ],
  nl: [
    { q: 'Hoe stuur ik mijn demo naar Streambox Records?', a: 'Vul het formulier in 4 stappen in op de pagina “Muziek insturen”: identiteit, project, audiobestand of luisterlink, daarna socials en bericht. Je krijgt meteen een bevestigingsmail.' },
    { q: 'Welke audioformaten worden aanvaard?', a: 'MP3, WAV, AIFF, M4A en FLAC, tot 50 MB, met een duur tussen 30 seconden en 12 minuten. Een link naar Spotify, SoundCloud of YouTube kan ook.' },
    { q: 'Hoelang duurt een antwoord?', a: 'Elke demo wordt door een mens beluisterd. De beoordeling duurt 10 tot 14 dagen; enkel geselecteerde projecten krijgen een rechtstreeks antwoord.' },
    { q: 'Is insturen gratis?', a: 'Ja, je muziek naar Streambox Records sturen is volledig gratis en zonder verborgen clausules.' },
  ],
};

const demoFaqSchema = (lang: string) => ({
  '@type': 'FAQPage',
  '@id': 'https://streambox-records.com/demos#faq',
  mainEntity: (FAQ_CONTENT[lang] ?? FAQ_CONTENT.en).map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
});

const DemosPage = () => {
  const { t, lang } = useLanguage();
  const d = t.demos;

  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileDuration, setFileDuration] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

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
      if (!isUrl(values.music_link)) {
        e.music_link = d.invalidUrl;
        e.music_linkTip = d.invalidUrlTip;
      }
      if (!isUrl(values.extra_link)) {
        e.extra_link = d.invalidUrl;
        e.extra_linkTip = d.invalidUrlTip;
      }
      if (file && file.size > MAX_FILE) {
        e.file = `${d.fileTooLarge} ${d.fileTooLargeDetail.replace('{{size}}', formatBytes(file.size))}`;
        e.fileTip = d.fileTooLargeTip;
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const clearFile = () => {
    setFileUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFile(null);
    setFileDuration(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    clearFile();
    setErrors((prev) => ({ ...prev, file: '', fileTip: '' }));
    if (!picked) return;

    const fail = (msg: string, tip = '') => {
      setErrors((prev) => ({ ...prev, file: msg, fileTip: tip }));
      e.target.value = '';
    };

    const ext = picked.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT.includes(ext) || (picked.type && !picked.type.startsWith('audio/'))) {
      return fail(
        `${d.fileInvalidFormat} ${d.fileInvalidFormatDetail.replace('{{ext}}', ext || '?')}`,
        d.fileInvalidFormatTip,
      );
    }
    if (picked.size > MAX_FILE) {
      return fail(
        `${d.fileTooLarge} ${d.fileTooLargeDetail.replace('{{size}}', formatBytes(picked.size))}`,
        d.fileTooLargeTip,
      );
    }

    setChecking(true);
    const duration = await readDuration(picked);
    setChecking(false);

    if (duration === null) return fail(d.fileUnreadable, d.fileUnreadableTip);
    if (duration < MIN_DURATION) {
      return fail(
        `${d.fileTooShort} ${d.fileTooShortDetail.replace('{{duration}}', formatDuration(duration))}`,
        d.fileTooShortTip,
      );
    }
    if (duration > MAX_DURATION) {
      return fail(
        `${d.fileTooLong} ${d.fileTooLongDetail.replace('{{duration}}', formatDuration(duration))}`,
        d.fileTooLongTip,
      );
    }

    setFile(picked);
    setFileDuration(duration);
    setFileUrl(URL.createObjectURL(picked));
  };

  const goNext = () => {
    if (!validate(step)) return;
    setStep((s) => Math.min(s + 1, 3));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>('#submission-form input, #submission-form textarea, #submission-form select')
        ?.focus();
    });
  };

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>('#submission-form input, #submission-form textarea, #submission-form select')
        ?.focus();
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(0) || !validate(1) || !validate(2)) return;
    setSending(true);
    setFailed(false);
    setUploadProgress(0);
    try {
      let audio_path: string | null = null;
      if (file) {
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
        const path = `submissions/${crypto.randomUUID()}-${safe}`;
        await uploadWithProgress(path, file, (percent) => setUploadProgress(percent));
        audio_path = path;
      }
      const submissionId = crypto.randomUUID();
      const { error } = await supabase
        .from('demo_submissions')
        .insert({
          id: submissionId,
          ...values,
          music_link: normalizeUrl(values.music_link),
          extra_link: normalizeUrl(values.extra_link),
          audio_path,
        });
      if (error) throw error;
      try {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'demo-confirmation',
            recipientEmail: values.email,
            idempotencyKey: `demo-confirm-${submissionId}`,
            templateData: {
              artistName: values.artist_name,
              projectTitle: values.project_title,
              lang,
            },
          },
        });
      } catch (mailErr) {
        console.error('Confirmation email failed', mailErr);
      }
      try {
        let audioUrl: string | undefined;
        if (audio_path) {
          const { data: signed } = await supabase.storage
            .from('demos')
            .createSignedUrl(audio_path, 60 * 60 * 24 * 30);
          audioUrl = signed?.signedUrl ?? undefined;
        }
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'demo-notification',
            recipientEmail: 'pascal@streambox.be',
            idempotencyKey: `demo-notify-${submissionId}`,
            templateData: {
              artistName: values.artist_name,
              realName: values.real_name,
              email: values.email,
              phone: values.phone,
              city: values.city,
              country: values.country,
              projectTitle: values.project_title,
              genre: values.genre,
              releaseStatus: values.release_status,
              releaseDate: values.release_date,
              musicLink: normalizeUrl(values.music_link),
              extraLink: normalizeUrl(values.extra_link),
              instagram: values.instagram,
              tiktok: values.tiktok,
              audience: values.audience,
              message: values.message,
              audioUrl,
            },
          },
        });
      } catch (notifyErr) {
        console.error('Notification email failed', notifyErr);
      }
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
    opts: {
      type?: string;
      textarea?: boolean;
      placeholder?: string;
      optional?: boolean;
      hint?: string;
      examples?: string[];
    } = {}
  ) => (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <label htmlFor={key} className="font-ui text-xs tracking-widest small-caps text-muted-foreground">
          {label}
        </label>
        {opts.optional && (
                       className="inline-flex items-center rounded-[10px] border border-border bg-muted/40 px-2 py-0.5 font-ui text-[0.6rem] uppercase text-muted-foreground">
            {d.optionalBadge}
          </span>
        )}
      </div>
      {opts.hint && (
        <p id={`${key}-hint`} className="mb-2 font-ui text-xs leading-relaxed text-muted-foreground/80">
          {opts.hint}
        </p>
      )}
      {opts.textarea ? (
        <textarea
          id={key}
          rows={5}
          maxLength={2000}
          value={values[key]}
          onChange={set(key)}
          placeholder={opts.placeholder}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={
            [opts.hint ? `${key}-hint` : null, errors[key] ? `${key}-error` : null]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className={inputClass}
        />
      ) : (
        <input
          id={key}
          type={opts.type ?? 'text'}
          value={values[key]}
          onChange={set(key)}
          placeholder={opts.placeholder}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={
            [opts.hint ? `${key}-hint` : null, errors[key] ? `${key}-error` : null]
              .filter(Boolean)
              .join(' ') || undefined
          }
          className={inputClass}
        />
      )}
      {opts.examples && opts.examples.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="font-ui text-[0.65rem] uppercase tracking-widest text-muted-foreground/70">
            {d.examplesLabel}
          </span>
          {opts.examples.map((ex) => (
            <span
              key={ex}
              className="inline-flex items-center rounded-[10px] border border-border/60 bg-muted/30 px-2 py-1 font-ui text-[0.65rem] tracking-wide text-muted-foreground"
            >
              {ex}
            </span>
          ))}
        </div>
      )}
      {errors[key] && (
        <div
          id={`${key}-error`}
          role="alert"
          className="mt-2 rounded-[10px] border border-destructive/30 bg-destructive/5 px-3 py-2"
        >
          <p className="text-xs font-ui text-destructive">{errors[key]}</p>
          {errors[`${key}Tip`] && (
            <p className="mt-1 text-xs font-ui text-muted-foreground">{errors[`${key}Tip`]}</p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <SEO
        path="/demos"
        title={`${d.title} — Streambox Records`}
        description={d.subtitle}
        schemaType="ContactPage"
        breadcrumbs={[{ name: d.title, path: '/demos' }]}
        structuredData={demoFaqSchema(lang)}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background px-6 pb-24 pt-32 md:px-12 md:pb-40 md:pt-40">
        <div className="mx-auto max-w-[1400px]">
          <header className="grid gap-10 border-b border-border pb-20 lg:grid-cols-12 lg:pb-28">
            <p className="font-ui text-[0.65rem] font-medium text-primary lg:col-span-3">01 / A&amp;R</p>
            <div className="lg:col-span-8">
            <h1 className="font-editorial text-[clamp(3.5rem,8vw,7.5rem)] font-light leading-[0.9] text-foreground">
              {d.title}
            </h1>
            <p className="ml-[10%] mt-8 max-w-xl font-editorial text-[clamp(1.4rem,3vw,2.5rem)] font-light leading-tight text-muted-foreground">
              {d.subtitle}
            </p>

            {/* Trust badges */}
            <div className="mt-10 grid gap-3 border-y border-border py-5 sm:grid-cols-3">
              {[d.trust1, d.trust2, d.trust3].map((badge, index) => (
                <span
                  key={badge}
                  className="flex items-start gap-3 font-ui text-[0.65rem] uppercase leading-5 text-muted-foreground"
                >
                  <span className="text-primary">0{index + 1}</span>
                  {badge}
                </span>
              ))}
            </div>
            </div>
          </header>

        <div className="grid grid-cols-1 items-start gap-16 py-20 lg:grid-cols-5 lg:gap-20 lg:py-32">
          <div className="lg:col-span-2">
          <p className="mb-12 font-ui text-[0.65rem] font-medium text-primary">02 / {d.stepLabel}</p>

          {done ? (
            <SubmissionSuccess
              artistName={values.artist_name}
              projectTitle={values.project_title}
              email={values.email}
              onReset={() => { setValues(EMPTY); setFile(null); setStep(0); setDone(false); }}
            />
          ) : (
            <form id="submission-form" onSubmit={handleSubmit} noValidate className="scroll-mt-32">
              {/* Progress */}
              <div className="mb-10">
                <div className="flex items-center justify-between font-ui text-xs tracking-widest small-caps text-muted-foreground mb-3">
                  <span aria-live="polite">{`${d.stepLabel} ${step + 1} ${d.of} 4`}</span>
                  <span className="text-primary">{d.steps[step]}</span>
                </div>
                <div
                  className="flex gap-1"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={4}
                  aria-valuenow={step + 1}
                  aria-valuetext={`${d.stepLabel} ${step + 1} ${d.of} 4 — ${d.steps[step]}`}
                >
                  {d.steps.map((_, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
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
                    {field('music_link', d.musicLink, {
                      placeholder: 'https://open.spotify.com/track/…',
                      optional: true,
                      hint: d.musicLinkHint,
                      examples: d.musicLinkExamples,
                    })}
                    {field('extra_link', d.extraLink, {
                      placeholder: 'https://…',
                      optional: true,
                      hint: d.extraLinkHint,
                    })}
                    <div>
                      <label htmlFor="audio" className="block font-ui text-xs tracking-widest small-caps text-muted-foreground mb-2">
                        {d.audioFile}
                      </label>
                      <input
                        id="audio"
                        type="file"
                        accept=".mp3,.wav,.aif,.aiff,.m4a,.flac,audio/*"
                        onChange={handleFileChange}
                         className="w-full rounded-[10px] bg-background border border-border px-4 py-3 text-sm font-ui text-muted-foreground file:mr-4 file:rounded-[10px] file:border file:border-border file:bg-transparent file:px-3 file:py-1 file:text-xs file:text-foreground"
                      />
                      <p className="mt-2 text-xs font-ui text-muted-foreground/70">{d.fileHint}</p>
                      {checking && <p className="mt-2 text-xs font-ui text-muted-foreground">{d.fileChecking}</p>}
                      {errors.file && (
                        <div className="mt-2 border border-destructive/40 bg-destructive/5 px-3 py-2" role="alert">
                          <p className="text-xs font-ui text-destructive">{errors.file}</p>
                          {errors.fileTip && (
                            <p className="mt-1 text-xs font-ui text-muted-foreground">{errors.fileTip}</p>
                          )}
                        </div>
                      )}

                      {file && fileUrl && (
                        <div className="mt-4 border border-border bg-surface p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="font-ui text-sm text-foreground truncate">{file.name}</p>
                              <p className="mt-1 font-ui text-xs text-muted-foreground">
                                {d.fileDuration}: {fileDuration !== null ? formatDuration(fileDuration) : '—'} · {d.fileSize}: {formatBytes(file.size)}
                              </p>
                              <p className="mt-1 font-ui text-xs text-primary">{d.fileValid}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                clearFile();
                                const input = document.getElementById('audio') as HTMLInputElement | null;
                                if (input) input.value = '';
                              }}
                              className="shrink-0 border border-border px-3 py-1 font-ui text-xs text-muted-foreground transition-colors hover:text-foreground"
                            >
                              {d.fileRemove}
                            </button>
                          </div>
                          <p className="mt-3 font-ui text-xs tracking-widest small-caps text-muted-foreground">{d.filePreview}</p>
                          <audio controls src={fileUrl} className="mt-2 w-full" />
                        </div>
                      )}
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

              {sending && (
                <div className="mt-8 space-y-2">
                  <div className="flex items-center justify-between font-ui text-xs text-muted-foreground">
                    <span>{uploadProgress >= 100 ? d.sending : d.uploading}</span>
                    <span>{uploadProgress >= 100 ? d.sending : d.uploadProgress.replace('{{percent}}', String(uploadProgress))}</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {failed && (
                <div role="alert" className="mt-8 border border-destructive/40 p-4">
                  <p className="font-ui text-sm text-destructive">{d.errorTitle}</p>
                  <p className="font-ui text-xs text-muted-foreground mt-1">{d.errorBody}</p>
                </div>
              )}

              <div className="mt-12 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={step === 0 || sending}
                  className="min-h-11 border border-border px-6 py-3 text-sm font-ui text-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {d.back}
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={sending}
                    className="min-h-11 bg-primary text-primary-foreground px-8 py-3 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {d.next}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={sending}
                    aria-busy={sending}
                    className="min-h-11 bg-primary text-primary-foreground px-8 py-3 text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {sending ? d.sending : d.submit}
                  </button>
                )}
              </div>
            </form>
          )}
          </div>

           {/* Abstract session imagery */}
          <aside aria-hidden="true" className="hidden lg:block lg:col-span-3 lg:sticky lg:top-32">
             <div className="grid grid-cols-12 gap-5">
               <div className="col-span-10 col-start-3 overflow-hidden">
                <img
                   src={abstractCables}
                  alt="Session d'enregistrement en studio — voix au micro"
                  loading="lazy"
                   width={1280}
                   height={1600}
                   className="aspect-[4/5] w-full object-cover grayscale transition-opacity duration-700 hover:opacity-80"
                />
              </div>
               <div className="col-span-6 -mt-24 overflow-hidden border-[10px] border-background">
                <img
                   src={abstractGlass}
                  alt="Mains sur une console de mixage analogique"
                  loading="lazy"
                   width={1600}
                   height={1100}
                   className="aspect-[5/4] w-full object-cover grayscale"
                />
              </div>
               <div className="col-span-5 col-start-8 mt-8 overflow-hidden">
                <img
                   src={abstractGesture}
                  alt="Musicien à la guitare dans une cabine d'enregistrement"
                  loading="lazy"
                   width={1280}
                   height={1600}
                   className="aspect-square w-full object-cover grayscale"
                />
              </div>
               <div className="col-span-10 col-start-3 mt-4 flex justify-between border-t border-border pt-4 font-ui text-[0.65rem] text-muted-foreground"><span>Streambox / Sessions</span><span className="text-primary">Rhode-Saint-Genèse</span></div>
            </div>
          </aside>
        </div>
        </div>
      </main>

      {/* Mobile sticky submit CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-background/95 backdrop-blur-md border-t border-border md:hidden">
        <a
          href="#submission-form"
          className="block w-full rounded-[10px] bg-primary text-primary-foreground px-6 py-3.5 text-center text-sm font-ui font-medium tracking-wide transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
        >
          {d.submit}
        </a>
      </div>

      <FooterSection />
    </>
  );
};

export default DemosPage;
