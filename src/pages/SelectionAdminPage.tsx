import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { callSelection, TOKEN_KEY } from './SelectionPage';
import { useRemaining, fmtRemaining } from '@/lib/countdown';

type Investor = { id: string; nom: string; last_seen: string | null; visits: number; pin_locked_until: string | null; phone: string | null };
type Vote = { semaine: string; artist_id: string; artiste: string | null; investisseur: string; investor_id: string | null; voted_at: string };
type Data = {
  investors: Investor[]; votes: Vote[]; current: string; derniere_maj: string | null;
  closesAt: string | null; selection: { id: string; artiste: string }[];
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('fr-BE', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const toWa = (p: string) => {
  let n = p.replace(/[^\d+]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  else if (n.startsWith('0')) n = '+32' + n.slice(1);
  return n.replace('+', '');
};
const csvCell = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`;

const SelectionAdminPage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem(TOKEN_KEY) || '';
  const [data, setData] = useState<Data | null>(null);
  const [newPins, setNewPins] = useState<Record<string, string>>({});
  const [phones, setPhones] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const remaining = useRemaining(data?.closesAt);

  useEffect(() => {
    if (!token) { navigate('/selection', { replace: true }); return; }
    callSelection({ action: 'admin', t: token }).then((r) => {
      if (!r.ok) { navigate('/selection', { replace: true }); return; }
      setData(r.data);
      setPhones(Object.fromEntries((r.data.investors as Investor[]).map((i) => [i.id, i.phone || ''])));
    });
  }, [token, navigate]);

  const week = data?.current || data?.votes[0]?.semaine || '';

  const tally = useMemo(() => {
    const m = new Map<string, { artiste: string; n: number }>();
    for (const s of data?.selection || []) m.set(s.id, { artiste: s.artiste || s.id, n: 0 });
    for (const v of data?.votes || []) {
      if (v.semaine !== week) continue;
      const a = m.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 };
      a.n++; m.set(v.artist_id, a);
    }
    return [...m.values()].sort((a, b) => b.n - a.n);
  }, [data, week]);
  const max = Math.max(1, ...tally.map((t) => t.n));
  const leader = tally[0]?.n ? tally.filter((t) => t.n === tally[0].n) : [];

  const votesOf = (inv: Investor) =>
    (data?.votes || []).filter((v) => v.semaine === week && (v.investor_id === inv.id || v.investisseur.toLowerCase() === inv.nom.toLowerCase()));
  const investors = useMemo(() => {
    if (!data) return [];
    return [...data.investors].sort((a, b) => Number(votesOf(a).length > 0) - Number(votesOf(b).length > 0) || a.nom.localeCompare(b.nom));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, week]);
  const voters = investors.filter((i) => votesOf(i).length > 0).length;

  const history = useMemo(() => {
    const map = new Map<string, Map<string, { artiste: string; n: number }>>();
    for (const v of data?.votes || []) {
      if (v.semaine === week) continue;
      const w = map.get(v.semaine) || new Map();
      const a = w.get(v.artist_id) || { artiste: v.artiste || v.artist_id, n: 0 };
      a.n++; w.set(v.artist_id, a); map.set(v.semaine, w);
    }
    return [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0], undefined, { numeric: true }))
      .map(([semaine, arts]) => ({ semaine, best: [...arts.values()].sort((a, b) => b.n - a.n)[0] }));
  }, [data, week]);

  const refresh = async () => {
    setRefreshing(true); setRefreshMsg(null);
    const r = await callSelection({ action: 'admin_refresh', t: token });
    setRefreshing(false);
    if (r.ok && r.data?.ok) {
      setData((d) => (d ? { ...d, derniere_maj: r.data.derniere_maj } : d));
      setRefreshMsg({ ok: true, text: `Sélection mise à jour (${r.data.count} lignes). Rechargez pour voir les changements.` });
    } else setRefreshMsg({ ok: false, text: 'Échec : l’ancienne sélection est conservée.' });
  };

  const reset = async (inv: Investor) => {
    if (!confirm(`Réinitialiser le code de ${inv.nom} ? Ses appareils seront déconnectés.`)) return;
    setBusy(inv.id);
    const r = await callSelection({ action: 'admin_reset', t: token, investorId: inv.id });
    setBusy(null);
    if (!r.ok || !r.data?.pin) { alert('Échec de la réinitialisation.'); return; }
    setNewPins((p) => ({ ...p, [inv.id]: r.data.pin }));
  };

  const remind = (inv: Investor) => {
    const phone = (phones[inv.id] || '').trim();
    if (!phone) { alert('Ajoutez d’abord un numéro de téléphone.'); return; }
    if (phone !== (inv.phone || '')) callSelection({ action: 'admin_phone', t: token, investorId: inv.id, phone });
    const left = remaining && remaining > 0 ? ` Il reste ${fmtRemaining(remaining)} pour voter.` : '';
    const msg = `Bonjour ${inv.nom}, la sélection SBR de la semaine ${week} attend ton vote !${left} ${window.location.origin}/selection`;
    window.open(`https://wa.me/${toWa(phone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  const exportCsv = () => {
    const lines = [['semaine', 'artist_id', 'artiste', 'investisseur', 'date'].join(',')];
    for (const v of data?.votes || []) lines.push([v.semaine, v.artist_id, v.artiste || '', v.investisseur, v.voted_at].map(csvCell).join(','));
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `votes-sbr-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); URL.revokeObjectURL(url);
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

  const card = 'rounded-[10px] border border-border bg-card p-4 md:p-5 font-ui text-sm';
  const label = 'text-xs uppercase tracking-[0.2em] text-muted-foreground';

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      {head}
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-8 md:py-14">
        <header className="flex items-center justify-between gap-4">
          <p className={label}>SBR · Admin</p>
          <Link to="/selection" className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">← Sélection</Link>
        </header>

        {/* Overview */}
        <section className="space-y-4">
          <h1 className="font-editorial text-3xl md:text-4xl">Semaine {week || '—'}</h1>
          <div className="grid grid-cols-2 gap-3">
            <div className={card}>
              <p className={label}>Clôture</p>
              <p className="mt-2 text-lg font-semibold">
                {remaining === null ? '—' : remaining <= 0 ? <span className="text-destructive">Votes clos</span> : fmtRemaining(remaining)}
              </p>
            </div>
            <div className={card}>
              <p className={label}>Votants</p>
              <p className="mt-2 text-lg font-semibold"><span className="text-primary">{voters}</span>/{investors.length}</p>
            </div>
          </div>
          <div className={card}>
            <p className={label}>Gagnant provisoire</p>
            <p className="mt-2 text-lg font-semibold text-primary">
              {leader.length ? `${leader.map((l) => l.artiste).join(' / ')} (${leader[0].n} vote${leader[0].n > 1 ? 's' : ''})` : 'Aucun vote'}
            </p>
            <ul className="mt-4 space-y-3">
              {tally.map((t) => (
                <li key={t.artiste}>
                  <div className="mb-1 flex justify-between gap-3"><span>{t.artiste}</span><span className="text-muted-foreground">{t.n}</span></div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(t.n / max) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Actions */}
        <section className={`${card} space-y-3`}>
          <p className="text-muted-foreground">Dernière mise à jour de la sélection : <span className="text-foreground">{fmt(data.derniere_maj)}</span></p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="h-12 rounded-[10px]" disabled={refreshing} onClick={refresh}>
              {refreshing ? 'Mise à jour…' : 'Mettre à jour la sélection maintenant'}
            </Button>
            <Button variant="outline" className="h-12 rounded-[10px]" onClick={exportCsv}>Exporter les votes (CSV)</Button>
          </div>
          {refreshMsg && <p className={refreshMsg.ok ? 'text-primary' : 'text-destructive'}>{refreshMsg.text}</p>}
        </section>

        {/* Investors */}
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl md:text-3xl">Investisseurs</h2>
          {investors.map((inv) => {
            const wv = votesOf(inv);
            const has = wv.length > 0;
            const locked = inv.pin_locked_until && new Date(inv.pin_locked_until) > new Date();
            return (
              <article key={inv.id} className={`rounded-[10px] border p-4 md:p-5 font-ui text-sm ${has ? 'border-border bg-card' : 'border-destructive/50 bg-destructive/5'}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-base font-semibold">{inv.nom}</p>
                  <span className={`shrink-0 rounded-[10px] px-2 py-0.5 text-xs ${has ? 'bg-primary/15 text-primary' : 'bg-destructive/15 text-destructive'}`}>
                    {has ? 'A voté' : 'Pas encore voté'}
                  </span>
                </div>
                <p className="mt-1 text-muted-foreground">
                  Pour : <span className="text-foreground">{has ? wv.map((v) => v.artiste || v.artist_id).join(', ') : '—'}</span>
                </p>
                <p className="text-muted-foreground">
                  Dernière visite : {inv.last_seen ? fmt(inv.last_seen) : <span className="text-destructive">jamais</span>}
                  {locked && <span className="text-destructive"> · bloqué</span>}
                </p>
                {newPins[inv.id] && (
                  <p className="mt-3 rounded-[10px] border border-primary/40 bg-primary/10 px-3 py-2">
                    Nouveau code : <span className="font-mono text-lg font-semibold tracking-[0.3em] text-primary">{newPins[inv.id]}</span>
                    <span className="ml-2 text-xs text-muted-foreground">(affiché une seule fois)</span>
                  </p>
                )}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Input type="tel" inputMode="tel" placeholder="Téléphone (0475…)" aria-label={`Téléphone de ${inv.nom}`}
                    className="h-11 rounded-[10px] sm:max-w-[180px]" value={phones[inv.id] || ''}
                    onChange={(e) => setPhones((p) => ({ ...p, [inv.id]: e.target.value }))} />
                  {!has && (
                    <Button className="h-11 rounded-[10px]" onClick={() => remind(inv)}>Relancer sur WhatsApp</Button>
                  )}
                  <Button variant="outline" className="h-11 rounded-[10px]" disabled={busy === inv.id} onClick={() => reset(inv)}>
                    {busy === inv.id ? '…' : 'Réinitialiser le code'}
                  </Button>
                </div>
              </article>
            );
          })}
        </section>

        {/* History */}
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl md:text-3xl">Historique</h2>
          {history.length === 0 && <p className="font-ui text-sm text-muted-foreground">Aucune semaine passée.</p>}
          {history.length > 0 && <ul className={`${card} divide-y divide-border p-0 md:p-0`}>
            {history.map((h) => (
              <li key={h.semaine} className="flex justify-between gap-3 px-4 py-3">
                <span className="text-muted-foreground">Semaine {h.semaine}</span>
                <span><span className="font-semibold text-primary">{h.best.artiste}</span> · {h.best.n} vote{h.best.n > 1 ? 's' : ''}</span>
              </li>
            ))}
          </ul>}
        </section>
      </div>
    </main>
  );
};

export default SelectionAdminPage;
