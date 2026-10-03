import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Heart, Info, MessageCircle, Play, RotateCcw, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ArtistProfile, Player, type Row } from './ArtistProfile';

export type Swipe = { artist_id: string; artiste?: string; direction: 'droite' | 'gauche'; secondes_ecoutees: number; commentaire?: string | null };
type CallFn = (payload: Record<string, unknown>) => Promise<{ ok: boolean; status: number; data: any }>;

const LOCK_SECONDS = 20;
const THRESHOLD = 110;

type CardProps = {
  row: Row;
  position: string;
  disabled: boolean;
  canUndo: boolean;
  initialComment: string;
  onDecide: (dir: 'droite' | 'gauche', secs: number, comment: string) => void;
  onUndo: () => void;
};

const SwipeCard = ({ row, position, disabled, canUndo, initialComment, onDecide, onUndo }: CardProps) => {
  const [elapsed, setElapsed] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [exit, setExit] = useState<'droite' | 'gauche' | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState(initialComment);
  const [draft, setDraft] = useState(initialComment);
  const [shake, setShake] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const unlocked = elapsed >= LOCK_SECONDS;

  useEffect(() => {
    const t0 = Date.now();
    const t = setInterval(() => setElapsed((Date.now() - t0) / 1000), 250);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    try { navigator.vibrate?.(40); } catch { /* noop */ }
  }, [unlocked]);

  const bump = () => { setShake(true); setTimeout(() => setShake(false), 450); };

  const decide = (dir: 'droite' | 'gauche') => {
    if (disabled) return;
    if (!unlocked) { bump(); return; }
    setExit(dir);
    setTimeout(() => onDecide(dir, Math.round(elapsed), comment), 260);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (flipped || commenting || exit) return;
    if ((e.target as HTMLElement).closest('button,a,textarea,input,iframe')) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ x: 0, y: 0, active: true });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true });
  };
  const onPointerUp = () => {
    if (!start.current) return;
    start.current = null;
    const { x, y } = drag;
    setDrag({ x: 0, y: 0, active: false });
    if (y < -THRESHOLD && Math.abs(y) > Math.abs(x)) { setDraft(comment); setCommenting(true); return; }
    if (Math.abs(x) > THRESHOLD) decide(x > 0 ? 'droite' : 'gauche');
    else if (Math.abs(x) > 20 && !unlocked) bump();
  };

  const dx = exit ? (exit === 'droite' ? 600 : -600) : unlocked ? drag.x : drag.x * 0.15;
  const dy = exit ? 40 : drag.y < 0 ? drag.y * 0.5 : drag.y * 0.15;
  const rot = dx / 20;
  const rightOpacity = Math.max(0, Math.min(1, dx / THRESHOLD));
  const leftOpacity = Math.max(0, Math.min(1, -dx / THRESHOLD));
  const upOpacity = Math.max(0, Math.min(1, -drag.y / THRESHOLD));
  const progress = Math.min(1, elapsed / LOCK_SECONDS);
  const R = 26, C = 2 * Math.PI * R;
  const remaining = Math.max(0, Math.ceil(LOCK_SECONDS - elapsed));

  return (
    <div className="relative">
      <article
        className={`relative h-[min(720px,calc(100svh-230px))] min-h-[540px] touch-none select-none [perspective:1200px] ${shake ? 'sbr-shake' : ''} ${unlocked ? 'sbr-unlock' : ''}`}
        style={{ transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, transition: drag.active ? 'none' : 'transform 260ms ease-out', opacity: exit ? 0 : 1 }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        aria-label={`${row.artiste} — ${position}`}
      >
        <div className={`grid h-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
          {/* Recto */}
          <div className={`relative col-start-1 row-start-1 flex h-full flex-col overflow-hidden rounded-[10px] border bg-card p-5 [backface-visibility:hidden] md:p-6 ${unlocked ? 'border-primary/50' : 'border-border'} ${flipped ? 'pointer-events-none' : ''}`} aria-hidden={flipped}>
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">{position}</p>
            <header className="mt-3 pr-12">
              <h2 className="break-words font-editorial text-3xl text-foreground md:text-4xl">{row.artiste}</h2>
              <p className="mt-1 font-ui text-sm text-muted-foreground">{[row.genre, row.ville].filter(Boolean).join(' · ')}</p>
            </header>
            <Button type="button" variant="ghost" size="icon-sm" title="Voir la fiche" aria-label={`Voir la fiche de ${row.artiste}`}
              className="absolute right-4 top-4 rounded-[10px] text-muted-foreground hover:text-foreground" onClick={() => setFlipped(true)}>
              <Info aria-hidden="true" />
            </Button>
            <div className="mt-6"><Player url={row.embed_url} autoplay /></div>
            <div className="mt-auto flex flex-col items-center gap-3 pt-6">
              <div className="relative h-16 w-16" aria-live="polite">
                <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden="true">
                  <circle cx="32" cy="32" r={R} fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
                  <circle cx="32" cy="32" r={R} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"
                    strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: 'stroke-dashoffset 250ms linear' }} />
                </svg>
                <span className={`absolute inset-0 flex items-center justify-center ${unlocked ? 'text-primary' : 'text-foreground'}`}>
                  {unlocked ? <Check className="h-6 w-6" aria-hidden="true" /> : <Play className="h-6 w-6" aria-hidden="true" />}
                </span>
              </div>
              <p className="font-ui text-xs text-muted-foreground">
                {unlocked ? 'Swipe : droite pour suivre, gauche pour passer, haut pour commenter' : `Écoute encore ${remaining} s avant de swiper`}
              </p>
              {comment && <p className="line-clamp-2 text-center font-ui text-xs text-primary">💬 {comment}</p>}
            </div>
          </div>
          {/* Verso */}
          <div className={`relative col-start-1 row-start-1 h-full overflow-y-auto rounded-[10px] border border-primary/40 bg-card p-5 [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-6 ${flipped ? '' : 'pointer-events-none'}`} aria-hidden={!flipped}>
            <Button type="button" variant="ghost" size="sm" className="absolute right-3 top-3 rounded-[10px] px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setFlipped(false)} aria-label={`Retour à la carte de ${row.artiste}`}>
              <ArrowLeft aria-hidden="true" /> Retour
            </Button>
            <ArtistProfile r={row} />
          </div>
        </div>

        {/* Gesture badges */}
        <span className="pointer-events-none absolute left-5 top-20 -rotate-12 rounded-[10px] border-2 border-primary px-3 py-1 font-ui text-lg font-bold tracking-[0.2em] text-primary" style={{ opacity: rightOpacity }}>SUIVRE</span>
        <span className="pointer-events-none absolute right-5 top-20 rotate-12 rounded-[10px] border-2 border-muted-foreground px-3 py-1 font-ui text-lg font-bold tracking-[0.1em] text-muted-foreground" style={{ opacity: leftOpacity }}>PAS POUR MOI</span>
        <span className="pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 rounded-[10px] border-2 border-foreground/70 px-3 py-1 font-ui text-sm font-bold tracking-[0.15em] text-foreground" style={{ opacity: upOpacity }}>COMMENTER</span>

        {commenting && (
          <div className="absolute inset-0 z-10 flex flex-col justify-end rounded-[10px] bg-background/90 p-5 backdrop-blur-sm">
            <label htmlFor={`c-${row.id}`} className="font-editorial text-2xl text-foreground">Ton avis sur {row.artiste}</label>
            <textarea id={`c-${row.id}`} autoFocus rows={5} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)}
              className="mt-4 w-full resize-none rounded-[10px] border border-input bg-background p-3 font-ui text-sm text-foreground" />
            <div className="mt-3 flex gap-2">
              <Button variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => setCommenting(false)}>Annuler</Button>
              <Button className="h-12 flex-1 rounded-[10px]" onClick={() => { setComment(draft.trim()); setCommenting(false); }}>Enregistrer</Button>
            </div>
          </div>
        )}
      </article>

      <div className="mt-5 flex items-center justify-center gap-4">
        <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-full text-muted-foreground" disabled={!canUndo || disabled} onClick={onUndo} aria-label="Revenir à la carte précédente" title="Annuler">
          <RotateCcw aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" className="h-16 w-16 rounded-full" disabled={disabled || !unlocked} onClick={() => decide('gauche')} aria-label="Pas pour moi">
          <X className="h-7 w-7" aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" className="h-12 w-12 rounded-full" disabled={disabled} onClick={() => { setDraft(comment); setCommenting(true); }} aria-label="Commenter">
          <MessageCircle aria-hidden="true" />
        </Button>
        <Button type="button" size="icon" className="h-16 w-16 rounded-full" disabled={disabled || !unlocked} onClick={() => decide('droite')} aria-label="Je suivrais">
          <Heart className="h-7 w-7" aria-hidden="true" />
        </Button>
        <span className="h-11 w-11" aria-hidden="true" />
      </div>
    </div>
  );
};

type Phase = 'main' | 'final' | 'bonus' | 'done' | 'summary';

type FlowProps = {
  call: CallFn;
  token: string;
  selection: Row[];
  bonus: Row[];
  votedId: string | null;
  initialSwipes: Swipe[];
  initialAvis: Record<string, string>;
  closed: boolean;
  onVoted: (id: string) => void;
  onClosed: () => void;
  onUnauthorized: () => void;
};

export const SwipeFlow = ({ call, token, selection, bonus, votedId, initialSwipes, initialAvis, closed, onVoted, onClosed, onUnauthorized }: FlowProps) => {
  const [swipes, setSwipes] = useState<Record<string, Swipe>>(() => Object.fromEntries(initialSwipes.map((s) => [s.artist_id, s])));
  const allMainDone = selection.every((r) => swipes[r.id]);
  const [phase, setPhase] = useState<Phase>(() => (closed || (votedId && allMainDone) ? 'summary' : allMainDone && selection.length ? 'final' : 'main'));
  const [index, setIndex] = useState(() => Math.max(0, selection.findIndex((r) => !swipes[r.id])));
  const [history, setHistory] = useState<{ phase: 'main' | 'bonus'; index: number; id: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [votePending, setVotePending] = useState<string | null>(null);

  const deck = phase === 'bonus' ? bonus : selection;
  const row = deck[index];

  const advance = (p: 'main' | 'bonus', i: number) => {
    const list = p === 'main' ? selection : bonus;
    if (i + 1 < list.length) { setPhase(p); setIndex(i + 1); return; }
    if (p === 'main') setPhase('final');
    else setPhase('done');
  };

  const onDecide = async (r: Row, dir: 'droite' | 'gauche', secs: number, comment: string) => {
    const p = phase as 'main' | 'bonus';
    const i = index;
    const prev = swipes[r.id];
    setError(null);
    setSwipes((s) => ({ ...s, [r.id]: { artist_id: r.id, artiste: r.artiste, direction: dir, secondes_ecoutees: secs, commentaire: comment || null } }));
    setHistory((h) => [...h, { phase: p, index: i, id: r.id }]);
    advance(p, i);
    const res = await call({ action: 'swipe', t: token, id: r.id, direction: dir, secondes: secs, commentaire: comment });
    if (res.status === 401) { onUnauthorized(); return; }
    if (!res.ok) {
      console.error('swipe save failed', { status: res.status, error: res.data });
      if (res.data?.error === 'closed') onClosed();
      setError(res.data?.error === 'closed' ? 'Vote clôturé, résultats lundi.' : "Ton swipe n'a pas pu être enregistré. Réessaie.");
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
    if (res.status === 401) onUnauthorized();
  };

  const liked = useMemo(() => selection.filter((r) => swipes[r.id]?.direction === 'droite'), [selection, swipes]);
  const candidates = liked.length ? liked : selection;

  const vote = async (r: Row) => {
    setError(null); setVotePending(r.id);
    const res = await call({ action: 'vote', t: token, id: r.id });
    setVotePending(null);
    if (res.status === 401) { onUnauthorized(); return; }
    if (res.data?.error === 'closed') { onClosed(); setError('Vote clôturé, résultats lundi.'); return; }
    if (!res.ok) { setError("Le vote n'a pas pu être enregistré. Réessaie."); return; }
    onVoted(r.id);
  };

  const restart = () => { setHistory([]); setIndex(0); setPhase('main'); setError(null); };
  const nameOf = (id: string) => [...selection, ...bonus].find((r) => r.id === id)?.artiste || id;

  const errorEl = error && <p role="alert" className="mt-4 text-center font-ui text-sm text-destructive">{error}</p>;

  if ((phase === 'main' || phase === 'bonus') && row) {
    return (
      <section className="mt-6">
        {phase === 'bonus' && <h2 className="mb-4 font-editorial text-2xl">Bonus : {bonus.length} talents de notre radar</h2>}
        <SwipeCard key={`${phase}-${row.id}`} row={row} position={`${phase === 'bonus' ? 'Bonus' : 'Sélection'} · ${index + 1}/${deck.length}`}
          disabled={closed} canUndo={history.length > 0} initialComment={swipes[row.id]?.commentaire || initialAvis[row.id] || ''}
          onDecide={(d, s, c) => onDecide(row, d, s, c)} onUndo={undo} />
        {errorEl}
      </section>
    );
  }

  if (phase === 'final') {
    return (
      <section className="mt-8">
        <h2 className="font-editorial text-3xl leading-tight">Parmi ceux que tu as aimés, lequel tu signerais ?</h2>
        <p className="mt-2 font-ui text-sm text-muted-foreground">Un seul choix : c'est ton vote de la semaine, modifiable jusqu'à la clôture.</p>
        <div className="mt-6 space-y-3">
          {candidates.map((r) => {
            const mine = votedId === r.id;
            return (
              <button key={r.id} type="button" disabled={closed || votePending !== null} onClick={() => vote(r)}
                className={`flex w-full items-center justify-between gap-4 rounded-[10px] border p-5 text-left transition-colors disabled:opacity-60 ${mine ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary'}`}>
                <span>
                  <span className="block font-editorial text-2xl">{r.artiste}</span>
                  <span className={`block font-ui text-sm ${mine ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{[r.genre, r.ville].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="font-ui text-sm">{votePending === r.id ? '…' : mine ? 'Mon choix ✓' : 'Je signerais'}</span>
              </button>
            );
          })}
        </div>
        {errorEl}
        <div className="mt-8 flex flex-wrap gap-3">
          {history.length > 0 && <Button variant="ghost" className="h-12 rounded-[10px]" onClick={undo}><RotateCcw aria-hidden="true" /> Revenir</Button>}
          <Button className="h-12 flex-1 rounded-[10px]" disabled={!votedId}
            onClick={() => (bonus.length ? (setPhase('bonus'), setIndex(0)) : setPhase('done'))}>
            {bonus.length ? 'Continuer vers le bonus' : 'Terminer'}
          </Button>
        </div>
      </section>
    );
  }

  if (phase === 'done') {
    return (
      <section className="mt-16 text-center">
        <h2 className="font-editorial text-4xl">Merci !</h2>
        <p className="mt-3 font-ui text-muted-foreground">Résultats lundi.</p>
        <Button variant="outline" className="mt-8 h-12 rounded-[10px]" onClick={() => setPhase('summary')}>Voir mon récap</Button>
      </section>
    );
  }

  const list = (rows: Row[]) => rows.filter((r) => swipes[r.id]).map((r) => {
    const s = swipes[r.id];
    return (
      <li key={r.id} className="rounded-[10px] border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-editorial text-lg">{r.artiste}</span>
          <span className={`rounded-[10px] border px-2 py-1 font-ui text-xs ${s.direction === 'droite' ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
            {s.direction === 'droite' ? '♥ Suivi' : '✕ Pas pour moi'}
          </span>
        </div>
        <p className="mt-1 font-ui text-xs text-muted-foreground">{s.secondes_ecoutees} s d'écoute</p>
        {s.commentaire && <p className="mt-2 font-ui text-sm text-foreground/90">💬 {s.commentaire}</p>}
      </li>
    );
  });

  return (
    <section className="mt-8">
      <div className="rounded-[10px] border border-primary/50 bg-primary/10 p-5">
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">Mon vote</p>
        <p className="mt-2 font-editorial text-2xl text-primary">{votedId ? nameOf(votedId) : 'Pas encore voté'}</p>
      </div>
      <h3 className="mt-8 font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">Mes swipes · sélection</h3>
      <ul className="mt-3 space-y-2">{list(selection)}</ul>
      {bonus.some((r) => swipes[r.id]) && (
        <>
          <h3 className="mt-8 font-ui text-xs uppercase tracking-[0.2em] text-muted-foreground">Mes swipes · bonus</h3>
          <ul className="mt-3 space-y-2">{list(bonus)}</ul>
        </>
      )}
      {errorEl}
      {!closed && <Button className="mt-8 h-12 w-full rounded-[10px]" onClick={restart}>Recommencer</Button>}
    </section>
  );
};
