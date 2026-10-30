import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowLeft, RefreshCw, Trophy, Users, Music2, MousePointer2, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buildDashboard, isGroupMatch, isInactive, selectionLabel, type DashboardData } from '@/lib/selection-dashboard';
import { callSelection, TOKEN_KEY } from './SelectionPage';

type Artist = ReturnType<typeof buildDashboard>['artists'][number];
type SortKey = keyof Omit<Artist, 'id'>;
const number = new Intl.NumberFormat('fr-BE');
const pct = (value: number) => `${value.toLocaleString('fr-BE', { maximumFractionDigits: 1 })} %`;
const date = (value: string) => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('fr-BE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Brussels' }) : '—';
const columns: { key: SortKey; label: string }[] = [
  { key: 'artiste', label: 'Artiste' }, { key: 'selection', label: 'Sélection' }, { key: 'famille', label: 'Famille' },
  { key: 'votes', label: 'Votes' }, { key: 'droite', label: 'Swipes droite' }, { key: 'gauche', label: 'Swipes gauche' },
  { key: 'adhesion', label: 'Adhésion' }, { key: 'score', label: 'Score' }, { key: 'spotify', label: 'Auditeurs Spotify' },
];

export default function SelectionDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState('all');
  const [sort, setSort] = useState<{ key: SortKey; direction: number }>({ key: 'votes', direction: -1 });
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { navigate('/selection', { replace: true }); return; }
    inFlight.current = true; setLoading(true); setError('');
    try {
      const result = await callSelection({ action: 'admin_dashboard', t: token });
      if (!mounted.current) return;
      if (result.status === 401 || result.status === 403) { navigate('/selection', { replace: true }); return; }
      if (!result.ok) {
        setError(result.data?.error === 'dashboard_not_configured' ? 'L’accès aux résultats n’est pas encore configuré.'
          : result.data?.error === 'dashboard_invalid_data' ? 'Les quatre onglets de résultats n’ont pas le format attendu.'
          : 'Les résultats sont indisponibles pour le moment. Réessayez.');
        return;
      }
      setData(result.data);
    } finally {
      inFlight.current = false;
      if (mounted.current) setLoading(false);
    }
  }, [navigate]);
  useEffect(() => {
    mounted.current = true; void refresh();
    return () => { mounted.current = false; };
  }, [refresh]);
  const report = useMemo(() => data ? buildDashboard(data, selection) : null, [data, selection]);
  const artists = useMemo(() => [...(report?.artists || [])].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key];
    return sort.direction * (typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'fr', { numeric: true }));
  }), [report, sort]);
  const toggleSort = (key: SortKey) => setSort((old) => ({ key, direction: old.key === key ? -old.direction : key === 'artiste' || key === 'famille' || key === 'selection' ? 1 : -1 }));
  const theme = 'selection-dashboard min-h-screen bg-background text-foreground font-ui';
  const head = <Helmet><title>Dashboard admin · Streambox Records</title><meta name="robots" content="noindex, nofollow" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" /></Helmet>;

  return <main id="main-content" className={theme}>
    {head}
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary">Streambox Records · Admin</p><h1 className="text-3xl font-semibold">Dashboard</h1></div>
        <Button asChild variant="outline"><Link to="/selection/admin"><ArrowLeft />Admin</Link></Button>
      </header>
      <div className="flex flex-wrap items-end justify-between gap-4 py-6">
        <div className="w-full sm:w-48"><label id="dashboard-selection-label" className="mb-2 block text-sm font-medium">Sélection</label>
          <Select value={selection} onValueChange={setSelection} disabled={!report}>
            <SelectTrigger aria-labelledby="dashboard-selection-label"><SelectValue /></SelectTrigger>
            <SelectContent className="selection-dashboard"><SelectItem value="all">Toutes</SelectItem>{report?.selections.map((s) => <SelectItem value={s} key={s}>{selectionLabel(s)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-3"><p className="text-xs text-muted-foreground" aria-live="polite">{data ? `Actualisé le ${date(data.fetchedAt)}` : ''}</p><Button onClick={() => void refresh()} disabled={loading}><RefreshCw className={loading ? 'animate-spin' : ''} />{loading ? 'Chargement…' : 'Actualiser'}</Button></div>
      </div>
      {error && <div role="alert" className="mb-6 border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}{data && ' Les derniers résultats chargés restent affichés.'}</div>}
      {!report && loading && <p role="status" className="py-20 text-center text-muted-foreground">Chargement des résultats…</p>}
      {report && <>
        <section aria-label="Chiffres clés" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Artistes montrés', value: number.format(report.metrics.artists), icon: Music2 },
            { label: 'Votes', value: number.format(report.metrics.votes), icon: Users },
            { label: 'Swipes', value: number.format(report.metrics.swipes), icon: MousePointer2 },
            { label: 'Adhésion moyenne', value: pct(report.metrics.adhesion), icon: TrendingUp },
          ].map(({ label, value, icon: Icon }) => <article key={label} className="rounded-lg border border-border bg-card p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-sm text-muted-foreground">{label}</p><Icon className="h-4 w-4 shrink-0 text-primary" /></div><p className="mt-4 break-words text-2xl font-semibold sm:text-3xl">{value}</p></article>)}
        </section>
        <section className="border-b border-border py-8" aria-labelledby="winners-heading">
          <h2 id="winners-heading" className="mb-4 text-xl font-semibold">Gagnants par sélection</h2>
          {report.winners.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[...report.winners].reverse().map(({ selection: week, winner }) => <article key={week} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"><Trophy className="mt-1 h-5 w-5 shrink-0 text-primary" /><div className="min-w-0"><p className="text-xs font-medium text-muted-foreground">{selectionLabel(week)}</p><h3 className="mt-1 break-words font-semibold">{winner?.artiste || 'Aucun vote'}</h3><p className="mt-1 text-sm text-primary">{winner ? `${winner.votes} vote${winner.votes > 1 ? 's' : ''}` : '—'}</p></div></article>)}</div> : <p className="text-sm text-muted-foreground">Aucune sélection disponible.</p>}
        </section>
        <section className="border-b border-border py-8" aria-labelledby="genres-heading">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2"><h2 id="genres-heading" className="text-xl font-semibold">Adhésion par famille de genre</h2><p className="text-xs text-muted-foreground">Tri par taux d’adhésion</p></div>
          {report.genres.length ? <div className="dashboard-genre-chart" role="img" aria-label={report.genres.map((g) => `${g.famille} : ${g.droite} droite, ${g.gauche} gauche, ${pct(g.adhesion)}`).join(' ; ')}><ResponsiveContainer width="100%" height="100%"><BarChart data={report.genres} margin={{ top: 8, right: 8, bottom: 24, left: 0 }}><CartesianGrid vertical={false} stroke="var(--dashboard-grid)" /><XAxis dataKey="famille" tick={{ fill: 'var(--dashboard-axis)', fontSize: 11 }} interval={0} height={58} angle={-20} textAnchor="end" /><YAxis allowDecimals={false} width={35} tick={{ fill: 'var(--dashboard-axis)', fontSize: 11 }} /><Tooltip contentStyle={{ background: 'var(--dashboard-surface)', borderColor: 'var(--dashboard-grid)', color: 'var(--dashboard-ink)', borderRadius: 8 }} /><Legend /><Bar dataKey="droite" name="Swipes droite" stackId="swipes" fill="var(--dashboard-positive)" isAnimationActive={false} maxBarSize={64} /><Bar dataKey="gauche" name="Swipes gauche" stackId="swipes" fill="var(--dashboard-left)" isAnimationActive={false} maxBarSize={64} /></BarChart></ResponsiveContainer></div> : <p className="text-sm text-muted-foreground">Aucun swipe disponible.</p>}
        </section>
        <section className="border-b border-border py-8" aria-labelledby="artists-heading">
          <h2 id="artists-heading" className="mb-5 text-xl font-semibold">Classement des artistes</h2>
          <div className="overflow-x-auto" tabIndex={0} aria-label="Classement des artistes"><table className="dashboard-table w-full min-w-[1000px] text-sm"><thead><tr>{columns.map(({ key, label }) => <th key={key} scope="col" aria-sort={sort.key === key ? sort.direction === 1 ? 'ascending' : 'descending' : 'none'}><Button variant="ghost" size="sm" className="h-auto justify-start px-0 py-2 text-xs" onClick={() => toggleSort(key)}>{label}{sort.key !== key ? <ArrowUpDown /> : sort.direction === 1 ? <ArrowUp /> : <ArrowDown />}</Button></th>)}</tr></thead><tbody>{artists.map((a, i) => <tr key={`${a.selection}-${a.id}-${i}`}><td><span className="font-medium">{a.artiste}</span>{isGroupMatch(a.droite) && <span className="mt-1 block w-fit rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">Match du groupe</span>}</td><td>{selectionLabel(a.selection)}</td><td>{a.famille}</td><td className="font-semibold">{number.format(a.votes)}</td><td>{number.format(a.droite)}</td><td>{number.format(a.gauche)}</td><td>{pct(a.adhesion)}</td><td>{number.format(a.score)}</td><td>{number.format(a.spotify)}</td></tr>)}</tbody></table></div>
          {!artists.length && <p className="py-6 text-sm text-muted-foreground">Aucun artiste dans cette sélection.</p>}
        </section>
        <section className="border-b border-border py-8" aria-labelledby="investors-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><h2 id="investors-heading" className="text-xl font-semibold">Participation des investisseurs</h2><p className="text-xs text-muted-foreground">Toutes sélections · activité à plus de 14 jours en rouge</p></div>
          <div className="overflow-x-auto" tabIndex={0} aria-label="Participation des investisseurs"><table className="dashboard-table w-full min-w-[620px] text-sm"><thead><tr>{['Investisseur', 'Votes', 'Swipes', 'Taux droite', 'Dernière activité'].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{report.investors.map((inv, i) => <tr key={`${inv.investisseur}-${i}`} className={isInactive(inv.derniere) ? 'text-destructive' : ''}><td className="font-medium">{inv.investisseur}</td><td>{number.format(inv.votes)}</td><td>{number.format(inv.swipes)}</td><td>{pct(inv.taux)}</td><td>{date(inv.derniere)}{isInactive(inv.derniere) && <span className="ml-2 text-xs">Inactif</span>}</td></tr>)}</tbody></table></div>
          {!report.investors.length && <p className="py-6 text-sm text-muted-foreground">Aucune participation disponible.</p>}
        </section>
        <section className="py-8" aria-labelledby="evolution-heading"><h2 id="evolution-heading" className="mb-6 text-xl font-semibold">Évolution par sélection</h2>
          {report.evolution.length ? <div className="h-72 w-full" role="img" aria-label={report.evolution.map((w) => `${w.selection} : ${w.votes} votes, ${w.swipes} swipes`).join(' ; ')}><ResponsiveContainer width="100%" height="100%"><LineChart data={report.evolution} margin={{ top: 12, right: 16, bottom: 12, left: 0 }}><CartesianGrid vertical={false} stroke="var(--dashboard-grid)" /><XAxis dataKey="selection" tick={{ fill: 'var(--dashboard-axis)', fontSize: 12 }} /><YAxis allowDecimals={false} width={35} tick={{ fill: 'var(--dashboard-axis)', fontSize: 11 }} /><Tooltip contentStyle={{ background: 'var(--dashboard-surface)', borderColor: 'var(--dashboard-grid)', color: 'var(--dashboard-ink)', borderRadius: 8 }} /><Legend /><Line type="monotone" dataKey="votes" name="Votes" stroke="var(--dashboard-votes)" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} /><Line type="monotone" dataKey="swipes" name="Swipes" stroke="var(--dashboard-positive)" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} /></LineChart></ResponsiveContainer></div> : <p className="text-sm text-muted-foreground">Aucune évolution disponible.</p>}
        </section>
      </>}
    </div>
  </main>;
}