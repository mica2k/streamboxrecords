import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const CSV_URL =
  'https://docs.google.com/spreadsheets/d/1uTCKfoB-AsF4tK4C27fMBwjeSa-EratBvV8v6156RMg/export?format=csv';
const INVESTOR_KEY = 'sbr_investor_name';
const VOTES_KEY = 'sbr_votes';

type Row = {
  semaine: string; rang: string; type: string; id: string; artiste: string; genre: string;
  ville: string; score: string; angle: string; lien_ecoute: string; embed_url: string;
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim()));
}

const voteKey = (r: Row) => `${r.semaine}|${r.id}`;

const Player = ({ url }: { url: string }) => {
  if (!url) return null;
  const isYoutube = /youtube\.com|youtu\.be/.test(url);
  if (isYoutube) {
    return (
      <div className="relative w-full overflow-hidden rounded-[10px]" style={{ aspectRatio: '16 / 9' }}>
        <iframe src={url} title="Lecteur" className="absolute inset-0 h-full w-full" loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
      </div>
    );
  }
  return (
    <iframe src={url} title="Lecteur" height={152} className="block w-full rounded-[10px] border-0" loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
  );
};

const SelectionPage = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [investor, setInvestor] = useState(() => localStorage.getItem(INVESTOR_KEY) || '');
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [voted, setVoted] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}'); } catch { return {}; }
  });
  const [pending, setPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);

  useEffect(() => {
    fetch(CSV_URL)
      .then((r) => { if (!r.ok) throw new Error(); return r.text(); })
      .then((t) => {
        if (t.trim().startsWith('<')) throw new Error();
        const [head, ...data] = parseCsv(t);
        const keys = head.map((h) => h.trim().toLowerCase());
        setRows(data.map((d) => Object.fromEntries(keys.map((k, i) => [k, (d[i] || '').trim()])) as Row));
      })
      .catch(() => setError(true));
  }, []);

  const semaine = rows?.find((r) => r.semaine)?.semaine || '';
  const byRank = (a: Row, b: Row) => Number(a.rang) - Number(b.rang);
  const selection = useMemo(() => (rows || []).filter((r) => r.type.toLowerCase() === 'selection').sort(byRank), [rows]);
  const signed = useMemo(() => (rows || []).filter((r) => r.type.toLowerCase() === 'signe_sbr').sort(byRank), [rows]);

  const saveInvestor = (e: React.FormEvent) => {
    e.preventDefault();
    const name = `${first.trim()} ${last.trim()}`.trim();
    if (first.trim().length < 1 || last.trim().length < 1 || name.length > 120) return;
    localStorage.setItem(INVESTOR_KEY, name);
    setInvestor(name);
  };

  const markVoted = (k: string) => {
    const next = { ...voted, [`${investor.toLowerCase()}|${k}`]: true };
    setVoted(next);
    localStorage.setItem(VOTES_KEY, JSON.stringify(next));
  };

  const vote = async (r: Row) => {
    setVoteError(null);
    const k = voteKey(r);
    setPending(k);
    const { error: insErr } = await supabase.from('votes').insert({
      semaine: r.semaine, artist_id: r.id, artiste: r.artiste, investisseur: investor,
    });
    if (insErr && insErr.code !== '23505') {
      setVoteError("Le vote n'a pas pu être enregistré. Réessayez.");
      setPending(null);
      return;
    }
    if (!insErr) {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'vote-notification',
          idempotencyKey: `vote-${r.semaine}-${r.id}-${investor.toLowerCase()}`,
          templateData: { semaine: r.semaine, id: r.id, investisseur: investor },
        },
      });
    }
    markVoted(k);
    setPending(null);
  };

  const Card = ({ r, canVote }: { r: Row; canVote: boolean }) => {
    const k = voteKey(r);
    const done = voted[`${investor.toLowerCase()}|${k}`];
    return (
      <article className="rounded-[10px] border border-border bg-card p-5 md:p-6 space-y-4">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-editorial text-2xl text-foreground break-words">{r.artiste}</h3>
            <p className="font-ui text-sm text-muted-foreground">{[r.genre, r.ville].filter(Boolean).join(' · ')}</p>
          </div>
          {r.score && (
            <p className="shrink-0 font-editorial text-2xl text-primary">
              {r.score}<span className="text-sm text-muted-foreground">/100</span>
            </p>
          )}
        </header>
        {r.angle && <p className="font-ui text-base leading-relaxed text-foreground/85">{r.angle}</p>}
        <Player url={r.embed_url} />
        {r.lien_ecoute && (
          <a href={r.lien_ecoute} target="_blank" rel="noopener noreferrer"
            className="inline-block font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">
            Écouter ailleurs ↗
          </a>
        )}
        {canVote && (
          <Button size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={!!done || pending === k}
            variant={done ? 'outline' : 'default'} onClick={() => vote(r)}>
            {done ? 'Vote enregistré ✓' : pending === k ? 'Enregistrement…' : 'Je signerais'}
          </Button>
        )}
      </article>
    );
  };

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Sélection SBR</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="mx-auto max-w-2xl px-4 py-10 md:py-16">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-muted-foreground">Streambox Records</p>
        <h1 className="mt-3 font-editorial text-3xl md:text-5xl leading-tight">
          SBR · Sélection de la semaine {semaine}
        </h1>
        {investor && (
          <p className="mt-4 font-ui text-sm text-muted-foreground">
            Connecté en tant que <span className="text-foreground">{investor}</span> ·{' '}
            <button className="underline underline-offset-4 hover:text-primary"
              onClick={() => { localStorage.removeItem(INVESTOR_KEY); setInvestor(''); }}>changer</button>
          </p>
        )}

        {error && (
          <p className="mt-10 rounded-[10px] border border-destructive/50 p-4 font-ui text-sm">
            Impossible de charger la sélection pour le moment.
          </p>
        )}
        {!rows && !error && <p className="mt-10 font-ui text-muted-foreground">Chargement…</p>}
        {voteError && <p role="alert" className="mt-6 font-ui text-sm text-destructive">{voteError}</p>}

        {rows && (
          <>
            <section className="mt-10 space-y-6">
              {selection.map((r) => <div key={voteKey(r)}>{Card({ r, canVote: true })}</div>)}
            </section>
            {signed.length > 0 && (
              <section className="mt-16 space-y-6">
                <h2 className="font-editorial text-2xl md:text-3xl">Signé SBR</h2>
                {signed.map((r) => <div key={voteKey(r)}>{Card({ r, canVote: false })}</div>)}
              </section>
            )}
          </>
        )}
      </div>

      {!investor && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
          role="dialog" aria-modal="true" aria-labelledby="investor-title">
          <form onSubmit={saveInvestor} className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
            <h2 id="investor-title" className="font-editorial text-2xl">Bienvenue</h2>
            <p className="font-ui text-sm text-muted-foreground">Indiquez votre prénom et votre nom pour voter.</p>
            <Input className="h-12 text-base" placeholder="Prénom" value={first} maxLength={60}
              onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" required autoFocus />
            <Input className="h-12 text-base" placeholder="Nom" value={last} maxLength={60}
              onChange={(e) => setLast(e.target.value)} autoComplete="family-name" required />
            <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base">Continuer</Button>
          </form>
        </div>
      )}
    </main>
  );
};

export default SelectionPage;
