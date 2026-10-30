import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRemaining, fmtRemaining } from '@/lib/countdown';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Info, Menu, X } from 'lucide-react';
import { ArtistProfile, Player, type Row } from '@/components/selection/ArtistProfile';
import { SwipeFlow, type Swipe, type Results } from '@/components/selection/SwipeFlow';
import { seededShuffle } from '@/lib/selection-order';
import { SelectionSkeleton } from '@/components/selection/SelectionSkeleton';
import { votingDateLabel } from '../../supabase/functions/_shared/voting-period';

export const TOKEN_KEY = 'sbr_session';
const LEGACY = ['sbr_selection_token', 'sbr_selection_key', 'sbr_investor_name'];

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
  const [duels, setDuels] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [followPending, setFollowPending] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [swipes, setSwipes] = useState<Swipe[]>([]);
  const [game, setGame] = useState<{ streak: number; matches: any[]; results: Results | null }>({ streak: 0, matches: [], results: null });
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [avis, setAvis] = useState<Record<string, string>>({});
  const [avisSaved, setAvisSaved] = useState<Record<string, string>>({});
  const [avisMsg, setAvisMsg] = useState<Record<string, string>>({});
  const [proposing, setProposing] = useState(false);
  const [prop, setProp] = useState({ artiste: '', lien: '', commentaire: '' });
  const [propMsg, setPropMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [closesAt, setClosesAt] = useState<string | null>(null);
  const remaining = useRemaining(closesAt);
  const [closed, setClosed] = useState(false);
  const endDateLabel = votingDateLabel(closesAt);
  const [winner, setWinner] = useState<{ semaine: string; artiste: string; votes: number } | null>(null);
  const [changing, setChanging] = useState(false);
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpSignal, setHelpSignal] = useState(0);
  const [view, setView] = useState<{ to: 'deck' | 'recap' | 'results'; n: number }>({ to: 'deck', n: 0 });

  useEffect(() => {
    if (!proposing || !propMsg?.ok) return;
    const timer = setTimeout(() => { setProposing(false); setMenuOpen(false); }, 2500);
    return () => clearTimeout(timer);
  }, [proposing, propMsg]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(''); setInvestor(null); setRows(null); setIsAdmin(false); setVoted({}); setFollowed({});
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
      setClosed(false);
      setVoted(Object.fromEntries((res.data.voted as string[]).map((id) => [id, true])));
      setFollowed(Object.fromEntries(((res.data.followed || []) as string[]).map((id) => [id, true])));
      setCounts(res.data.counts || {});
      setSwipes(res.data.swipes || []);
      setDuels(res.data.duels || []);
      setGame({ streak: res.data.streak || 0, matches: res.data.matches || [], results: res.data.results || null });
      setAvis(res.data.avis || {}); setAvisSaved(res.data.avis || {});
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
    setPinMsg({ ok: true, text: 'Code modifié' });
    setToken(res.data.token);
  };

  const semaine = rows?.find((r) => r.semaine)?.semaine || '';
  const callCurrentSelection = (payload: Record<string, unknown>) => callSelection({ ...payload, semaine });
  const byRank = (a: Row, b: Row) => {
    const ar = Number.parseInt(a.rang, 10), br = Number.parseInt(b.rang, 10);
    return (Number.isFinite(ar) ? ar : Number.MAX_SAFE_INTEGER) - (Number.isFinite(br) ? br : Number.MAX_SAFE_INTEGER);
  };
  const rowType = (r: Row) => (r.type || '').trim().toLowerCase();
  const rank = (r: Row) => Number.parseInt(r.rang, 10);
  const selection = useMemo(() => (rows || []).filter((r) => rowType(r) === 'selection' && rank(r) >= 1 && rank(r) <= 3).sort(byRank), [rows]);
  const signed = useMemo(() => (rows || []).filter((r) => rowType(r) === 'signe_sbr').sort(byRank), [rows]);
  const bonus = useMemo(() => (rows || []).filter((r) => rowType(r) === 'bonus' && rank(r) >= 4 && rank(r) <= 8).sort(byRank), [rows]);
  const seed = `${investor || ''}:${semaine}`;
  const swipeSelection = useMemo(() => seededShuffle(selection, seed), [selection, seed]);
  const swipeBonus = useMemo(() => seededShuffle(bonus, `${seed}:bonus`), [bonus, seed]);
  const listMode = isAdmin && new URLSearchParams(window.location.search).get('liste') === '1';

  const vote = async (r: Row) => {
    setVoteError(null);
    setPending(r.id);
    const res = await callCurrentSelection({ action: 'vote', t: token, id: r.id });
    setPending(null);
    if (res.status === 401) { logout(); return; }
    if (res.data?.error === 'selection_changed') { setClosed(true); setVoteError('La sélection a changé. Recharge la page pour la découvrir.'); return; }
    if (!res.ok) { setVoteError("Le vote n'a pas pu être enregistré. Réessayez."); return; }
    setVoted({ [r.id]: true });
    const again = await callSelection({ action: 'load', t: token });
    if (again.ok) setCounts(again.data.counts || {});
  };

  const follow = async (r: Row) => {
    setVoteError(null);
    setFollowPending(r.id);
    const res = await callCurrentSelection({ action: 'follow', t: token, id: r.id });
    setFollowPending(null);
    if (res.status === 401) { logout(); return; }
    if (res.data?.error === 'selection_changed') { setClosed(true); setVoteError('La sélection a changé. Recharge la page pour la découvrir.'); return; }
    if (!res.ok) { setVoteError("Le suivi n'a pas pu être enregistré. Réessayez."); return; }
    setFollowed((current) => ({ ...current, [r.id]: !!res.data.followed }));
  };

  const saveAvis = async (r: Row) => {
    setAvisMsg((m) => ({ ...m, [r.id]: 'Enregistrement…' }));
    const res = await callCurrentSelection({ action: 'avis', t: token, id: r.id, texte: (avis[r.id] || '').slice(0, 2000) });
    if (res.data?.error === 'selection_changed') setClosed(true);
    if (!res.ok) { setAvisMsg((m) => ({ ...m, [r.id]: res.data?.error === 'selection_changed' ? 'La sélection a changé. Recharge la page.' : 'Échec, réessayez.' })); return; }
    setAvisSaved((a) => ({ ...a, [r.id]: avis[r.id] || '' }));
    setAvisMsg((m) => ({ ...m, [r.id]: 'Avis enregistré' }));
  };

  const propose = async (e: React.FormEvent) => {
    e.preventDefault();
    const artiste = prop.artiste.trim(), lien = prop.lien.trim();
    if (!artiste || artiste.length > 120) { setPropMsg({ ok: false, text: 'Nom requis.' }); return; }
    if (!/^https?:\/\/\S+$/.test(lien) || lien.length > 500) { setPropMsg({ ok: false, text: 'Lien valide requis (https://…).' }); return; }
    setBusy(true);
    const res = await callSelection({ action: 'propose', t: token, artiste, lien, commentaire: prop.commentaire.trim().slice(0, 1000) });
    setBusy(false);
    if (!res.ok) { setPropMsg({ ok: false, text: "L'envoi a échoué. Réessayez." }); return; }
    setProp({ artiste: '', lien: '', commentaire: '' });
    setPropMsg({ ok: true, text: "Merci, on l'analyse cette semaine." });
  };

  const hasVoted = Object.keys(voted).length > 0;
  const renderCard = (r: Row, canVote: boolean) => {
    const done = voted[r.id];
    const isFollowed = followed[r.id];
    const canSeeProfile = hasVoted;
    const isFlipped = !!flipped[r.id] && canSeeProfile;
    return (
      <article key={`${r.semaine}-${r.id}`} className="h-[700px] [perspective:1200px] md:h-[760px]">
        <div className={`grid h-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-opacity motion-reduce:duration-200 ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
          <div className={`relative col-start-1 row-start-1 h-full overflow-y-auto rounded-[10px] border border-border bg-card p-5 [backface-visibility:hidden] md:p-6 ${isFlipped ? 'hidden pointer-events-none' : ''}`} aria-hidden={isFlipped}>
            <header className="pr-12">
              <h3 className="break-words font-editorial text-2xl text-foreground">{r.artiste}</h3>
              <p className="mt-1 font-ui text-sm text-muted-foreground">{[r.genre, r.ville].filter(Boolean).join(' · ')}</p>
            </header>
            {canSeeProfile && (
              <Button type="button" variant="ghost" size="icon-sm" title="Voir la fiche artiste" aria-label={`Voir la fiche de ${r.artiste}`}
                className="absolute right-4 top-4 rounded-[10px] text-muted-foreground hover:text-foreground"
                onClick={() => setFlipped((current) => ({ ...current, [r.id]: true }))}>
                <Info aria-hidden="true" />
              </Button>
            )}
            <div className="mt-4 space-y-4">
              <Player url={r.embed_url} />
              {canVote && (
                <Button size="lg" className="h-14 w-full rounded-[10px] text-base" disabled={!!done || closed || pending === r.id}
                  variant={done || closed ? 'outline' : 'default'} onClick={() => vote(r)}>
                  {done ? 'Mon choix' : closed ? 'Vote clôturé' : pending === r.id ? 'Enregistrement…' : hasVoted ? 'Changer mon vote' : 'Je signerais'}
                </Button>
              )}
              {canVote && (
                <Button type="button" size="sm" variant="outline" className="h-11 w-full rounded-[10px]"
                  disabled={closed || !!isFollowed || followPending === r.id} onClick={() => follow(r)}>
                  {followPending === r.id ? 'Enregistrement…' : isFollowed ? 'Suivi' : 'Je suivrais'}
                </Button>
              )}
              {canVote && closed && (
                <p className="font-ui text-sm text-muted-foreground" aria-live="polite">
                  {counts[r.id] || 0} vote{(counts[r.id] || 0) > 1 ? 's' : ''}
                </p>
              )}
              {canVote && hasVoted && (
                <div className="space-y-3 border-t border-border pt-4">
                  <label htmlFor={`avis-${r.id}`} className="font-ui text-sm text-muted-foreground">Ton avis <span className="text-xs">(facultatif)</span></label>
                  <textarea id={`avis-${r.id}`} maxLength={2000} rows={3} disabled={closed}
                    className="w-full resize-none rounded-[10px] border border-input bg-background p-3 font-ui text-sm text-foreground disabled:opacity-60"
                    value={avis[r.id] || ''} onChange={(e) => { setAvis((a) => ({ ...a, [r.id]: e.target.value })); setAvisMsg((m) => ({ ...m, [r.id]: '' })); }} />
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm" variant="outline" className="rounded-[10px]" disabled={closed || (avis[r.id] || '') === (avisSaved[r.id] || '')}
                      onClick={() => saveAvis(r)}>Enregistrer</Button>
                    {avisMsg[r.id] && <p role="status" className="font-ui text-xs text-muted-foreground">{avisMsg[r.id]}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className={`relative col-start-1 row-start-1 h-full overflow-y-auto rounded-[10px] border border-primary/40 bg-card p-5 [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-6 ${isFlipped ? '' : 'hidden pointer-events-none'}`} aria-hidden={!isFlipped}>
            <Button type="button" variant="ghost" size="sm" title="Retourner à la carte" aria-label={`Retour à la carte de ${r.artiste}`}
              className="absolute right-3 top-3 rounded-[10px] px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setFlipped((current) => ({ ...current, [r.id]: false }))}>
              <ArrowLeft aria-hidden="true" /> Retour
            </Button>
            <ArtistProfile r={r} />
          </div>
        </div>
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
    return shell(<SelectionSkeleton />);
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

  const compact = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return `${d > 0 ? `${d}j ` : ''}${h}h ${String(m).padStart(2, '0')}m`;
  };
  const panelOpen = menuOpen || changing || proposing;
  const closePanel = () => { setMenuOpen(false); setChanging(false); setProposing(false); setPinMsg(null); setPropMsg((m) => (m?.ok ? m : null)); };
  const item = 'flex w-full items-center rounded-[10px] px-3 py-3 text-left font-ui text-base text-foreground hover:bg-muted/50';

  return shell(
    <>
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className={`mx-auto flex h-12 w-full items-center justify-between px-4 ${listMode ? 'max-w-2xl' : 'max-w-[452px] lg:max-w-5xl'}`}>
        <span className="font-editorial text-base tracking-[0.2em] text-foreground">SBR</span>
        {remaining !== null && (
          <span className={`font-ui text-sm tabular-nums ${closed ? 'text-muted-foreground' : remaining < 86400000 ? 'text-destructive' : 'text-foreground/85'}`} aria-label="Temps avant clôture des votes">
            {closed ? 'Sélection remplacée' : remaining <= 0 ? 'Vote ouvert' : compact(remaining)}
          </span>
        )}
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu" aria-expanded={panelOpen}>
          <Menu aria-hidden="true" />
        </Button>
      </div>
    </header>
    <div className={`mx-auto w-full px-4 ${listMode ? "max-w-2xl py-6" : "max-w-[452px] pb-6 pt-3 lg:max-w-5xl"}`}>
      {game.results && !localStorage.getItem(`sbr_results_seen_${game.results.semaine}`) ? null : <p className="font-ui text-xs uppercase tracking-[0.25em] text-primary">Sélection · Semaine {semaine}</p>}
      <h1 className="sr-only">SBR · Sélection de la semaine {semaine}</h1>
      {endDateLabel && <p className="mt-2 font-ui text-sm text-muted-foreground">{remaining !== null && remaining <= 0 ? 'Vote ouvert tant que la sélection ne change pas' : `Vote ouvert jusqu'au ${endDateLabel}`}</p>}
      {propMsg?.ok && !proposing && <p role="status" className="mt-2 font-ui text-sm text-primary">{propMsg.text}</p>}
      {pinMsg?.ok && !changing && <p role="status" className="mt-2 font-ui text-sm text-primary">{pinMsg.text}</p>}
      {winner && listMode && (
        <p className="mt-6 rounded-[10px] border border-primary/40 bg-primary/10 px-4 py-3 font-ui text-sm">
          Gagnant de la semaine {winner.semaine} : <span className="font-semibold text-primary">{winner.artiste}</span> ({winner.votes} vote{winner.votes > 1 ? 's' : ''})
        </p>
      )}
      {loadError && (
        <p className="mt-10 rounded-[10px] border border-destructive/50 p-4 font-ui text-sm">Impossible de charger la sélection pour le moment.</p>
      )}
      {voteError && <p role="alert" className="mt-6 font-ui text-sm text-destructive">{voteError}</p>}
      {rows && !listMode && (
        <SwipeFlow key={semaine} call={callCurrentSelection} token={token} selection={swipeSelection} bonus={swipeBonus} seed={seed} initialDuels={duels}
          votedId={Object.keys(voted)[0] || null} initialSwipes={swipes} initialAvis={avisSaved} closed={closed} streak={game.streak} matches={game.matches} results={game.results}
          remainingLabel={remaining === null || remaining <= 0 ? '' : fmtRemaining(remaining)} endDateLabel={endDateLabel} helpSignal={helpSignal} view={view}
          onVoted={(id) => setVoted(id ? { [id]: true } : {})} onClosed={() => setClosed(true)} onUnauthorized={logout} />
      )}
      {rows && listMode && (
        <>
          <p className="mt-6 font-ui text-xs uppercase tracking-[0.2em] text-primary">Affichage en liste (admin)</p>
          <section className="mt-6 space-y-6">{selection.map((r) => renderCard(r, true))}</section>
          {bonus.length > 0 && (
            <section className="mt-16 space-y-6">
              <h2 className="font-editorial text-2xl md:text-3xl">Bonus</h2>
              {bonus.map((r) => renderCard(r, false))}
            </section>
          )}
          {signed.length > 0 && (
            <section className="mt-16 space-y-6">
              <h2 className="font-editorial text-2xl md:text-3xl">Signé SBR</h2>
              {signed.map((r) => renderCard(r, false))}
            </section>
          )}
        </>
      )}
    </div>

    {panelOpen && (
      <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" onClick={closePanel}>
        <aside role="dialog" aria-label="Menu" className="sbr-panel-in absolute inset-y-0 right-0 flex w-[86%] max-w-[360px] flex-col overflow-y-auto border-l border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="break-words font-editorial text-2xl">Bonjour {investor}</p>
              {game.streak > 0 && <p className="mt-1 font-ui text-sm text-primary">{game.streak} semaine{game.streak > 1 ? 's' : ''} d'affilée</p>}
            </div>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={closePanel} aria-label="Fermer le menu"><X aria-hidden="true" /></Button>
          </div>

          {proposing && propMsg?.ok ? (
            <div className="mt-6 space-y-4">
              <p role="status" className="font-ui text-base text-primary">{propMsg.text}</p>
              <Button className="h-12 w-full" onClick={closePanel}>Fermer</Button>
            </div>
          ) : proposing ? (
            <form onSubmit={propose} className="mt-6 space-y-3">
              <h2 className="font-editorial text-xl">Proposer un artiste</h2>
              <Input className="h-12 rounded-[10px]" placeholder="Nom de l'artiste" aria-label="Nom de l'artiste" maxLength={120} required
                value={prop.artiste} onChange={(e) => setProp((p) => ({ ...p, artiste: e.target.value }))} autoFocus />
              <Input className="h-12 rounded-[10px]" type="url" placeholder="Lien Spotify, Instagram, YouTube…" aria-label="Lien" maxLength={500} required
                value={prop.lien} onChange={(e) => setProp((p) => ({ ...p, lien: e.target.value }))} />
              <textarea className="w-full rounded-[10px] border border-input bg-background p-3 font-ui text-sm" rows={3} maxLength={1000}
                placeholder="Commentaire (facultatif)" aria-label="Commentaire" value={prop.commentaire}
                onChange={(e) => setProp((p) => ({ ...p, commentaire: e.target.value }))} />
              {propMsg && !propMsg.ok && <p role="alert" className="font-ui text-sm text-destructive">{propMsg.text}</p>}
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => { setProposing(false); setPropMsg(null); }}>Retour</Button>
                <Button type="submit" className="h-12 flex-1 rounded-[10px]" disabled={busy}>Envoyer</Button>
              </div>
            </form>
          ) : changing ? (
            <form onSubmit={changePin} className="mt-6 space-y-3">
              <h2 className="font-editorial text-xl">Changer mon code</h2>
              {resetTicket ? (
                <p className="font-ui text-sm text-primary">Connecté via le lien e-mail. Choisissez votre nouveau code.</p>
              ) : (
                <Input className={pinInput} type="password" inputMode="numeric" maxLength={4}
                  placeholder="Ancien code" value={current} onChange={(e) => setCurrent(e.target.value.replace(/\D/g, ''))} autoComplete="off" required autoFocus />
              )}
              <Input className={pinInput} type="password" inputMode="numeric" maxLength={4}
                placeholder="Nouveau code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" required autoFocus={!!resetTicket} />
              <Input className={pinInput} type="password" inputMode="numeric" maxLength={4}
                placeholder="Confirmer" value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, ''))} autoComplete="off" required />
              {pinMsg && !pinMsg.ok && <p role="alert" className="font-ui text-sm text-destructive">{pinMsg.text}</p>}
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => { setChanging(false); setPinMsg(null); }}>Retour</Button>
                <Button type="submit" className="h-12 flex-1 rounded-[10px]" disabled={busy}>Enregistrer</Button>
              </div>
            </form>
          ) : (
            <nav className="mt-6 flex flex-1 flex-col">
              <div className="space-y-1">
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setView((v) => ({ to: 'deck', n: v.n + 1 })); closePanel(); }}>Sélection de la semaine</Button>
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setView((v) => ({ to: 'recap', n: v.n + 1 })); closePanel(); }}>Ta semaine</Button>
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setProposing(true); setPropMsg(null); }}>Proposer un artiste</Button>
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setView((v) => ({ to: 'results', n: v.n + 1 })); closePanel(); }}>Mes résultats</Button>
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setHelpSignal(Date.now()); closePanel(); }}>Comment ça marche</Button>
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { setChanging(true); setPinMsg(null); setCurrent(''); setPin(''); setPin2(''); }}>Paramètres : changer mon code</Button>
                {isAdmin && <Link to="/selection/admin" className={`${item} text-primary`}>Admin</Link>}
                <Button variant="ghost" className={`${item} justify-start h-auto whitespace-normal`} onClick={() => { closePanel(); logout(); }}>Se déconnecter</Button>
              </div>
            </nav>
          )}
        </aside>
      </div>
    )}
    </>
  );
};

export default SelectionPage;
