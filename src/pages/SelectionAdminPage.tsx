import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { callSelection, TOKEN_KEY } from './SelectionPage';

type Investor = { id: string; nom: string; last_seen: string | null; visits: number; pin_locked_until: string | null };
type Vote = { semaine: string; artist_id: string; artiste: string | null; investisseur: string; investor_id: string | null; voted_at: string };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('fr-BE', { dateStyle: 'short', timeStyle: 'short' }) : '—');

const SelectionAdminPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const [data, setData] = useState<{ investors: Investor[]; votes: Vote[]; current: string; derniere_maj: string | null } | null>(null);
  const [newPins, setNewPins] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refresh = async () => {
    setRefreshing(true); setRefreshMsg(null);
    const r = await callSelection({ action: 'admin_refresh', t: token });
    setRefreshing(false);
    if (r.ok && r.data?.ok) {
      setData((d) => (d ? { ...d, derniere_maj: r.data.derniere_maj } : d));
      setRefreshMsg({ ok: true, text: `Sélection mise à jour (${r.data.count} lignes).` });
    } else setRefreshMsg({ ok: false, text: 'Échec : l’ancienne sélection est conservée.' });
  };

  useEffect(() => {
    if (!token) { navigate('/selection', { replace: true }); return; }
    callSelection({ action: 'admin', t: token }).then((r) => {
      if (!r.ok) { navigate('/selection', { replace: true }); return; }
      setData(r.data);
    });
  }, [token, navigate]);

  const latestWeek = useMemo(() => data?.current || data?.votes[0]?.semaine || '', [data]);

  const weeks = useMemo(() => {
    const map = new Map<string, Map<string, { artiste: string; voters: string[] }>>();
    for (const v of data?.votes || []) {
      const w = map.get(v.semaine) || new Map();
      const a = w.get(v.artist_id) || { artiste: v.artiste || v.artist_id, voters: [] };
      a.voters.push(v.investisseur);
      w.set(v.artist_id, a);
      map.set(v.semaine, w);
    }
    return [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0], undefined, { numeric: true }))
      .map(([semaine, arts]) => ({ semaine, artists: [...arts.values()].sort((a, b) => b.voters.length - a.voters.length) }));
  }, [data]);

  const weekVotes = (inv: Investor) =>
    (data?.votes || []).filter((v) => v.semaine === latestWeek && (v.investor_id === inv.id || v.investisseur.toLowerCase() === inv.nom.toLowerCase()));

  const reset = async (inv: Investor) => {
    if (!confirm(`Réinitialiser le code de ${inv.nom} ? Ses appareils seront déconnectés.`)) return;
    setBusy(inv.id);
    const r = await callSelection({ action: 'admin_reset', t: token, investorId: inv.id });
    setBusy(null);
    if (!r.ok || !r.data?.pin) { alert('Échec de la réinitialisation.'); return; }
    setNewPins((p) => ({ ...p, [inv.id]: r.data.pin }));
  };

  const head = (
    <Helmet>
      <title>Streambox Records</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );

  if (!data) {
    return (
      <main id="main-content" className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
        {head}<p className="font-ui text-muted-foreground">Chargement…</p>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      {head}
      <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 md:py-16">
        <header>
          <div className="flex items-center justify-between gap-4">
            <p className="font-ui text-xs uppercase tracking-[0.3em] text-muted-foreground">SBR · Admin</p>
            <Link to="/selection" className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">← Sélection</Link>
          </div>
          <h1 className="mt-3 font-editorial text-3xl md:text-4xl">Investisseurs</h1>
          {latestWeek && <p className="mt-2 font-ui text-sm text-muted-foreground">Votes de la semaine {latestWeek}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[10px] border border-border bg-card p-4 font-ui text-sm">
            <span className="text-muted-foreground">Dernière mise à jour de la sélection : <span className="text-foreground">{fmt(data.derniere_maj)}</span></span>
            <Button size="sm" className="rounded-[10px]" disabled={refreshing} onClick={refresh}>
              {refreshing ? 'Mise à jour…' : 'Mettre à jour la sélection maintenant'}
            </Button>
            {refreshMsg && <span className={refreshMsg.ok ? 'text-primary' : 'text-destructive'}>{refreshMsg.text}</span>}
          </div>
        </header>

        <section className="space-y-3">
          {data.investors.map((inv) => {
            const never = !inv.last_seen;
            const wv = weekVotes(inv);
            const locked = inv.pin_locked_until && new Date(inv.pin_locked_until) > new Date();
            return (
              <article key={inv.id}
                className={`rounded-[10px] border p-4 md:p-5 font-ui text-sm ${never ? 'border-destructive/60 bg-destructive/10' : 'border-border bg-card'}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={`text-base font-semibold ${never ? 'text-destructive' : ''}`}>{inv.nom}</p>
                    <p className="text-muted-foreground">
                      {never ? <span className="text-destructive">Jamais connecté</span> : <>Dernière visite : {fmt(inv.last_seen)}</>}
                      {' · '}{inv.visits} visite{inv.visits > 1 ? 's' : ''}
                      {locked && <span className="text-destructive"> · bloqué</span>}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="rounded-[10px]" disabled={busy === inv.id} onClick={() => reset(inv)}>
                    {busy === inv.id ? '…' : 'Réinitialiser le code'}
                  </Button>
                </div>
                {newPins[inv.id] && (
                  <p className="mt-3 rounded-[10px] border border-primary/40 bg-primary/10 px-3 py-2">
                    Nouveau code : <span className="font-mono text-lg font-semibold tracking-[0.3em] text-primary">{newPins[inv.id]}</span>
                    <span className="ml-2 text-xs text-muted-foreground">(affiché une seule fois)</span>
                  </p>
                )}
                <p className="mt-3 text-muted-foreground">
                  Votes ({wv.length}) : <span className="text-foreground">{wv.length ? wv.map((v) => v.artiste || v.artist_id).join(', ') : '—'}</span>
                </p>
              </article>
            );
          })}
        </section>

        <section className="space-y-6">
          <h2 className="font-editorial text-2xl md:text-3xl">Résultats par semaine</h2>
          {weeks.length === 0 && <p className="font-ui text-sm text-muted-foreground">Aucun vote.</p>}
          {weeks.map((w) => (
            <div key={w.semaine} className="rounded-[10px] border border-border bg-card p-4 md:p-5 font-ui text-sm">
              <h3 className="mb-3 text-base font-semibold">Semaine {w.semaine}</h3>
              <ul className="divide-y divide-border">
                {w.artists.map((a, i) => (
                  <li key={a.artiste + i} className="py-2">
                    <div className="flex justify-between gap-3">
                      <span className={i === 0 ? 'font-semibold text-primary' : ''}>{a.artiste}</span>
                      <span>{a.voters.length} vote{a.voters.length > 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-muted-foreground">{a.voters.join(', ')}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
};

export default SelectionAdminPage;
