import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Investor = { id: string; nom: string; email: string | null; cle: string; phone: string | null; has_pin?: boolean; last_seen: string | null; visits: number };
type Vote = { semaine: string; artist_id: string; artiste: string | null; investisseur: string; investor_id: string | null; voted_at: string };

const STORE = 'sbr_admin_code';
const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('fr-BE', { dateStyle: 'short', timeStyle: 'short' }) : '—');

const SelectionAdminPage = () => {
  const [code, setCode] = useState(() => sessionStorage.getItem(STORE) || '');
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ investors: Investor[]; votes: Vote[]; current: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    setLoading(true);
    supabase.functions.invoke('selection', { body: { action: 'admin', adminCode: code } }).then(({ data: d, error: e }) => {
      setLoading(false);
      if (e || !d || d.error) { sessionStorage.removeItem(STORE); setCode(''); setError(true); return; }
      sessionStorage.setItem(STORE, code);
      setData(d);
    });
  }, [code]);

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

  const [phones, setPhones] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const link = (inv: Investor) => `https://streambox-records.com/selection?k=${inv.cle}`;
  const patch = (id: string, p: Partial<Investor>) =>
    setData((d) => d && { ...d, investors: d.investors.map((i) => (i.id === id ? { ...i, ...p } : i)) });

  const rotate = async (inv: Investor) => {
    if (!confirm(`Générer un nouveau lien pour ${inv.nom} ? L'ancien lien ne fonctionnera plus.`)) return;
    setBusy(inv.id);
    const { data: d, error: e } = await supabase.functions.invoke('selection', { body: { action: 'admin_rotate', adminCode: code, investorId: inv.id } });
    setBusy(null);
    if (e || !d?.cle) { alert('Échec de la génération.'); return; }
    patch(inv.id, { cle: d.cle });
  };

  const phoneOf = (inv: Investor) => phones[inv.id] ?? inv.phone ?? '';
  const waNumber = (p: string) => p.replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^00/, '').replace(/^0(?=4)/, '32');

  const sendWa = async (inv: Investor) => {
    const p = phoneOf(inv);
    const num = waNumber(p);
    if (num.length < 8) { alert('Numéro de téléphone invalide.'); return; }
    const text = `Bonjour ${inv.nom}, voici ton lien personnel pour la sélection SBR de la semaine : ${link(inv)}`;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    if (p !== (inv.phone ?? '')) {
      const { data: d } = await supabase.functions.invoke('selection', { body: { action: 'admin_phone', adminCode: code, investorId: inv.id, phone: p } });
      if (d && !d.error) patch(inv.id, { phone: d.phone || null });
    }
  };

  const copy = async (inv: Investor) => {
    await navigator.clipboard.writeText(link(inv));
    setCopied(inv.id);
    setTimeout(() => setCopied(null), 1500);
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
        {head}
        {loading ? <p className="font-ui text-muted-foreground">Chargement…</p> : (
          <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) { setError(false); setCode(input.trim()); } }}
            className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
            <h1 className="font-editorial text-2xl">Administration</h1>
            <Input className="h-12 text-base" type="password" placeholder="Code admin" value={input} maxLength={200}
              onChange={(e) => setInput(e.target.value)} autoComplete="off" autoFocus aria-invalid={error} />
            {error && <p role="alert" className="font-ui text-sm text-destructive">Code invalide.</p>}
            <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base">Entrer</Button>
          </form>
        )}
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      {head}
      <div className="mx-auto max-w-5xl space-y-14 px-4 py-10 md:py-16">
        <header>
          <p className="font-ui text-xs uppercase tracking-[0.3em] text-muted-foreground">SBR · Admin</p>
          <h1 className="mt-3 font-editorial text-3xl md:text-4xl">Investisseurs</h1>
          {latestWeek && <p className="mt-2 font-ui text-sm text-muted-foreground">Votes de la semaine {latestWeek}</p>}
        </header>

        <section className="space-y-3">
          {data.investors.length === 0 && <p className="font-ui text-sm text-muted-foreground">Aucun investisseur.</p>}
          {data.investors.map((inv) => {
            const never = !inv.last_seen;
            const wv = weekVotes(inv);
            return (
              <article key={inv.id}
                className={`rounded-[10px] border p-4 md:p-5 font-ui text-sm ${never ? 'border-destructive/60 bg-destructive/10' : 'border-border bg-card'}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={`text-base font-semibold ${never ? 'text-destructive' : ''}`}>{inv.nom}</p>
                    <p className="text-muted-foreground">{inv.email || '—'}</p>
                  </div>
                  <div className="text-right text-muted-foreground">
                    <p>{never ? <span className="text-destructive">Jamais ouvert</span> : <>Dernière visite : {fmt(inv.last_seen)}</>}</p>
                    <p>{inv.visits} visite{inv.visits > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <code className="min-w-0 flex-1 break-all rounded-[10px] bg-muted px-3 py-2 text-xs">
                    https://streambox-records.com/selection?k={inv.cle}
                  </code>
                  <Button size="sm" variant="outline" className="rounded-[10px]" onClick={() => copy(inv)}>
                    {copied === inv.id ? 'Copié ✓' : 'Copier le lien'}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-[10px]" disabled={busy === inv.id} onClick={() => rotate(inv)}>
                    {busy === inv.id ? '…' : 'Nouveau lien'}
                  </Button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Input type="tel" inputMode="tel" placeholder="Téléphone (ex. 0475 20 22 05)" className="h-9 min-w-0 flex-1 rounded-[10px] text-sm"
                    value={phoneOf(inv)} maxLength={25} aria-label={`Téléphone de ${inv.nom}`}
                    onChange={(e) => setPhones((p) => ({ ...p, [inv.id]: e.target.value }))} />
                  <Button size="sm" className="rounded-[10px]" onClick={() => sendWa(inv)} disabled={!phoneOf(inv).trim()}>
                    Envoyer sur WhatsApp
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">PIN : {inv.has_pin ? 'créé' : 'pas encore créé'}</p>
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
