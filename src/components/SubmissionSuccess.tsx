import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

type Props = {
  artistName: string;
  projectTitle: string;
  email: string;
  onReset: () => void;
};

const SubmissionSuccess = ({ artistName, projectTitle, email, onReset }: Props) => {
  const { t } = useLanguage();
  const d = t.demos;

  return (
    <div className="border border-border bg-surface rounded-[10px] p-8 md:p-12">
      <div className="max-w-[560px] mx-auto text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full border border-primary/30 bg-primary/10 mb-6">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-primary"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h2 className="font-editorial text-foreground text-2xl md:text-4xl tracking-tight mb-3">
          {d.successTitle}
        </h2>
        <p className="font-ui text-muted-foreground text-sm md:text-base leading-[1.8] mb-6">
          {d.successIntro}
        </p>

        <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-4 py-2 rounded-full mb-8">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <span className="font-ui text-xs tracking-widest small-caps text-primary">
            {d.statusLabel}
          </span>
        </div>

        <div className="text-left border border-border rounded-[10px] p-5 md:p-6 mb-8">
          <h3 className="font-ui text-xs tracking-widest small-caps text-muted-foreground mb-4">
            {d.summaryLabel}
          </h3>
          <dl className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="font-ui text-xs text-muted-foreground">{d.artistName}</dt>
              <dd className="font-ui text-sm text-foreground">{artistName || '—'}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="font-ui text-xs text-muted-foreground">{d.projectTitle}</dt>
              <dd className="font-ui text-sm text-foreground">{projectTitle || '—'}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="font-ui text-xs text-muted-foreground">{d.email}</dt>
              <dd className="font-ui text-sm text-foreground">{email || '—'}</dd>
            </div>
          </dl>
        </div>

        <div className="text-left mb-10">
          <h3 className="font-ui text-xs tracking-widest small-caps text-muted-foreground mb-5">
            {d.nextStepsTitle}
          </h3>
          <ol className="space-y-5 relative pl-6 before:absolute before:left-[7px] before:top-1 before:bottom-2 before:w-px before:bg-border">
            {d.nextSteps.map((step: string, i: number) => (
              <li key={i} className="relative">
                <span className="absolute -left-6 top-0 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-border bg-background">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                <span className="font-ui text-sm text-foreground leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={onReset}
            className="border border-border px-6 py-3 text-sm font-ui text-foreground hover:border-primary hover:text-primary transition-colors rounded-[10px]"
          >
            {d.again}
          </button>
          <Link
            to="/"
            className="bg-primary text-primary-foreground px-6 py-3 text-sm font-ui font-medium tracking-wide rounded-[10px] transition-all duration-300 hover:shadow-[0_0_30px_rgba(201,168,76,0.3)]"
          >
            {d.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SubmissionSuccess;
