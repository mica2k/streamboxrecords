import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, MessageCircle, Play, RotateCcw, X, Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LINKS, Player, formatCompact, statusClass, type Row } from './ArtistProfile';

export type Swipe = { artist_id: string; artiste?: string; direction: 'droite' | 'gauche'; secondes_ecoutees: number; commentaire?: string | null };
type CallFn = (payload: Record<string, unknown>) => Promise<{ ok: boolean; status: number; data: any }>;

const LOCK_SECONDS = 20;
const THRESHOLD = 110;

/** Artist visual: explicit image column, else YouTube thumbnail, else Spotify oEmbed cover. */
const imageCache: Record<string, string> = {};
const useArtistImage = (r: Row) => {
  const direct = r.image || r.photo || '';
  const url = r.embed_url || r.lien_ecoute || '';
  const yt = url.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/)?.[1];
  const [img, setImg] = useState<string>(direct || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : imageCache[url] || ''));
  useEffect(() => {
    if (img || !/open\.spotify\.com/.test(url)) return;
    const open = url.replace('/embed/', '/').split('?')[0];
    fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(open)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => { if (d?.thumbnail_url) { imageCache[url] = d.thumbnail_url; setImg(d.thumbnail_url); } })
      .catch(() => { /* fallback visual stays */ });
  }, [url, img]);
  return img;
};

export const Cover = ({ r, className = '' }: { r: Row; className?: string }) => {
  const img = useArtistImage(r);
  return (
    <div className={`relative overflow-hidden bg-muted ${className}`}>
      {img ? <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        : <span className="absolute inset-0 flex items-center justify-center font-editorial text-7xl text-muted-foreground/40">{(r.artiste || '?').slice(0, 1)}</span>}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
    </div>
  );
};

type CardProps = {
  row: Row;
  next?: Row;
  disabled: boolean;
  canUndo: boolean;
  initialComment: string;
  allowStar: boolean;
  onDecide: (dir: Dir, secs: number, comment: string) => void;
  onUndo: () => void;
};
export type Dir = 'droite' | 'gauche' | 'star';

const label = 'font-ui text-xs uppercase tracking-[0.15em] text-muted-foreground';

const SwipeCard = ({ row, next, disabled, canUndo, initialComment, allowStar, onDecide, onUndo }: CardProps) => {
  const [elapsed, setElapsed] = useState(0);
  const [drag, setDrag] = useState({ x: 0, active: false });
  const [exit, setExit] = useState<Dir | null>(null);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState(initialComment);
  const [draft, setDraft] = useState(initialComment);
  const [shake, setShake] = useState(false);
  const start = useRef<{ x: number; y: number; id: number; horizontal: boolean | null } | null>(null);
  const unlocked = elapsed >= LOCK_SECONDS;

  useEffect(() => {
    const t0 = Date.now();
    const t = setInterval(() => setElapsed((Date.now() - t0) / 1000), 250);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (unlocked) { try { navigator.vibrate?.(40); } catch { /* noop */ } } }, [unlocked]);

  const bump = () => { setShake(true); setTimeout(() => setShake(false), 450); };
  const decide = (dir: Dir) => {
    if (disabled) return;
    if (!unlocked) { bump(); return; }
    try { navigator.vibrate?.(dir === 'star' ? [20, 40, 20] : 15); } catch { /* noop */ }
    setExit(dir);
    setTimeout(() => onDecide(dir, Math.round(elapsed), comment), dir === 'star' ? 420 : 260);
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
    if (s.horizontal) setDrag({ x: dx, active: true });
  };
  const onPointerUp = () => {
    const s = start.current;
    start.current = null;
    if (!s?.horizontal) return;
    const x = drag.x;
    setDrag({ x: 0, active: false });
    if (Math.abs(x) > THRESHOLD) decide(x > 0 ? 'droite' : 'gauche');
    else if (Math.abs(x) > 20 && !unlocked) bump();
  };

  const dx = exit === 'droite' ? 700 : exit === 'gauche' ? -700 : exit ? 0 : unlocked ? drag.x : drag.x * 0.15;
  const dy = exit === 'star' ? -1000 : 0;
  const rot = dx / 22;
  const likeOpacity = Math.max(0, Math.min(1, dx / THRESHOLD));
  const passOpacity = Math.max(0, Math.min(1, -dx / THRESHOLD));
  const progress = Math.min(1, elapsed / LOCK_SECONDS);
  const R = 20, C = 2 * Math.PI * R;
  const remaining = Math.max(0, Math.ceil(LOCK_SECONDS - elapsed));

  const links = LINKS.filter((l) => /^https?:\/\//.test(row[l.key] || ''));
  const stats = [
    ['Auditeurs Spotify', formatCompact(row.auditeurs_spotify || '')],
    ['Abonnés Instagram', formatCompact(row.abonnes_instagram || '')],
    ['Score SBR', row.score ? `${row.score}/100` : ''],
  ].filter(([, v]) => v);
  const facts = (row.faits_marquants || '').split('·').map((f) => f.trim()).filter(Boolean);
  const help = (row.sbr_aide || '').split('·').map((f) => f.trim()).filter(Boolean);
  const cardH = 'h-[calc(100svh-120px)] min-h-[560px] max-h-[860px]';

  return (
    <div className={`relative ${cardH}`}>
      {/* Next card peeking behind */}
      {next && (
        <div className="absolute inset-x-3 top-3 bottom-0 translate-y-3 overflow-hidden rounded-[18px] border border-border bg-card opacity-70 shadow-xl" aria-hidden="true">
          <Cover r={next} className="h-[46%]" />
        </div>
      )}
      <article
        className={`absolute inset-0 flex flex-col overflow-hidden rounded-[18px] border bg-card shadow-2xl ${unlocked ? 'border-primary/50' : 'border-border'} ${shake ? 'sbr-shake' : ''} ${unlocked ? 'sbr-unlock' : ''}`}
        style={{ transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, transition: drag.active ? 'none' : `transform ${exit === 'star' ? 420 : 260}ms ease-out, opacity ${exit === 'star' ? 420 : 260}ms`, opacity: exit ? 0 : 1, touchAction: 'pan-y' }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        aria-label={row.artiste}
      >
        <div className="flex-1 overflow-y-auto overscroll-contain pb-28">
          <div className="relative">
            <Cover r={row} className="aspect-[4/5] max-h-[52svh] w-full" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              {row.statut && <span className={`mb-2 inline-block rounded-[10px] border px-2 py-1 font-ui text-xs backdrop-blur-sm ${statusClass(row.statut)}`}>{row.statut}</span>}
              <h2 className="break-words font-editorial text-4xl leading-none text-foreground">{row.artiste}</h2>
              <p className="mt-2 font-ui text-sm text-foreground/80">{[row.genre, row.ville].filter(Boolean).join(' · ')}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 pt-4">
            <div className="min-w-0 flex-1"><Player url={row.embed_url} autoplay /></div>
            <div className="relative h-12 w-12 shrink-0" title={unlocked ? 'Libéré' : `Encore ${remaining} s`}>
              <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r={R} fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
                <circle cx="24" cy="24" r={R} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: 'stroke-dashoffset 250ms linear' }} />
              </svg>
              <span className={`absolute inset-0 flex items-center justify-center ${unlocked ? 'text-primary' : 'text-foreground'}`}>
                {unlocked ? <Check className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
              </span>
            </div>
          </div>
          <p className="px-4 pt-2 font-ui text-xs text-muted-foreground" aria-live="polite">
            {unlocked ? (allowStar ? 'Glisse à droite pour suivre, à gauche pour passer, ⭐ si tu le signerais.' : 'Glisse à droite pour suivre, à gauche pour passer.') : `Écoute encore ${remaining} s avant de voter`}
          </p>
          {comment && <p className="px-4 pt-2 font-ui text-xs text-primary">💬 {comment}</p>}

          <div className="space-y-6 px-4 pt-6">
            {stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-2">
                {stats.map(([k, v]) => (
                  <div key={k} className="min-w-0 rounded-[10px] border border-border bg-muted/30 px-2 py-3 text-center">
                    <dd className="break-words font-editorial text-xl text-foreground">{v}</dd>
                    <dt className="mt-1 font-ui text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{k}</dt>
                  </div>
                ))}
              </dl>
            )}
            {(row.dernier_titre || row.style) && (
              <div className="grid grid-cols-2 gap-4">
                {row.dernier_titre && <div><p className={label}>Dernier titre</p><p className="mt-1 font-ui text-sm text-foreground">{row.dernier_titre}</p></div>}
                {row.style && <div><p className={label}>Style</p><p className="mt-1 font-ui text-sm text-foreground">{row.style}</p></div>}
              </div>
            )}
            {facts.length > 0 && (
              <div><p className={label}>Faits marquants</p>
                <ul className="mt-2 flex flex-wrap gap-2">{facts.map((f) => <li key={f} className="rounded-[10px] border border-border bg-muted/30 px-3 py-1.5 font-ui text-xs text-foreground/90">{f}</li>)}</ul>
              </div>
            )}
            {row.angle && <div><p className={label}>Pourquoi SBR</p><p className="mt-2 font-ui text-sm leading-relaxed text-foreground/90">{row.angle}</p></div>}
            {help.length > 0 && (
              <div><p className={label}>Comment SBR peut aider</p>
                <ul className="mt-2 space-y-2 font-ui text-sm text-foreground/90">{help.map((i) => <li key={i} className="flex gap-2 before:mt-[0.55em] before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-primary">{i}</li>)}</ul>
              </div>
            )}
            {links.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {links.map(({ key, label: l, Icon }) => (
                  <a key={key} href={row[key]} target="_blank" rel="noopener noreferrer" aria-label={`${l} — ${row.artiste}`} title={l}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
            {row.detecte_via && <p className="font-ui text-xs text-muted-foreground">Détecté via {row.detecte_via}</p>}
          </div>
        </div>

        {/* Gesture badges */}
        <span className="pointer-events-none absolute left-5 top-8 -rotate-12 rounded-[10px] border-[3px] border-primary px-3 py-1 font-ui text-2xl font-bold tracking-[0.2em] text-primary" style={{ opacity: likeOpacity }}>SUIVRE</span>
        <span className="pointer-events-none absolute right-5 top-8 rotate-12 rounded-[10px] border-[3px] border-muted-foreground px-3 py-1 font-ui text-2xl font-bold tracking-[0.2em] text-muted-foreground" style={{ opacity: passOpacity }}>PASSER</span>

        {/* Fixed action bar */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-3 bg-gradient-to-t from-card via-card/95 to-transparent pb-5 pt-8">
          <Button type="button" variant="ghost" size="icon" className="h-10 w-10 rounded-full text-muted-foreground" disabled={!canUndo || disabled} onClick={onUndo} aria-label="Revenir à la carte précédente" title="Annuler">
            <RotateCcw aria-hidden="true" />
          </Button>
          <button type="button" disabled={disabled || !unlocked} onClick={() => decide('gauche')} aria-label="Passer"
            className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-muted-foreground/60 bg-background text-muted-foreground shadow-lg transition-transform active:scale-90 disabled:opacity-35">
            <X className="h-8 w-8" aria-hidden="true" />
          </button>
          <button type="button" disabled={disabled || !unlocked || !allowStar} onClick={() => decide('star')} aria-label="Je le signerais (super like)" title="Je le signerais"
            className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary bg-background text-primary shadow-[0_0_30px_-6px_hsl(var(--primary)/0.7)] transition-transform active:scale-90 disabled:opacity-35">
            <Star className="h-10 w-10 fill-current" aria-hidden="true" />
          </button>
          <button type="button" disabled={disabled || !unlocked} onClick={() => decide('droite')} aria-label="Je suivrais"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-90 disabled:opacity-35">
            <Heart className="h-8 w-8 fill-current" aria-hidden="true" />
          </button>
          <button type="button" disabled={disabled || !unlocked} onClick={() => { setDraft(comment); setCommenting(true); }} aria-label="Commenter"
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-primary/50 bg-background text-primary/80 shadow-lg transition-transform active:scale-90 disabled:opacity-35">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {commenting && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end bg-background/70 backdrop-blur-sm" onClick={() => setCommenting(false)}>
            <div className="animate-slide-up rounded-t-[18px] border-t border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/40" />
              <label htmlFor={`c-${row.id}`} className="font-editorial text-2xl text-foreground">Ton avis sur {row.artiste}</label>
              <textarea id={`c-${row.id}`} autoFocus rows={4} maxLength={2000} value={draft} onChange={(e) => setDraft(e.target.value)}
                className="mt-4 w-full resize-none rounded-[10px] border border-input bg-background p-3 font-ui text-sm text-foreground" />
              <div className="mt-3 flex gap-2">
                <Button variant="outline" className="h-12 flex-1 rounded-[10px]" onClick={() => setCommenting(false)}>Annuler</Button>
                <Button className="h-12 flex-1 rounded-[10px]" onClick={() => { setComment(draft.trim()); setCommenting(false); }}>Enregistrer</Button>
              </div>
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

