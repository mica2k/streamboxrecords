import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, MessageCircle, RotateCcw, X, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { duelPairs, pairKey, MAX_DUELS } from '@/lib/selection-order';
import { ArtistProfile, LINKS, Player, toEmbed, formatCompact, statusClass, statusLabel, type Row } from './ArtistProfile';

export type Swipe = { artist_id: string; artiste?: string; direction: 'droite' | 'gauche'; secondes_ecoutees: number; commentaire?: string | null };
type CallFn = (payload: Record<string, unknown>) => Promise<{ ok: boolean; status: number; data: any }>;

const HINT_KEY = 'sbr_swipe_hint_seen';
const THRESHOLD = 110;

/** Server-cached cover first, followed by optional Sheet photos/video. */
const artistImages = (r: Row) => [r.thumbnail_url, r.image, r.photo, r.video]
  .filter((v, i, a) => /^https?:\/\//.test(v || '') && a.indexOf(v) === i);

/** Resized WebP through a public image CDN; falls back to the original URL on error. */
export const optimizedImage = (url: string, width = 800) =>
  /^https:\/\//.test(url) && !/\.(mp4|webm|mov)(\?|$)/i.test(url)
    ? `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&output=webp&q=72&we`
    : url;

const preloaded = new Set<string>();
const preloadRow = (r: Row) => {
  const first = artistImages(r)[0];
  if (!first || /\.(mp4|webm|mov)(\?|$)/i.test(first)) return;
  const src = optimizedImage(first);
  if (preloaded.has(src)) return;
  preloaded.add(src);
  const img = new Image(); img.decoding = 'async'; img.src = src;
};

const Img = ({ src, width, lazy }: { src: string; width: number; lazy: boolean }) => {
  const [failed, setFailed] = useState(false);
  return <img src={failed ? src : optimizedImage(src, width)} onError={() => setFailed(true)} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async"
    className="absolute inset-0 h-full w-full object-cover" draggable={false} />;
};

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() || '?';

export const Cover = ({ r, className = '', interactive = false, width = 800, lazy = false }: { r: Row; className?: string; interactive?: boolean; width?: number; lazy?: boolean }) => {
  const visuals = artistImages(r);
  const [active, setActive] = useState(0);
  const current = visuals[active];
  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(current || '');
  const step = (delta: number) => setActive((n) => Math.max(0, Math.min(visuals.length - 1, n + delta)));
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-primary/55 via-primary/20 to-background ${className}`}>
      {current ? (isVideo ? <video src={current} className="absolute inset-0 h-full w-full object-cover" muted loop autoPlay playsInline /> : <Img key={current} src={current} width={width} lazy={lazy} />)
        : <span className="absolute inset-0 flex items-center justify-center font-editorial text-7xl text-primary-foreground/90">{initials(r.artiste || '')}</span>}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      {interactive && visuals.length > 1 && <>
        <div className="absolute inset-x-3 top-7 z-10 flex gap-1" aria-label={`Visuel ${active + 1} sur ${visuals.length}`}>
          {visuals.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i === active ? 'bg-foreground' : 'bg-foreground/35'}`} />)}
        </div>
        <button type="button" className="absolute inset-y-0 left-0 z-10 w-1/2 rounded-none" onClick={() => step(-1)} aria-label="Visuel précédent" />
        <button type="button" className="absolute inset-y-0 right-0 z-10 w-1/2 rounded-none" onClick={() => step(1)} aria-label="Visuel suivant" />
      </>}
    </div>
  );
};

/** Warms the covers and the players of the next cards while the current one plays. */
const Prefetch = ({ rows }: { rows: Row[] }) => {
  const key = rows.map((r) => r.id).join(',');
  useEffect(() => {
    rows.forEach(preloadRow);
    // Warm the next embeds after the current player had time to start.
    const t = setTimeout(() => rows.forEach((r) => {
      const raw = r.embed_url || r.lien_ecoute;
      if (!raw || !/^https:\/\//.test(raw)) return;
      const href = toEmbed(raw);
      if (preloaded.has(href)) return;
      preloaded.add(href);
      const link = document.createElement('link');
      link.rel = 'prefetch'; link.as = 'document'; link.href = href;
      document.head.appendChild(link);
    }), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
};

const CITY_DISTANCE: Record<string, number> = { bruxelles: 0, brussels: 0, anderlecht: 7, ixelles: 4, schaerbeek: 5, uccle: 7, waterloo: 18, wavre: 29, leuven: 29, louvain: 29, mechelen: 31, malines: 31, anvers: 45, antwerpen: 45, gand: 56, gent: 56, charleroi: 61, namur: 66, mons: 67, liege: 98, liège: 98, bruges: 97, brugge: 97 };
const distanceFromStudio = (city: string) => CITY_DISTANCE[city.trim().toLocaleLowerCase('fr')];

type CardProps = {
  row: Row;
  next?: Row;
  progress: boolean[];
  disabled: boolean;
  canUndo: boolean;
  initialComment: string;
  allowStar: boolean;
  requireListen: boolean;
  starred: boolean;
  onDecide: (dir: Dir, secs: number, comment: string, ecoute: number) => void;
  counter?: string;
  closing?: string;
  onUndo: () => void;
  onSkipBonus?: () => void;
};
export type Dir = 'droite' | 'gauche' | 'star';

const label = 'font-ui text-xs uppercase tracking-[0.15em] text-muted-foreground';

const SwipeCard = ({ row, next, progress: deckProgress, disabled, canUndo, initialComment, allowStar, requireListen, starred, onDecide, onUndo, onSkipBonus, counter, closing }: CardProps) => {
  const listenStart = useRef<number | null>(null);
  const ecoute = () => listenStart.current ? Math.round((Date.now() - listenStart.current) / 1000) : 0;
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [drag, setDrag] = useState({ x: 0, active: false });
  const [exit, setExit] = useState<Dir | null>(null);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState(initialComment);
  const [draft, setDraft] = useState(initialComment);
  const [shake, setShake] = useState(false);
  const [profileScrolled, setProfileScrolled] = useState(false);
  const start = useRef<{ x: number; y: number; id: number; horizontal: boolean | null } | null>(null);
  const dragX = useRef(0);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  // Bonus cards (no star) can be swiped immediately.
  const spotify = /https:\/\/open\.spotify\.com\//.test(row.embed_url || row.lien_ecoute || '');
  const unlocked = !requireListen || !spotify || started;

  useEffect(() => {
    if (!playing) return;
    let last = Date.now();
    const t = setInterval(() => { const now = Date.now(); setElapsed((value) => value + (now - last) / 1000); last = now; }, 250);
    return () => clearInterval(t);
  }, [playing]);
  useEffect(() => { if (unlocked) { try { navigator.vibrate?.(40); } catch { /* noop */ } } }, [unlocked]);

  const bump = () => { setShake(true); setTimeout(() => setShake(false), 450); };
  const decide = (dir: Dir) => {
    if (disabled) return;
    if (!unlocked) { bump(); return; }
    try { navigator.vibrate?.(dir === 'star' ? [20, 40, 20] : 15); localStorage.setItem(HINT_KEY, '1'); } catch { /* noop */ }
    if (dir === 'star') { onDecide(dir, Math.round(elapsed), comment, ecoute()); return; }
    setExit(dir);
    const listened = ecoute();
    setTimeout(() => onDecide(dir, Math.round(elapsed), comment, listened), 160);
  };

  // Horizontal drags vote; vertical movement is left to native scrolling (touch-action: pan-y).
  const onPointerDown = (e: React.PointerEvent) => {
    if (commenting || exit) return;
    if ((e.target as HTMLElement).closest('button,a,textarea,input,iframe')) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, horizontal: null };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (s.horizontal === null && Math.hypot(dx, dy) > 8) {
      s.horizontal = Math.abs(dx) > Math.abs(dy);
      if (s.horizontal) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (s.horizontal) {
      dragX.current = dx;
      // One render per display frame keeps the drag at 60 fps.
      if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; setDrag({ x: dragX.current, active: true }); });
    }
  };
  const onPointerUp = () => {
    const s = start.current;
    start.current = null;
    if (!s?.horizontal) return;
    cancelAnimationFrame(frame.current); frame.current = 0;
    const x = dragX.current; dragX.current = 0;
    setDrag({ x: 0, active: false });
    if (Math.abs(x) > THRESHOLD) decide(x > 0 ? 'droite' : 'gauche');
    else if (Math.abs(x) > 20 && !unlocked) bump();
  };

  const dx = exit === 'droite' ? 700 : exit === 'gauche' ? -700 : exit ? 0 : unlocked ? drag.x : drag.x * 0.15;
  const dy = exit === 'star' ? -1000 : 0;
  const rot = dx / 22;
  const likeOpacity = Math.max(0, Math.min(1, dx / THRESHOLD));
  const passOpacity = Math.max(0, Math.min(1, -dx / THRESHOLD));

  const km = row.ville ? distanceFromStudio(row.ville) : undefined;
  const distance = km === undefined ? null : km >= 2 ? `À environ ${km} km du studio` : 'Bruxelles';
  const cardH = 'h-[calc(100svh-300px)] min-h-[340px] max-h-[720px] lg:min-h-[400px]';

  return (
    <div className="relative">
    {(counter || closing) && <div className="mb-2 flex items-center justify-between gap-3 font-ui text-xs text-muted-foreground">
      <span className="font-semibold text-foreground" aria-live="polite">{counter}</span>
      {closing && <span>Clôture {closing}</span>}
    </div>}
    <div className={`relative ${cardH}`}>
      {next && (
        <div className="absolute inset-x-3 top-3 bottom-0 translate-y-3 overflow-hidden rounded-[10px] border border-border bg-card opacity-70 shadow-xl" aria-hidden="true">
          <Cover r={next} className="h-[45%]" />
        </div>
      )}
      <article
        className={`absolute inset-0 flex flex-col overflow-hidden rounded-[10px] border bg-card shadow-2xl ${unlocked ? 'border-primary/50' : 'border-border'} ${shake ? 'sbr-shake' : ''} ${unlocked ? 'sbr-unlock' : ''}`}
        style={{ willChange: 'transform', transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`, transition: drag.active ? 'none' : `transform ${exit === 'star' ? 300 : 160}ms ease-out, opacity ${exit === 'star' ? 300 : 160}ms`, opacity: exit ? 0 : 1, touchAction: 'pan-y' }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        aria-label={row.artiste}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          <div className="relative h-[43%] shrink-0 lg:h-full lg:w-1/2">
            <Cover r={row} interactive className="h-full w-full" />
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex gap-1" aria-label="Progression des artistes">
              {deckProgress.map((seen, progressIndex) => (
                <span key={progressIndex} className={`h-0.5 flex-1 rounded-full ${seen ? 'bg-primary' : 'bg-foreground/35'}`} />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 lg:hidden">
                            <h2 className="break-words font-editorial text-4xl leading-none text-foreground">{row.artiste}</h2>
              <p className="mt-2 font-ui text-sm text-foreground/80">{[row.genre, row.ville].filter(Boolean).join(' · ')}</p>
              {distance && km !== 0 && <p className="mt-1 font-ui text-xs text-foreground/70">{distance}</p>}
            </div>
          </div>

          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain pb-12" onScroll={(event) => setProfileScrolled(event.currentTarget.scrollTop > 20)}>
            <header className="hidden px-4 pt-5 lg:block">
              <h2 className="break-words font-editorial text-3xl text-foreground">{row.artiste}</h2>
              <p className="mt-2 font-ui text-sm text-muted-foreground">{[row.genre, row.ville].filter(Boolean).join(' · ')}</p>
            </header>
            <div className="px-3 pt-3"><Player url={row.embed_url || row.lien_ecoute} onPlayback={({ playing: active }) => { if (active) { setStarted(true); if (!listenStart.current) listenStart.current = Date.now(); } setPlaying(active); }} /></div>
            {requireListen && spotify && <p className={`px-3 pt-3 font-ui text-xs ${unlocked ? 'text-primary' : 'text-muted-foreground'}`} aria-live="polite">
              {unlocked ? `Tu peux voter · ${Math.floor(elapsed)} s écoutées` : 'Lance l’extrait pour donner ton avis ou ton étoile.'}
            </p>}
            {comment && <p className="px-4 pt-2 font-ui text-xs text-primary">Avis : {comment}</p>}

            <div className="space-y-3 px-4 pt-4">
              {(row.style || row.genre) && <div><p className={label}>Style</p><p className="mt-1 font-ui text-sm text-foreground">{row.style || row.genre}</p></div>}
              <p className="font-ui text-xs text-muted-foreground">Écoute à l'aveugle : les chiffres s'affichent après ton choix.</p>
            </div>
          </div>
          {false && !profileScrolled && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-card via-card/90 to-transparent px-4 pb-3 pt-10 text-center lg:left-1/2">
              <p className="font-ui text-xs text-muted-foreground">Faire défiler pour en savoir plus</p>
            </div>
          )}
        </div>

        <span className="pointer-events-none absolute left-5 top-8 -rotate-12 rounded-[10px] border-[3px] border-primary px-3 py-1 font-ui text-2xl font-bold tracking-[0.2em] text-primary" style={{ opacity: likeOpacity }}>J'AIME</span>
        <span className="pointer-events-none absolute right-5 top-8 rotate-12 rounded-[10px] border-[3px] border-muted-foreground px-3 py-1 font-ui text-2xl font-bold tracking-[0.2em] text-muted-foreground" style={{ opacity: passOpacity }}>PASSER</span>
      </article>
    </div>

      <div className="sticky bottom-0 z-30 -mx-4 mt-3 border-t border-border bg-background px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]" aria-label="Actions de vote">
        <p className="mx-auto max-w-xl text-center font-ui text-xs leading-5 text-muted-foreground">Le cœur donne ton avis, l'étoile est ton vote de la semaine (une seule)</p>
        <div className="mt-2 flex items-start justify-center gap-2 sm:gap-4">
          <Button type="button" variant="ghost" size="icon" className="mt-2 h-12 w-12 shrink-0 rounded-full text-muted-foreground" disabled={!canUndo || disabled} onClick={onUndo} aria-label="Revenir à la carte précédente" title="Revenir à la carte précédente"><RotateCcw aria-hidden="true" /></Button>
          <div className="flex flex-col items-center gap-1">
            <Button variant="outline" size="icon" disabled={disabled || !unlocked} onClick={() => decide('gauche')} aria-label="Passer" className="h-14 w-14 rounded-full border-2 text-muted-foreground [&_svg]:size-7"><X aria-hidden="true" /></Button>
            <span className="font-ui text-xs">Passer</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button variant="outline" size="icon" disabled={disabled || !unlocked || !allowStar} onClick={() => decide('star')} aria-label="Mon étoile" className={`h-16 w-16 rounded-full border-2 border-primary text-primary [&_svg]:size-8 ${starred ? 'bg-primary/25 ring-2 ring-primary/40' : 'bg-background'}`}><Star className="fill-current" aria-hidden="true" /></Button>
            <span className="font-ui text-xs text-primary">Mon étoile</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button size="icon" disabled={disabled || !unlocked} onClick={() => decide('droite')} aria-label="J'aime" className="h-14 w-14 rounded-full [&_svg]:size-7"><Heart className="fill-current" aria-hidden="true" /></Button>
            <span className="font-ui text-xs">J'aime</span>
          </div>
          <Button variant="outline" size="icon" disabled={disabled || !unlocked} onClick={() => { setDraft(comment); setCommenting(true); }} aria-label="Commenter" title="Commenter" className="mt-2 h-12 w-12 shrink-0 rounded-full text-primary"><MessageCircle aria-hidden="true" /></Button>
        </div>
        {onSkipBonus && <div className="mt-1 text-center"><Button variant="link" onClick={onSkipBonus} className="min-h-12 text-muted-foreground">Passer les bonus</Button></div>}
      </div>

      {commenting && createPortal(
        <div className="fixed inset-0 z-[55] flex flex-col justify-end bg-background/70 backdrop-blur-sm" onClick={() => setCommenting(false)}>
          <div className="animate-slide-up mx-auto w-full max-w-[452px] rounded-t-[18px] border-t border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/40" />
            <label htmlFor={`c-${row.id}`} className="font-editorial text-2xl text-foreground">Ton avis sur {row.artiste}</label>
            <textarea id={`c-${row.id}`} autoFocus rows={4} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)}
              className="mt-4 w-full resize-none rounded-[10px] border border-input bg-background p-3 font-ui text-sm text-foreground" />
            <div className="mt-3 flex gap-2">
              <Button variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => setCommenting(false)}>Annuler</Button>
              <Button className="h-12 flex-1 rounded-[10px]" onClick={() => { setComment(draft.trim()); setCommenting(false); }}>Enregistrer</Button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  );
};

/** Shown only after the investor's own choice: figures and how SBR can help. */
export const Reveal = ({ r }: { r: Row }) => {
  const stats = [
    ['Auditeurs Spotify', formatCompact(r.auditeurs_spotify || '')],
    ['Abonnés Instagram', formatCompact(r.abonnes_instagram || '')],
  ].filter(([, v]) => v);
  const facts = (r.faits_marquants || '').split('·').map((f) => f.trim()).filter(Boolean);
  const help = (r.sbr_aide || '').split('·').map((f) => f.trim()).filter(Boolean);
  return <div className="space-y-5">
    <div>
      <p className={label}>Les chiffres</p>
      {stats.length > 0 && <dl className="mt-2 grid grid-cols-2 gap-2">{stats.map(([k, v]) => <div key={k} className="rounded-[10px] border border-border bg-muted/30 px-2 py-3 text-center"><dd className="font-editorial text-xl">{v}</dd><dt className="mt-1 font-ui text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{k}</dt></div>)}</dl>}
      {r.dernier_titre && <p className="mt-3 font-ui text-sm"><span className="text-muted-foreground">Dernier titre : </span>{r.dernier_titre}</p>}
      {facts.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{facts.map((f) => <li key={f} className="rounded-[10px] border border-border bg-muted/30 px-3 py-1.5 font-ui text-xs">{f}</li>)}</ul>}
      {!stats.length && !r.dernier_titre && !facts.length && <p className="mt-2 font-ui text-sm text-muted-foreground">Pas de chiffres disponibles.</p>}
    </div>
    {help.length > 0 && <div><p className={label}>Comment SBR peut aider</p>
      <ul className="mt-2 space-y-2 font-ui text-sm">{help.map((i) => <li key={i} className="flex gap-2 before:mt-[0.55em] before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-primary">{i}</li>)}</ul></div>}
  </div>;
};

type Match = { artist_id: string; artiste: string; stars: number; hearts: number };
type ResultArtist = Row & { artist_id: string; stars: number };
export type Results = { semaine: string; winner: ResultArtist | null; ranking: ResultArtist[]; totalVoters: number; matches: Match[]; myStar: string | null };
type Phase = 'results' | 'main' | 'reminder' | 'bonusIntro' | 'bonus' | 'recap' | 'duels';

/** Short-lived golden star rain / confetti overlay. */
const StarRain = ({ burst }: { burst: number }) => {
  const pieces = useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.35, dur: 0.9 + Math.random() * 0.7, size: 10 + Math.random() * 16, star: i % 3 !== 0, rot: Math.random() * 360,
  })), [burst]);
  if (!burst) return null;
  return (
    <div key={burst} className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} className="sbr-rain absolute -top-8 text-primary" style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, fontSize: p.size, rotate: `${p.rot}deg` }}>
          <span className={`block bg-primary ${p.star ? 'h-2 w-2 rounded-full' : 'h-2 w-1 rounded-[1px]'}`} />
        </span>
      ))}
    </div>
  );
};

const MatchList = ({ matches }: { matches: Match[] }) => (
  <ul className="space-y-2">
    {matches.map((m) => (
      <li key={m.artist_id} className="flex items-center justify-between gap-3 rounded-[10px] border border-primary/40 bg-primary/10 px-4 py-3 font-ui text-sm">
        <span className="font-semibold text-foreground">{m.artiste}</span>
        <span className="text-muted-foreground tabular-nums">{m.hearts} j’aime · {m.stars} choix</span>
      </li>
    ))}
  </ul>
);

type FlowProps = {
  call: CallFn;
  token: string;
  selection: Row[];
  bonus: Row[];
  votedId: string | null;
  initialSwipes: Swipe[];
  initialAvis: Record<string, string>;
  closed: boolean;
  streak: number;
  matches: Match[];
  results: Results | null;
  remainingLabel: string;
  endDateLabel: string;
  helpSignal?: number;
  view?: { to: 'deck' | 'recap' | 'results'; n: number };
  initialDuels?: string[];
  seed?: string;
  onVoted: (id: string | null) => void;
  onClosed: () => void;
  onUnauthorized: () => void;
};

export const SwipeFlow = ({ call, token, selection, bonus, votedId, initialSwipes, initialAvis, closed, matches, results, remainingLabel, endDateLabel, helpSignal = 0, view, initialDuels = [], seed = '', onVoted, onClosed, onUnauthorized }: FlowProps) => {
  const [swipes, setSwipes] = useState<Record<string, Swipe>>(() => Object.fromEntries(initialSwipes.map((s) => [s.artist_id, s])));
  const resultsKey = results ? `sbr_results_seen_${results.semaine}` : '';
  const allMainDone = selection.every((r) => swipes[r.id]);
  const [phase, setPhase] = useState<Phase>(() => {
    if (results && !localStorage.getItem(resultsKey)) return 'results';
    return closed || votedId || allMainDone ? 'recap' : 'main';
  });
  const [index, setIndex] = useState(() => Math.max(0, selection.findIndex((r) => !swipes[r.id])));
  const [history, setHistory] = useState<{ phase: 'main' | 'bonus'; index: number; id: string; prevVote: string | null }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [starConfirmation, setStarConfirmation] = useState<Row | null>(null);
  const [starSaving, setStarSaving] = useState(false);
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [reveal, setReveal] = useState<Row | null>(null);
  const [duelsDone, setDuelsDone] = useState<string[]>(initialDuels);
  const [duelQueue, setDuelQueue] = useState<[string, string][]>([]);
  const [duelSaving, setDuelSaving] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [showFiche, setShowFiche] = useState(false);
  const [busy, setBusy] = useState(false);
  const [avisDraft, setAvisDraft] = useState('');
  const [avisSavedText, setAvisSavedText] = useState('');
  const [avisMsg, setAvisMsg] = useState('');
  const [avisByArtist, setAvisByArtist] = useState<Record<string, string>>(initialAvis);
  const introKey = 'sbr_swipe_intro_seen';
  const [showIntro, setShowIntro] = useState(() => !localStorage.getItem(introKey));
  useEffect(() => { if (helpSignal) setShowIntro(true); }, [helpSignal]);
  useEffect(() => {
    if (!view?.n) return;
    setError(null);
    if (view.to === 'results') { setStarConfirmation(null); setPhase('results'); return; }
    setOnlyLiked(false);
    if (view.to === 'recap' || votedId || closed) { setPhase('recap'); return; }
    const i = selection.findIndex((r) => !swipes[r.id]);
    setPhase('main'); setIndex(i >= 0 ? i : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view?.n]);
  useEffect(() => {
    if (phase !== 'recap') return;
    [...selection, ...bonus].map((artist) => artistImages(artist)[0]).filter(Boolean).forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [phase, selection, bonus]);

  const deck = phase === 'bonus' ? bonus : selection;
  const row = deck[index];
  const isSel = (id: string) => selection.some((r) => r.id === id);
  const allRows = [...selection, ...bonus];
  const totalArtists = allRows.length;
  const listenedCount = allRows.filter((r) => swipes[r.id]).length;
  const allSwiped = totalArtists > 0 && listenedCount === totalArtists;

  const afterDeck = (p: 'main' | 'bonus', starred: boolean) => {
    if (p === 'main') {
      if (!votedId && !starred) setPhase('reminder');
      else if (bonus.length) setPhase('bonusIntro');
      else setPhase('recap');
    } else setPhase('recap');
  };

  const fail = (res: { status: number; data: any }, msg: string) => {
    console.error('swipe save failed', { status: res.status, error: res.data });
    if (res.status === 401) { onUnauthorized(); return; }
    if (res.data?.error === 'selection_changed') { onClosed(); setError('La sélection a changé. Recharge la page pour la découvrir.'); return; }
    setError(msg);
  };

  /** Persists a decision. Star = right swipe + the weekly signing vote. */
  const save = async (r: Row, dir: Dir, secs: number, comment: string, ecoute = 0) => {
    const direction = dir === 'gauche' ? 'gauche' : 'droite';
    const res = await call({ action: 'swipe', t: token, id: r.id, direction, secondes: secs, commentaire: comment, ecoute_s: ecoute });
    if (!res.ok) { fail(res, "Ton swipe n'a pas pu être enregistré. Réessaie."); return false; }
    if (dir === 'star') {
      const v = await call({ action: 'vote', t: token, id: r.id });
      if (!v.ok) { fail(v, "Ton choix n'a pas pu être enregistré. Réessaie."); return false; }
      onVoted(r.id);
    }
    return true;
  };

  const onDecide = async (r: Row, dir: Dir, secs: number, comment: string, ecoute: number) => {
    const p = phase as 'main' | 'bonus';
    const i = index;
    const prev = swipes[r.id];
    setError(null);
    if (dir === 'star') { setBurst(Date.now()); setStarConfirmation(r); setStarSaving(true); } else setReveal(r);
    setSwipes((s) => ({ ...s, [r.id]: { artist_id: r.id, artiste: r.artiste, direction: dir === 'gauche' ? 'gauche' : 'droite', secondes_ecoutees: secs, commentaire: comment || null } }));
    setHistory((h) => [...h, { phase: p, index: i, id: r.id, prevVote: votedId }]);
    if (i + 1 < deck.length) setIndex(i + 1); else afterDeck(p, dir === 'star');
    const ok = await save(r, dir, secs, comment, ecoute);
    if (dir === 'star') setStarSaving(false);
    if (!ok) setReveal(null);
    if (!ok) {
      setSwipes((s) => { const n = { ...s }; if (prev) n[r.id] = prev; else delete n[r.id]; return n; });
      setHistory((h) => h.slice(0, -1));
      setPhase(p); setIndex(i);
    }
  };

  const undo = async () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setSwipes((s) => { const n = { ...s }; delete n[last.id]; return n; });
    setPhase(last.phase); setIndex(last.index);
    const res = await call({ action: 'unswipe', t: token, id: last.id });
    if (res.status === 401) { onUnauthorized(); return; }
    // Undoing a star restores the previous signing choice.
    if (votedId === last.id && last.prevVote !== last.id) {
      if (last.prevVote) { const v = await call({ action: 'vote', t: token, id: last.prevVote }); if (v.ok) onVoted(last.prevVote); }
    }
  };

  const change = async (r: Row, dir: Dir) => {
    setBusy(true); setError(null);
    const prev = swipes[r.id];
    const ok = await save(r, dir, prev?.secondes_ecoutees ?? 0, prev?.commentaire || '');
    setBusy(false);
    if (!ok) return;
    if (dir === 'star') { setBurst(Date.now()); setStarConfirmation(r); }
    try { navigator.vibrate?.(15); } catch { /* noop */ }
    setSwipes((s) => ({ ...s, [r.id]: { ...(prev || { artist_id: r.id, artiste: r.artiste, secondes_ecoutees: 0 }), direction: dir === 'gauche' ? 'gauche' : 'droite' } }));
    setEditing(null);
  };

  const restart = async () => {
    if (busy || !window.confirm('Tout recommencer ? Ton étoile et tes choix de la semaine seront effacés')) return;
    setBusy(true);
    setError(null);
    const res = await call({ action: 'reset_week', t: token });
    setBusy(false);
    if (!res.ok) { fail(res, "La semaine n'a pas pu être réinitialisée. Réessaie."); return; }
    setSwipes({});
    setAvisByArtist({});
    setAvisDraft('');
    setAvisSavedText('');
    setAvisMsg('');
    setEditing(null);
    setHistory([]);
    setIndex(0);
    setPhase('main');
    onVoted(null);
  };
  const errorEl = error && <p role="alert" className="mt-4 text-center font-ui text-sm text-destructive">{error}</p>;

  const top = (
    <>
      {closed && matches.length > 0 && phase !== 'results' && (
        <div className="mb-5 space-y-2">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-primary">Match du groupe</p>
          <MatchList matches={matches} />
        </div>
      )}
    </>
  );

  const intro = showIntro && createPortal(<div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-[10px] border border-primary/35 bg-card p-6 shadow-2xl">
      <h2 className="font-editorial text-3xl">Comment ça marche</h2>
      <ol className="mt-5 space-y-3 font-ui text-base leading-6 text-foreground">
        <li>1. Lance l’extrait de chaque artiste pour donner ton avis.</li>
        <li>2. Bouton cœur ou glisser à droite : il te plaît.</li>
        <li>3. Bouton croix ou glisser à gauche : pas pour toi.</li>
        <li>4. Bouton étoile : celui que tu signerais. Une seule étoile par semaine.</li>
      </ol>
      <Button className="mt-6 h-14 w-full rounded-[10px]" onClick={() => { localStorage.setItem(introKey, '1'); setShowIntro(false); }}>Commencer</Button>
    </div>
  </div>, document.body);

  if (starConfirmation) return <section className="mx-auto max-w-xl py-10 text-center">
    <StarRain burst={burst} />
    <Star className="mx-auto h-12 w-12 fill-current text-primary" aria-hidden="true" />
    <h2 role="status" className="mt-5 break-words font-editorial text-3xl">Ton étoile de la semaine : {starConfirmation.artiste}</h2>
    <p className="mt-3 font-ui text-base text-foreground">{starSaving ? 'Enregistrement en cours…' : error ? 'Ton vote n’a pas été enregistré.' : 'Ton choix est enregistré'}</p>
    {!starSaving && !error && endDateLabel && <p className="mt-1 font-ui text-sm text-muted-foreground">Clôture du vote : {endDateLabel}. Les résultats seront visibles après.</p>}
    {errorEl}
    <div className="mt-6 text-left"><Reveal r={starConfirmation} /></div>
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      <Button variant="outline" disabled={starSaving} onClick={() => { setStarConfirmation(null); setPhase('recap'); }}>Changer d'avis</Button>
      <Button disabled={starSaving} onClick={() => { setStarConfirmation(null); setReveal(null); }}>Continuer</Button>
    </div>
  </section>;

  if (reveal && !starConfirmation) return <section className="mx-auto max-w-xl py-6">
    <p className="font-ui text-xs uppercase tracking-[0.2em] text-primary">{swipes[reveal.id]?.direction === 'gauche' ? 'Passé' : 'Aimé'}</p>
    <h2 className="mt-2 break-words font-editorial text-3xl">{reveal.artiste}</h2>
    <div className="mt-5"><Reveal r={reveal} /></div>
    {errorEl}
    <Button className="mt-6 h-12 w-full" onClick={() => setReveal(null)}>Continuer</Button>
  </section>;

  if (phase === 'duels') {
    const pair = duelQueue[0];
    const byId = (id: string) => allRows.find((r) => r.id === id);
    const n = duelsDone.length;
    if (!pair || n >= MAX_DUELS) return <section className="mx-auto max-w-xl py-12 text-center">
      <h2 className="font-editorial text-3xl">Merci, ton classement compte double</h2>
      <Button className="mt-6 h-12" onClick={() => setPhase('recap')}>Retour à ta semaine</Button>
    </section>;
    const [a, b] = [byId(pair[0]), byId(pair[1])];
    const play = async (winner: string | null) => {
      setDuelSaving(true); setError(null);
      const res = await call({ action: 'duel', t: token, a: pair[0], b: pair[1], gagnant_id: winner || '' });
      setDuelSaving(false);
      if (!res.ok && res.data?.error !== 'duel_done') { fail(res, "Ce duel n'a pas pu être enregistré. Réessaie."); return; }
      setDuelsDone((d) => [...d, pairKey(pair[0], pair[1])]);
      setDuelQueue((q) => q.slice(1));
    };
    return <section className="mt-2">
      <div className="flex items-center justify-between font-ui text-sm"><span className="font-semibold">Duel {n + 1} / {MAX_DUELS}</span>{endDateLabel && <span className="text-xs text-muted-foreground">Clôture {endDateLabel}</span>}</div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(n / MAX_DUELS) * 100}%` }} /></div>
      <h2 className="mt-5 font-editorial text-3xl">Lequel tu signes ?</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {[a, b].map((r) => r && <div key={r.id} className="flex flex-col rounded-[10px] border border-border bg-card p-3">
          <p className="break-words font-editorial text-2xl">{r.artiste}</p>
          <p className="mb-3 font-ui text-sm text-muted-foreground">{r.style || r.genre}</p>
          <Player url={r.embed_url || r.lien_ecoute} />
          <Button className="mt-3 h-12 w-full" disabled={duelSaving} onClick={() => play(r.id)}>Je signe celui-ci</Button>
        </div>)}
      </div>
      {errorEl}
      <div className="mt-3 text-center"><Button variant="ghost" className="h-12" disabled={duelSaving} onClick={() => play(null)}>Passer</Button></div>
    </section>;
  }

  if (phase === 'results' && !results) return <section className="py-10">
    <h2 className="font-editorial text-3xl">Mes résultats</h2>
    <p className="mt-4 font-ui text-muted-foreground">Aucun résultat de sélection passée disponible.</p>
    <Button variant="outline" className="mt-6" onClick={() => setPhase('recap')}>Retour à ta semaine</Button>
  </section>;

  if (phase === 'results' && results) {
    const flair = results.myStar && results.winner && results.myStar === results.winner.artist_id;
    const winner = results.winner;
    const maxVotes = Math.max(1, ...results.ranking.map((artist) => artist.stars));
    const myArtist = results.ranking.find((artist) => artist.artist_id === results.myStar);
    return (
      <section className="-mx-4 -mt-3 animate-fade-in overflow-hidden">
        {intro}
        {winner ? <>
          <div className="relative h-[56svh] min-h-[430px] max-h-[620px] overflow-hidden rounded-b-[10px]">
            <Cover r={winner} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-x-0 bottom-0 z-10 p-6 pb-8">
              <div className="results-winner-enter">
                <div className="mb-4 h-px w-14 bg-primary" />
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-primary">Gagnant · Semaine {results.semaine}</p>
                <h2 className="mt-2 font-editorial text-4xl font-semibold text-foreground">{winner.artiste}</h2>
                <p className="mt-1 font-ui text-base text-foreground/80">{[winner.genre, winner.ville].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
            <div className="results-confetti pointer-events-none absolute inset-0 z-20 motion-reduce:hidden" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ left: `${8 + ((i * 17) % 84)}%`, animationDelay: `${(i % 4) * 90}ms` }} />)}
            </div>
          </div>
          <div className="px-4 pb-8 pt-7">
            <p className="font-editorial text-2xl leading-snug text-foreground">{winner.stars} investisseur{winner.stars > 1 ? 's' : ''} sur {results.totalVoters} l'aurai{winner.stars > 1 ? 'ent' : 't'} signé.</p>
            <div className="mt-8 space-y-5" aria-label="Classement des artistes">
              {results.ranking.map((artist) => (
                <div key={artist.artist_id} className="grid grid-cols-[46px_1fr_auto] items-center gap-3">
                  <Cover r={artist} className="h-[46px] w-[46px] !rounded-full" width={120} lazy />
                  <div className="min-w-0">
                    <p className="truncate font-ui text-base font-semibold text-foreground">{artist.artiste}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(artist.stars / maxVotes) * 100}%` }} />
                    </div>
                  </div>
                  <span className="font-ui text-sm tabular-nums text-muted-foreground">{artist.stars} vote{artist.stars > 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
            <div className={`mt-8 border-l-2 px-4 py-2 ${flair ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              <p className="font-ui text-base font-semibold">{flair ? 'Tu avais vu juste !' : results.myStar ? `Ta voix est allée à ${myArtist?.artiste || 'ton artiste'}.` : "Tu n'avais pas voté cette semaine-là."}</p>
            </div>
            <Button className="mt-8 h-14 w-full rounded-[10px] text-base" onClick={() => { localStorage.setItem(resultsKey, '1'); setPhase(closed || allMainDone ? 'recap' : 'main'); }}>
              Découvrir la sélection de la semaine
            </Button>
          </div>
        </> : <div className="px-4 py-12"><p className="font-ui text-muted-foreground">Les résultats ne sont pas encore disponibles.</p></div>}
      </section>
    );
  }

  if ((phase === 'main' || phase === 'bonus') && row) {
    return (
      <section className="mt-2">
        {intro}
        <StarRain burst={burst} />
        {top}
        <SwipeCard key={`${phase}-${row.id}`} row={row} next={deck[index + 1]}
          progress={deck.map((artist, progressIndex) => Boolean(swipes[artist.id]) || progressIndex < index)}
          allowStar requireListen={phase === 'main'} starred={votedId === row.id}
          disabled={closed} canUndo={history.length > 0} initialComment={swipes[row.id]?.commentaire || avisByArtist[row.id] || ''}
          onDecide={(d, s, c, e) => onDecide(row, d, s, c, e)}
          counter={`${listenedCount} / ${totalArtists} artistes écoutés`} closing={endDateLabel} onUndo={undo} onSkipBonus={phase === 'bonus' ? () => setPhase('recap') : undefined} />
        <Prefetch rows={deck.slice(index + 1, index + 3)} />
        {errorEl}
      </section>
    );
  }

  if (phase === 'bonusIntro') {
    return (
      <section className="mt-16 animate-fade-in text-center">
        {intro}
        <p className="font-ui text-xs uppercase tracking-[0.25em] text-primary">Sélection terminée</p>
        <h2 className="mt-4 font-editorial text-3xl">Envie de découvrir {bonus.length} talent{bonus.length > 1 ? 's' : ''} bonus ?</h2>
        <p className="mt-3 font-ui text-sm text-muted-foreground">Pas d'écoute obligatoire : swipe dès que tu veux.</p>
        <div className="mt-8 flex flex-col gap-3">
          <Button className="h-14 rounded-[10px] text-base" onClick={() => { setPhase('bonus'); setIndex(0); }}>Découvrir les bonus</Button>
          <button type="button" className="py-2 font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={() => setPhase('recap')}>Passer</button>
        </div>
      </section>
    );
  }

  if (phase === 'reminder') {
    return (
      <section className="mt-16 animate-fade-in text-center">
        <p className="font-ui text-xs uppercase tracking-[0.25em] text-primary">Sélection terminée</p>
        <h2 className="mt-4 font-editorial text-3xl">Il te reste ton étoile de la semaine</h2>
        <p className="mt-3 font-ui text-base text-muted-foreground">Tu n’as pas encore posé ton vote.</p>
        <div className="mt-8 flex flex-col gap-3">
          {selection.some((artist) => swipes[artist.id]?.direction === 'droite') && <Button variant="outline" className="h-14 rounded-[10px]" onClick={() => { setOnlyLiked(true); setPhase('recap'); }}>Choisir parmi les artistes aimés</Button>}
          {bonus.length > 0 && <Button className="h-14 rounded-[10px] text-base" onClick={() => { setPhase('bonus'); setIndex(0); }}>Voir les bonus</Button>}
          <button type="button" className="py-2 font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={() => setPhase('recap')}>Terminer</button>
        </div>
      </section>
    );
  }

  // Recap: "Ta semaine"
  const all = [...selection, ...bonus];
  const starRow = all.find((r) => r.id === votedId);
  const liked = all.filter((r) => r.id !== votedId && swipes[r.id]?.direction === 'droite');
  const passed = all.filter((r) => r.id !== votedId && swipes[r.id]?.direction === 'gauche');
  // Unseen bonus artists are neither liked nor passed: they stay out of the recap.
  const unseen = selection.filter((r) => r.id !== votedId && !swipes[r.id]);
  const groups = [
    { title: 'Aimés', items: liked },
    { title: 'Passés', items: passed },
    { title: 'Pas encore vus', items: unseen },
  ].filter((g) => g.items.length);
  const editDir = editing ? swipes[editing.id]?.direction : undefined;
  const openSheet = (r: Row) => {
    setEditing(r);
    setShowFiche(false);
    const existing = avisByArtist[r.id] || '';
    setAvisDraft(existing);
    setAvisSavedText(existing);
    setAvisMsg('');
  };
  const saveAvis = async () => {
    if (!editing || busy) return;
    setBusy(true);
    setAvisMsg('Enregistrement…');
    const texte = avisDraft.slice(0, 2000);
    const res = await call({ action: 'avis', t: token, id: editing.id, texte });
    setBusy(false);
    if (res.status === 401) { onUnauthorized(); return; }
    if (res.data?.error === 'selection_changed') { onClosed(); setAvisMsg('La sélection a changé. Recharge la page.'); return; }
    if (!res.ok) { setAvisMsg("L'avis n'a pas pu être enregistré. Réessaie."); return; }
    setAvisSavedText(texte);
    setAvisByArtist((current) => ({ ...current, [editing.id]: texte }));
    setAvisMsg('Avis enregistré');
  };

  const badgeFor = (r: Row) => {
    if (r.id === votedId) return { label: 'Ton étoile', cls: 'bg-primary text-primary-foreground' };
    const d = swipes[r.id]?.direction;
    if (d === 'droite') return { label: 'Aimé', cls: 'border border-primary text-primary bg-background/80' };
    if (d === 'gauche') return { label: 'Passé', cls: 'border border-border text-foreground/80 bg-background/80' };
    return { label: 'Pas vu', cls: 'border border-border text-muted-foreground bg-background/80' };
  };
  const card = (r: Row) => {
    const b = badgeFor(r);
    return (
      <button key={r.id} type="button" onClick={() => openSheet(r)}
        className={`relative aspect-[3/5] overflow-hidden rounded-[10px] border text-left transition-transform active:scale-95 ${r.id === votedId ? 'border-primary' : 'border-border'}`}>
        <Cover r={r} className="h-full w-full" width={400} lazy />
        <span className={`absolute left-2 top-2 rounded-[8px] px-2 py-0.5 font-ui text-[11px] font-semibold ${b.cls}`}>{b.label}</span>
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-2 pt-6">
          <span className="block break-words font-ui text-sm font-semibold leading-4 text-foreground">{r.artiste}</span>
          {r.genre && <span className="mt-1 block break-words font-ui text-xs leading-4 text-foreground/75">{r.genre}</span>}
        </span>
      </button>
    );
  };

  return (
    <section className="mt-2 animate-fade-in">
      {intro}
      <StarRain burst={burst} />
      {top}
      <div className={`rounded-[12px] border px-4 py-3 ${closed ? 'border-border bg-muted/30' : 'border-primary/50 bg-primary/10'}`}>
        {closed ? (
          <p className="font-ui text-base font-semibold text-foreground">La sélection a changé. Recharge la page.</p>
        ) : starRow ? (
          <p className="font-ui text-base text-foreground">Tu as voté pour <span className="font-semibold text-primary">{starRow.artiste}</span> · Modifiable tant que la sélection reste ouverte</p>
        ) : (
          <p className="font-ui text-base text-foreground">Pas d'étoile cette semaine · Tu peux en donner une tant que la sélection reste ouverte en touchant un artiste.</p>
        )}
        {closed && starRow && <p className="mt-1 font-ui text-sm text-foreground/80">Ton étoile : <span className="text-primary">{starRow.artiste}</span></p>}
        {!closed && remainingLabel && <p className="mt-1 font-ui text-sm text-muted-foreground">{endDateLabel} · {remainingLabel}</p>}
      </div>

      {!closed && allSwiped && duelsDone.length < MAX_DUELS && allRows.length > 1 && (
        <div className="mt-4 rounded-[10px] border border-primary/40 p-4">
          <p className="font-editorial text-xl">Duels : lequel tu signes ?</p>
          <p className="mt-1 font-ui text-sm text-muted-foreground">{duelsDone.length} / {MAX_DUELS} duels joués</p>
          <Button className="mt-3 h-12" onClick={() => { setDuelQueue(duelPairs(allRows.map((r) => r.id), seed, duelsDone)); setPhase('duels'); }}>Lancer les duels</Button>
        </div>
      )}
      <h2 className="mt-6 font-editorial text-3xl">Ta semaine</h2>
      <p className="mt-1 font-ui text-sm text-muted-foreground">{liked.length} aimé{liked.length > 1 ? 's' : ''} · {passed.length} passé{passed.length > 1 ? 's' : ''}</p>

      <div className="mt-5">
        {onlyLiked && <Button variant="link" onClick={() => setOnlyLiked(false)}>Voir tous les artistes</Button>}
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">Sélection</p>
        <div className="mt-3 grid grid-cols-3 gap-3">{(onlyLiked ? selection.filter((artist) => swipes[artist.id]?.direction === 'droite') : selection).map(card)}</div>
      </div>
      {bonus.length > 0 && (
        <div className="mt-6">
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">Bonus</p>
          <div className="mt-3 grid grid-cols-3 gap-3">{(onlyLiked ? bonus.filter((artist) => swipes[artist.id]?.direction === 'droite') : bonus).map(card)}</div>
        </div>
      )}
      {errorEl}
      {!closed && (
        <div className="mt-10 text-center">
          <button type="button" disabled={busy} onClick={restart} className="font-ui text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50">Tout recommencer</button>
        </div>
      )}

      {editing && createPortal(
        <div className="fixed inset-0 z-[55] flex flex-col justify-end bg-background/70 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="animate-slide-up mx-auto max-h-[92svh] w-full max-w-[452px] overflow-y-auto rounded-t-[18px] border-t border-border bg-card" onClick={(e) => e.stopPropagation()}>
            <div className="relative">
              <Cover r={editing} interactive className="aspect-[16/10] w-full" />
              <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-foreground/50" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-editorial text-2xl">{editing.artiste}</p>
                <p className="font-ui text-xs text-foreground/75">{[editing.genre, editing.ville].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
            <div className="space-y-4 p-4">
              <Player url={editing.embed_url || editing.lien_ecoute} />
              {closed ? (
                <p className="text-center font-ui text-sm text-muted-foreground">Sélection remplacée · Ton choix : {badgeFor(editing).label}</p>
              ) : (<>
              <div className="grid gap-2">
                {(isSel(editing.id) || bonus.some((b) => b.id === editing.id)) && (
                  <Button disabled={busy || votedId === editing.id} onClick={() => change(editing, 'star')} className="h-12 rounded-[10px]">
                    <Star className="fill-current" aria-hidden="true" /> {votedId === editing.id ? 'Ton étoile est ici' : 'Mettre mon étoile ici'}
                  </Button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" disabled={busy || (editDir === 'droite' && votedId !== editing.id)} onClick={() => change(editing, 'droite')} className="h-12 rounded-[10px]">
                    <Heart className="fill-current" aria-hidden="true" /> J'aime
                  </Button>
                  <Button variant="outline" disabled={busy || editDir === 'gauche'} onClick={() => change(editing, 'gauche')} className="h-12 rounded-[10px]">
                    <X aria-hidden="true" /> Passer
                  </Button>
                </div>
              </div>
              <p className="text-center font-ui text-xs text-muted-foreground">Modifiable tant que la sélection reste ouverte.</p>
              </>)}
              <div className="space-y-2 border-t border-border pt-4">
                <label htmlFor="recap-avis" className="font-ui text-sm font-semibold text-foreground">Ton avis sur {editing.artiste}</label>
                <textarea id="recap-avis" rows={3} maxLength={2000} disabled={closed || busy}
                  className="w-full rounded-[10px] border border-border bg-background p-3 font-ui text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                  placeholder="Ce que tu en penses, en quelques mots…"
                  value={avisDraft}
                  onChange={(e) => { setAvisDraft(e.target.value); setAvisMsg(''); }} />
                {!closed && (
                <div className="flex items-center gap-3">
                  <Button size="sm" variant="outline" className="rounded-[10px]" disabled={busy || avisDraft === avisSavedText} onClick={saveAvis}>
                    Enregistrer
                  </Button>
                  {avisMsg && <p role="status" className="font-ui text-xs text-muted-foreground">{avisMsg}</p>}
                </div>
                )}
              </div>
              {swipes[editing.id] ? <div className="border-t border-border pt-4"><ArtistProfile r={editing} /></div> : <p className="border-t border-border pt-4 font-ui text-xs text-muted-foreground">Les chiffres s'affichent après ton choix.</p>}
              {errorEl}
            </div>
          </div>
        </div>, document.body)}
    </section>
  );
};
