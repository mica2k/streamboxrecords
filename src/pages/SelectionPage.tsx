import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const NAME_KEY = 'sbr_investor_name';
const CODE_KEY = 'sbr_selection_code';
const KEY_KEY = 'sbr_selection_key';
const TOKEN_KEY = 'sbr_selection_token';

type Row = Record<string, string>;

const Player = ({ url }: { url: string }) => {
  if (!url || !/^https:\/\//.test(url)) return null;
  const allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  if (/youtube\.com|youtu\.be/.test(url)) {
    return (
      <div className="relative w-full overflow-hidden rounded-[10px]" style={{ aspectRatio: '16 / 9' }}>
        <iframe src={url} title="Lecteur" className="absolute inset-0 h-full w-full" loading="lazy" allow={allow} allowFullScreen />
      </div>
    );
  }
  return <iframe src={url} title="Lecteur" height={152} className="block w-full rounded-[10px] border-0" loading="lazy" allow={allow} />;
};

async function call(payload: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('selection', { body: payload });
  if (error) {
    let status = 500;
    try { status = (error as any).context?.status ?? 500; } catch { /* noop */ }
    return { ok: false as const, status, data: null };
  }
  return { ok: true as const, status: 200, data };
}

const SelectionPage = () => {
  const [params, setParams] = useSearchParams();
  const [key, setKey] = useState(() => {
    const fromUrl = params.get('k')?.trim() || '';
    // Legacy: a raw key stored by older versions is exchanged once for a token
    return fromUrl || (localStorage.getItem(TOKEN_KEY) ? '' : localStorage.getItem(KEY_KEY) || '');
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [code, setCode] = useState(() => (key || token ? '' : sessionStorage.getItem(CODE_KEY) || ''));
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) || '');
  const [pick, setPick] = useState<{ id: string; nom: string; has_pin: boolean }[] | null>(null);
  const [picked, setPicked] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinBusy, setPinBusy] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [changing, setChanging] = useState(false);
  const [curPin, setCurPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(!!(key || token || code));
  const [rows, setRows] = useState<Row[] | null>(null);
  const [investor, setInvestor] = useState<string | null>(null);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [winner, setWinner] = useState<{ semaine: string; artiste: string; votes: number } | null>(null);

  // Remove the key from the address bar once stored
  useEffect(() => {
    if (params.get('k')) { params.delete('k'); setParams(params, { replace: true }); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const auth = key ? { k: key } : token ? { t: token } : { code };

  const load = useCallback(async () => {
    if (!key && !token && !code) { setChecking(false); return; }
    setChecking(true);
    const res = await call({ action: 'load', ...auth });
    setChecking(false);
    if (!res.ok && res.status === 401) {
      if (key || token) {
        localStorage.removeItem(KEY_KEY); localStorage.removeItem(TOKEN_KEY);
        setKey(''); setToken('');
      } else { sessionStorage.removeItem(CODE_KEY); setCode(''); setCodeError(true); }
      setAuthorized(false);
      return;
    }
    setAuthorized(true);
    if (res.data?.token) {
      localStorage.setItem(TOKEN_KEY, res.data.token);
      localStorage.removeItem(KEY_KEY);
      setToken(res.data.token); setKey('');
    }
    if (res.ok && res.data?.pick) { setPick(res.data.pick); return; }
    setPick(null);
    if (!res.ok) { setLoadError(true); return; }
    setHasPin(!!res.data.hasPin);
    setInvestor(res.data.investor);
    setRows(res.data.rows);
    setWinner(res.data.winner || null);
    setVoted(Object.fromEntries((res.data.voted as string[]).map((id) => [id, true])));
  }, [key, token, code]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const submitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const c = codeInput.trim();
    if (!c) return;
    setCodeError(false);
    sessionStorage.setItem(CODE_KEY, c);
    setCode(c);
  };

  const pinOk = (p: string) => /^\d{4}$/.test(p);
  const pickedInv = pick?.find((i) => i.id === picked);

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    if (!pickedInv || !pinOk(pin)) { setPinError('Le PIN doit comporter 4 chiffres.'); return; }
    if (!pickedInv.has_pin && pin !== pin2) { setPinError('Les deux PIN ne correspondent pas.'); return; }
    setPinBusy(true);
    const { data, error } = await supabase.functions.invoke('selection', { body: { action: 'pin', code, investorId: picked, pin } });
    setPinBusy(false);
    if (error || !data?.token) {
      const st = (error as any)?.context?.status;
      setPinError(st === 429 ? 'Trop d\'essais. Réessayez dans 15 minutes.' : 'PIN incorrect.');
      return;
    }
    localStorage.setItem(TOKEN_KEY, data.token);
    sessionStorage.removeItem(CODE_KEY);
    setPin(''); setPin2(''); setPick(null); setCode(''); setToken(data.token);
  };

  const submitChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    if (!pinOk(pin) || pin !== pin2) { setPinMsg('Nouveau PIN : 4 chiffres, identiques deux fois.'); return; }
    setPinBusy(true);
    const res = await call({ action: 'change_pin', ...auth, current: curPin, pin });
    setPinBusy(false);
    if (!res.ok) { setPinMsg(res.status === 403 ? 'PIN actuel incorrect.' : 'Échec, réessayez.'); return; }
    setHasPin(true); setChanging(false); setCurPin(''); setPin(''); setPin2(''); setPinMsg('PIN modifié ✓');
  };

  const voter = investor;
  const semaine = rows?.find((r) => r.semaine)?.semaine || '';
  const byRank = (a: Row, b: Row) => Number(a.rang) - Number(b.rang);
  const selection = useMemo(() => (rows || []).filter((r) => (r.type || '').toLowerCase() === 'selection').sort(byRank), [rows]);
  const signed = useMemo(() => (rows || []).filter((r) => (r.type || '').toLowerCase() === 'signe_sbr').sort(byRank), [rows]);

  const vote = async (r: Row) => {
    setVoteError(null);
    setPending(r.id);
    const res = await call({ action: 'vote', ...auth, id: r.id });
    setPending(null);
    if (!res.ok) { setVoteError("Le vote n'a pas pu être enregistré. Réessayez."); return; }
    setVoted((v) => ({ ...v, [r.id]: true }));
  };

  const renderCard = (r: Row, canVote: boolean) => {
    const done = voted[r.id];
    return (
      <article key={`${r.semaine}-${r.id}`} className="rounded-[10px] border border-border bg-card p-5 md:p-6 space-y-4">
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
        {r.lien_ecoute && /^https?:\/\//.test(r.lien_ecoute) && (
          <a href={r.lien_ecoute} target="_blank" rel="noopener noreferrer"
            className="inline-block font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-primary">
            Écouter ailleurs ↗
          </a>
        )}
        {canVote && (
          <Button size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={!!done || pending === r.id}
            variant={done ? 'outline' : 'default'} onClick={() => vote(r)}>
            {done ? 'Vote enregistré ✓' : pending === r.id ? 'Enregistrement…' : 'Je signerais'}
          </Button>
        )}
      </article>
    );
  };

  const shell = (children: React.ReactNode) => (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Streambox Records</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {children}
    </main>
  );

  if (checking && !authorized) {
    return shell(<p className="p-10 text-center font-ui text-muted-foreground">Chargement…</p>);
  }

  if (!authorized) {
    return shell(
      <div className="flex min-h-screen items-center justify-center p-4">
        <form onSubmit={submitCode} className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
          <h1 className="font-editorial text-2xl">Accès réservé</h1>
          <p className="font-ui text-sm text-muted-foreground">Entrez le code d'accès qui vous a été communiqué.</p>
          <Input className="h-12 text-base" type="password" placeholder="Code d'accès" value={codeInput} maxLength={200}
            onChange={(e) => setCodeInput(e.target.value)} autoComplete="off" required autoFocus aria-invalid={codeError} />
          {codeError && <p role="alert" className="font-ui text-sm text-destructive">Code invalide.</p>}
          <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base">Entrer</Button>
        </form>
      </div>
    );
  }

  if (pick && !voter) {
    return shell(
      <div className="flex min-h-screen items-center justify-center p-4">
        <form onSubmit={submitPin} className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
          <h1 className="font-editorial text-2xl">Qui êtes-vous ?</h1>
          <label className="block space-y-2 font-ui text-sm text-muted-foreground">
            <span>Choisissez votre nom</span>
            <select className="h-12 w-full rounded-[10px] border border-input bg-background px-3 text-base text-foreground"
              value={picked} onChange={(e) => { setPicked(e.target.value); setPin(''); setPin2(''); setPinError(null); }} required>
              <option value="">—</option>
              {pick.map((i) => <option key={i.id} value={i.id}>{i.nom}</option>)}
            </select>
          </label>
          {pickedInv && (
            <>
              <p className="font-ui text-sm text-muted-foreground">
                {pickedInv.has_pin ? 'Entrez votre PIN à 4 chiffres.' : 'Première visite : créez un PIN à 4 chiffres. Il protège vos votes.'}
              </p>
              <Input className="h-12 text-base tracking-[0.5em]" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4}
            placeholder="PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\\D/g, ''))} autoComplete="off" required autoFocus />
              {!pickedInv.has_pin && <Input className="h-12 text-base tracking-[0.5em]" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4}
            placeholder="Confirmer le PIN" value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\\D/g, ''))} autoComplete="off" required />}
            </>
          )}
          {pinError && <p role="alert" className="font-ui text-sm text-destructive">{pinError}</p>}
          <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={!pickedInv || pinBusy}>
            {pinBusy ? 'Vérification…' : 'Continuer'}
          </Button>
        </form>
      </div>
    );
  }

  if (!voter && !loadError) {
    return shell(<p className="p-10 text-center font-ui text-muted-foreground">Chargement…</p>);
  }

  return shell(
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-16">
      <p className="font-ui text-xs uppercase tracking-[0.3em] text-muted-foreground">Streambox Records</p>
      {winner && (
        <p className="mb-6 rounded-[10px] border border-primary/40 bg-primary/10 px-4 py-3 font-ui text-sm">
          Gagnant de la semaine {winner.semaine} : <span className="font-semibold text-primary">{winner.artiste}</span> ({winner.votes} vote{winner.votes > 1 ? 's' : ''})
        </p>
      )}
      <h1 className="mt-3 font-editorial text-3xl md:text-5xl leading-tight">SBR · Sélection de la semaine {semaine}</h1>
      <p className="mt-4 font-ui text-sm text-muted-foreground">
        Connecté en tant que <span className="text-foreground">{voter}</span>
        {!investor && (
          <> · <button className="underline underline-offset-4 hover:text-primary"
            onClick={() => { localStorage.removeItem(NAME_KEY); setName(''); }}>changer</button></>
        )}
      </p>
      {loadError && (
        <p className="mt-10 rounded-[10px] border border-destructive/50 p-4 font-ui text-sm">
          Impossible de charger la sélection pour le moment.
        </p>
      )}
      {voteError && <p role="alert" className="mt-6 font-ui text-sm text-destructive">{voteError}</p>}
      {rows && (
        <>
          <section className="mt-10 space-y-6">{selection.map((r) => renderCard(r, true))}</section>
          {signed.length > 0 && (
            <section className="mt-16 space-y-6">
              <h2 className="font-editorial text-2xl md:text-3xl">Signé SBR</h2>
              {signed.map((r) => renderCard(r, false))}
            </section>
          )}
        </>
      )}
      {investor && (
        <div className="mt-20 space-y-4 text-center">
          {pinMsg && !changing && <p className="font-ui text-sm text-primary">{pinMsg}</p>}
          {changing ? (
            <form onSubmit={submitChangePin} className="mx-auto max-w-sm space-y-3 rounded-[10px] border border-border bg-card p-5 text-left">
              <h2 className="font-editorial text-xl">{hasPin ? 'Changer mon PIN' : 'Créer mon PIN'}</h2>
              {hasPin && <Input className="h-12 text-base tracking-[0.5em]" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4}
            placeholder="PIN actuel" value={curPin} onChange={(e) => setCurPin(e.target.value.replace(/\\D/g, ''))} autoComplete="off" required autoFocus />}
              <Input className="h-12 text-base tracking-[0.5em]" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4}
            placeholder="Nouveau PIN" value={pin} onChange={(e) => setPin(e.target.value.replace(/\\D/g, ''))} autoComplete="off" required />
              <Input className="h-12 text-base tracking-[0.5em]" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4}
            placeholder="Confirmer" value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\\D/g, ''))} autoComplete="off" required />
              {pinMsg && <p role="alert" className="font-ui text-sm text-destructive">{pinMsg}</p>}
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => { setChanging(false); setPinMsg(null); }}>Annuler</Button>
                <Button type="submit" className="h-12 flex-1 rounded-[10px]" disabled={pinBusy}>Enregistrer</Button>
              </div>
            </form>
          ) : (
            <Button variant="outline" className="h-12 rounded-[10px]" onClick={() => { setChanging(true); setPinMsg(null); setPin(''); setPin2(''); }}>
              {hasPin ? 'Changer mon PIN' : 'Créer mon PIN'}
            </Button>
          )}
        <p>
          <button
            className="font-ui text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(KEY_KEY);
              setToken(''); setKey(''); setInvestor(null); setAuthorized(false); setRows(null);
            }}
          >Ce n'est pas moi</button>
        </p>
        </div>
      )}
    </div>
  );
};

export default SelectionPage;
