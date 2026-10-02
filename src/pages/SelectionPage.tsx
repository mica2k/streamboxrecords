import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRemaining, fmtRemaining } from '@/lib/countdown';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const TOKEN_KEY = 'sbr_session';
const LEGACY = ['sbr_selection_token', 'sbr_selection_key', 'sbr_investor_name'];

type Row = Record<string, string>;

const Player = ({ url }: { url: string }) => {
  if (!url || !/^https:\/\//.test(url)) return null;
  const allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  if (/youtube\.com|youtu\.be/.test(url)) {
    return (
      <div className="relative w-full overflow-hidden rounded-[10px] bg-muted/30" style={{ aspectRatio: '16 / 9' }}>
        <iframe src={url} title="Lecteur" className="absolute inset-0 h-full w-full" loading="lazy" allow={allow} allowFullScreen />
      </div>
    );
  }
  const h = /music\.apple\.com/.test(url) ? 175 : 152;
  return (
    <div className="w-full overflow-hidden rounded-[10px] bg-muted/30" style={{ height: h }}>
      <iframe src={url} title="Lecteur" height={h} className="block h-full w-full border-0" loading="lazy" allow={allow} />
    </div>
  );
};

export async function callSelection(payload: Record<string, unknown>) {
  let data: any, error: any;
  try {
    const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000));
    ({ data, error } = await Promise.race([supabase.functions.invoke('selection', { body: payload }), timeout]));
  } catch (e) {
    console.error('selection call failed', e);
    return { ok: false as const, status: 0, data: { error: (e as Error).message === 'timeout' ? 'timeout' : 'network' } };
  }
  if (error) {
    let status = 500, body: any = null;
    try { status = (error as any).context?.status ?? 500; body = await (error as any).context?.json?.(); } catch { /* noop */ }
    return { ok: false as const, status, data: body };
  }
  return { ok: true as const, status: 200, data };
}

const SelectionPage = () => {
  const [token, setToken] = useState(() => {
    LEGACY.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('sbr_selection_code');
    return localStorage.getItem(TOKEN_KEY) || '';
  });
  const [names, setNames] = useState<{ id: string; nom: string }[]>([]);
  const [namesError, setNamesError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [current, setCurrent] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(!!token);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [investor, setInvestor] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [closesAt, setClosesAt] = useState<string | null>(null);
  const remaining = useRemaining(closesAt);
  const closed = remaining !== null && remaining <= 0;
  const [winner, setWinner] = useState<{ semaine: string; artiste: string; votes: number } | null>(null);
  const [changing, setChanging] = useState(false);
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(''); setInvestor(null); setRows(null); setIsAdmin(false); setVoted({});
  }, []);

  const [resetTicket, setResetTicket] = useState<string | null>(null);
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  // One-time admin login link: /selection?magic=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const magic = params.get('magic');
    if (!magic) return;
    params.delete('magic');
    window.history.replaceState(null, '', window.location.pathname + (params.toString() ? `?${params}` : ''));
    callSelection({ action: 'magic_login', magic }).then((r) => {
      if (!r.ok || !r.data?.token) { setForgotMsg('Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.'); return; }
      localStorage.setItem(TOKEN_KEY, r.data.token);
      setResetTicket(r.data.reset);
      setChanging(true); setPin(''); setPin2('');
      setToken(r.data.token);
    });
  }, []);

  const forgotAdmin = async () => {
    setForgotMsg('Envoi…');
    const r = await callSelection({ action: 'forgot_admin' });
    setForgotMsg(r.ok ? 'Un lien de connexion (valable 15 minutes) a été envoyé à l’adresse de l’admin.' : 'Échec de l’envoi, réessayez.');
  };
  void forgotAdmin;

  const [recovering, setRecovering] = useState(false);
  const [recCode, setRecCode] = useState('');

  const forgot = async () => {
    setLoginError(null);
    if (!picked) { setForgotMsg('Choisissez d’abord votre nom.'); return; }
    setBusy(true); setForgotMsg('Envoi…');
    const r = await callSelection({ action: 'forgot', investorId: picked });
    setBusy(false);
    if (r.ok) {
      setRecovering(true); setRecCode(''); setPin(''); setPin2('');
      setForgotMsg(`Un code à 6 chiffres a été envoyé à ${r.data.hint}. Il est valable 10 minutes.`);
    } else if (r.data?.error === 'no_email') setForgotMsg('Demande à Michael de réinitialiser ton code.');
    else if (r.status === 429) setForgotMsg('Trop de demandes : 3 envois maximum par heure. Réessayez plus tard.');
    else setForgotMsg('Échec de l’envoi, réessayez.');
  };

  const recover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!/^\d{6}$/.test(recCode)) { setLoginError('Entrez le code à 6 chiffres reçu par e-mail.'); return; }
    if (!/^\d{4}$/.test(pin) || pin !== pin2) { setLoginError('Nouveau code : 4 chiffres, identiques deux fois.'); return; }
    setBusy(true);
    const r = await callSelection({ action: 'recover', investorId: picked, code: recCode, pin });
    setBusy(false);
    if (r.ok && r.data?.token) {
      localStorage.setItem(TOKEN_KEY, r.data.token);
      setRecovering(false); setPin(''); setPin2(''); setRecCode(''); setForgotMsg(null);
      setToken(r.data.token);
      return;
    }
    if (r.status === 403) setLoginError(`Code de récupération incorrect. ${r.data?.remaining ?? 0} essai(s) restant(s).`);
    else if (r.status === 410) setLoginError('Code expiré ou déjà utilisé. Demandez-en un nouveau.');
    else setLoginError('Échec, réessayez.');
  };

  useEffect(() => {
    if (token) return;
    setNamesError(false);
    callSelection({ action: 'names' }).then((r) => (r.ok ? setNames(r.data.names || []) : setNamesError(true)));
  }, [token]);

  useEffect(() => {
    if (!token) { setChecking(false); return; }
    setChecking(true);
    setLoadError(false);
    callSelection({ action: 'load', t: token }).then((res) => {
      setChecking(false);
      if (res.status === 401) { logout(); return; }
      setInvestor(res.data?.investor || null);
      setIsAdmin(!!res.data?.isAdmin);
      if (!res.ok) { setLoadError(true); return; }
      setRows(res.data.rows);
      setWinner(res.data.winner || null);
      setClosesAt(res.data.closesAt || null);
      setVoted(Object.fromEntries((res.data.voted as string[]).map((id) => [id, true])));
    });
  }, [token, logout, retry]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!picked || !/^\d{4}$/.test(pin)) { setLoginError('Choisissez votre nom et entrez votre code à 4 chiffres.'); return; }
    setBusy(true);
    const res = await callSelection({ action: 'login', investorId: picked, pin });
    setBusy(false);
    setPin('');
    if (!res.ok || !res.data?.token) {
      if (res.status === 429) setLoginError('Trop d\'essais. Ce nom est bloqué pendant 15 minutes.');
      else {
        const left = res.data?.remaining;
        setLoginError(`Code incorrect.${typeof left === 'number' ? ` ${left} essai${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''}.` : ''}`);
      }
      return;
    }
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);
  };

  const changePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    if (!/^\d{4}$/.test(pin) || pin !== pin2) { setPinMsg({ ok: false, text: 'Nouveau code : 4 chiffres, identiques deux fois.' }); return; }
    setBusy(true);
    const res = await callSelection({ action: 'change_pin', t: token, pin, ...(resetTicket ? { reset: resetTicket } : { current }) });
    setBusy(false);
    if (!res.ok) {
      if (res.status === 410) { setResetTicket(null); setPinMsg({ ok: false, text: 'Lien expiré : entrez votre ancien code ou demandez un nouveau lien.' }); return; }
      setPinMsg({ ok: false, text: res.status === 403 ? 'Ancien code incorrect.' : 'Échec, réessayez.' }); return;
    }
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setCurrent(''); setPin(''); setPin2(''); setChanging(false); setResetTicket(null);
    setPinMsg({ ok: true, text: 'Code modifié ✓' });
    setToken(res.data.token);
  };

  const semaine = rows?.find((r) => r.semaine)?.semaine || '';
  const byRank = (a: Row, b: Row) => Number(a.rang) - Number(b.rang);
  const selection = useMemo(() => (rows || []).filter((r) => (r.type || '').toLowerCase() === 'selection').sort(byRank), [rows]);
  const signed = useMemo(() => (rows || []).filter((r) => (r.type || '').toLowerCase() === 'signe_sbr').sort(byRank), [rows]);

  const vote = async (r: Row) => {
    setVoteError(null);
    setPending(r.id);
    const res = await callSelection({ action: 'vote', t: token, id: r.id });
    setPending(null);
    if (res.status === 401) { logout(); return; }
    if (res.data?.error === 'closed') { setClosesAt(new Date(0).toISOString()); setVoteError('Votes clos, résultat lundi.'); return; }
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
          <Button size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={!!done || closed || pending === r.id}
            variant={done || closed ? 'outline' : 'default'} onClick={() => vote(r)}>
            {done ? 'Vote enregistré ✓' : closed ? 'Votes clos' : pending === r.id ? 'Enregistrement…' : 'Je signerais'}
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

  if (checking) {
    return shell(<p className="p-10 text-center font-ui text-muted-foreground">Chargement…</p>);
  }

  if (token && !investor) {
    return shell(
      <div className="mx-auto max-w-md space-y-4 p-10 text-center font-ui">
        <p className="text-foreground">Impossible de charger la sélection pour le moment (serveur injoignable ou trop lent).</p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setRetry((n) => n + 1)} className="rounded-[10px] bg-primary px-5 py-3 text-primary-foreground">Réessayer</button>
          <button type="button" onClick={logout} className="rounded-[10px] border border-border px-5 py-3">Se déconnecter</button>
        </div>
      </div>
    );
  }

  const pinInput = 'h-12 text-center text-xl tracking-[0.6em]';
  if (!token && recovering) {
    return shell(
      <div className="flex min-h-screen items-center justify-center p-4">
        <form onSubmit={recover} className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
          <h1 className="font-editorial text-2xl">Code oublié</h1>
          <p className="font-ui text-sm text-muted-foreground">{forgotMsg}</p>
          <Input className={pinInput} inputMode="numeric" maxLength={6} placeholder="Code reçu (6 chiffres)" aria-label="Code de récupération"
            value={recCode} onChange={(e) => setRecCode(e.target.value.replace(/\D/g, ''))} autoComplete="one-time-code" required autoFocus />
          <Input className={pinInput} type="password" inputMode="numeric" maxLength={4} placeholder="Nouveau code" aria-label="Nouveau code"
            value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" required />
          <Input className={pinInput} type="password" inputMode="numeric" maxLength={4} placeholder="Confirmer" aria-label="Confirmer le nouveau code"
            value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))} autoComplete="off" required />
          {loginError && <p role="alert" className="font-ui text-sm text-destructive">{loginError}</p>}
          <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={busy}>
            {busy ? 'Vérification…' : 'Valider'}
          </Button>
          <div className="flex justify-between font-ui text-xs text-muted-foreground">
            <button type="button" className="underline underline-offset-4 hover:text-foreground" onClick={forgot} disabled={busy}>Renvoyer un code</button>
            <button type="button" className="underline underline-offset-4 hover:text-foreground"
              onClick={() => { setRecovering(false); setLoginError(null); setForgotMsg(null); setPin(''); setPin2(''); }}>Retour</button>
          </div>
        </form>
      </div>
    );
  }

  if (!token) {
    return shell(
      <div className="flex min-h-screen items-center justify-center p-4">
        <form onSubmit={login} className="w-full max-w-md space-y-4 rounded-[10px] border border-border bg-card p-6">
          <h1 className="font-editorial text-2xl">Connexion</h1>
          <label className="block space-y-2 font-ui text-sm text-muted-foreground">
            <span>Votre nom</span>
            <select className="h-12 w-full rounded-[10px] border border-input bg-background px-3 text-base text-foreground"
              value={picked} onChange={(e) => { setPicked(e.target.value); setLoginError(null); setForgotMsg(null); }} required>
              <option value="">—</option>
              {names.map((i) => <option key={i.id} value={i.id}>{i.nom}</option>)}
              {!names.length && !namesError && <option disabled>Chargement des noms…</option>}
              {namesError && <option disabled>Liste indisponible — rechargez la page</option>}
            </select>
          </label>
          <label className="block space-y-2 font-ui text-sm text-muted-foreground">
            <span>Code à 4 chiffres</span>
            <Input className={pinInput} type="password" inputMode="numeric" maxLength={4}
            placeholder="••••" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" />
          </label>
          <button type="button" className="-mt-2 block font-ui text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={forgot} disabled={busy}>
            Code oublié ?
          </button>
          {forgotMsg && <p role="status" className="font-ui text-sm text-muted-foreground">{forgotMsg}</p>}
          {loginError && <p role="alert" className="font-ui text-sm text-destructive">{loginError}</p>}
          <Button type="submit" size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={busy}>
            {busy ? 'Vérification…' : 'Se connecter'}
          </Button>
        </form>
      </div>
    );
  }

  return shell(
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-16">
      <div className="flex items-center justify-between gap-4">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-muted-foreground">Streambox Records</p>
        {isAdmin && (
          <Button asChild size="sm" variant="outline" className="rounded-[10px]"><Link to="/selection/admin">Admin</Link></Button>
        )}
      </div>
      {winner && (
        <p className="mt-6 rounded-[10px] border border-primary/40 bg-primary/10 px-4 py-3 font-ui text-sm">
          Gagnant de la semaine {winner.semaine} : <span className="font-semibold text-primary">{winner.artiste}</span> ({winner.votes} vote{winner.votes > 1 ? 's' : ''})
        </p>
      )}
      <h1 className="mt-6 font-editorial text-3xl md:text-5xl leading-tight">SBR · Sélection de la semaine {semaine}</h1>
      {remaining !== null && (
        <p className="mt-3 font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground" aria-live="polite">
          {closed ? 'Votes clos, résultat lundi' : <>Votes ouverts encore <span className="text-primary">{fmtRemaining(remaining)}</span></>}
        </p>
      )}
      <p className="mt-4 font-ui text-sm text-muted-foreground">Connecté en tant que <span className="text-foreground">{investor}</span></p>
      {loadError && (
        <p className="mt-10 rounded-[10px] border border-destructive/50 p-4 font-ui text-sm">Impossible de charger la sélection pour le moment.</p>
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
      <div className="mt-20 space-y-4 text-center">
        {pinMsg && !changing && <p className={`font-ui text-sm ${pinMsg.ok ? 'text-primary' : 'text-destructive'}`}>{pinMsg.text}</p>}
        {changing ? (
          <form onSubmit={changePin} className="mx-auto max-w-sm space-y-3 rounded-[10px] border border-border bg-card p-5 text-left">
            <h2 className="font-editorial text-xl">Changer mon code</h2>
            {resetTicket ? (
              <p className="font-ui text-sm text-primary">Connecté via le lien e-mail. Choisissez votre nouveau code.</p>
            ) : (
              <Input className="h-12 text-center text-xl tracking-[0.6em]" type="password" inputMode="numeric" maxLength={4}
              placeholder="Ancien code" value={current} onChange={(e) => setCurrent(e.target.value.replace(/\D/g, ''))} autoComplete="off" required autoFocus />
            )}
            <Input className="h-12 text-center text-xl tracking-[0.6em]" type="password" inputMode="numeric" maxLength={4}
            placeholder="Nouveau code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" required autoFocus={!!resetTicket} />
            <Input className="h-12 text-center text-xl tracking-[0.6em]" type="password" inputMode="numeric" maxLength={4}
            placeholder="Confirmer" value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))} autoComplete="off" required />
            {pinMsg && <p role="alert" className="font-ui text-sm text-destructive">{pinMsg.text}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => { setChanging(false); setPinMsg(null); }}>Annuler</Button>
              <Button type="submit" className="h-12 flex-1 rounded-[10px]" disabled={busy}>Enregistrer</Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" className="h-12 rounded-[10px]" onClick={() => { setChanging(true); setPinMsg(null); setCurrent(''); setPin(''); setPin2(''); }}>
            Changer mon code
          </Button>
        )}
        <p>
          <button className="font-ui text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={logout}>
            Se déconnecter
          </button>
        </p>
      </div>
    </div>
  );
};

export default SelectionPage;
