import { Instagram, Youtube, Music2, Apple, Disc3 } from 'lucide-react';
import { SpotifyPlayer } from './SpotifyPlayer';

export type Row = Record<string, string>;

export const LINKS: { key: string; label: string; Icon: typeof Music2 }[] = [
  { key: 'spotify', label: 'Spotify', Icon: Disc3 },
  { key: 'apple_music', label: 'Apple Music', Icon: Apple },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'tiktok', label: 'TikTok', Icon: Music2 },
];

export const formatCompact = (value: string) => {
  const cleaned = value.trim();
  if (!cleaned) return '';
  if (/[a-zA-Z]/.test(cleaned)) return cleaned;
  const numeric = Number(cleaned.replace(/[\s.]/g, '').replace(',', '.'));
  if (!Number.isFinite(numeric)) return cleaned;
  return new Intl.NumberFormat('fr-BE', { notation: 'compact', maximumFractionDigits: 1 }).format(numeric);
};

export const statusClass = (status: string) => {
  const normalized = status.trim().toLocaleLowerCase('fr');
  if (normalized.includes('libre')) return 'border-[hsl(var(--status-free)/0.55)] bg-[hsl(var(--status-free)/0.12)] text-[hsl(var(--status-free))]';
  if (normalized.includes('à vérifier') || normalized.includes('a verifier')) return 'border-[hsl(var(--status-check)/0.55)] bg-[hsl(var(--status-check)/0.12)] text-[hsl(var(--status-check))]';
  if (normalized.includes('signé sbr') || normalized.includes('signe sbr')) return 'border-[hsl(var(--status-signed)/0.55)] bg-[hsl(var(--status-signed)/0.12)] text-[hsl(var(--status-signed))]';
  return 'border-border bg-muted/40 text-muted-foreground';
};

export const statusLabel = (status: string) => {
  const normalized = status.trim().toLocaleLowerCase('fr');
  if (normalized.includes('libre')) return 'Sans label · signable';
  if (normalized.includes('à vérifier') || normalized.includes('a verifier')) return 'Label possible · on vérifie';
  if (normalized.includes('signé sbr') || normalized.includes('signe sbr')) return 'Signé SBR';
  return status;
};

const withAutoplay = (url: string) => {
  try {
    const u = new URL(url);
    u.searchParams.set('autoplay', '1');
    return u.toString();
  } catch { return url; }
};

/** Convert public Spotify / Apple Music / YouTube page links to embeddable URLs (pages refuse to load in iframes). */
export const toEmbed = (raw: string): string => {
  try {
    const u = new URL(raw);
    const h = u.hostname;
    if (h === 'open.spotify.com') {
      const parts = u.pathname.split('/').filter((p) => p && !/^intl-/.test(p) && p !== 'embed');
      return `https://open.spotify.com/embed/${parts.join('/')}`;
    }
    if (h === 'music.apple.com') return `https://embed.music.apple.com${u.pathname}${u.search}`;
    if (/(^|\.)youtube\.com$/.test(h) && u.pathname === '/watch' && u.searchParams.get('v')) return `https://www.youtube.com/embed/${u.searchParams.get('v')}`;
    if (h === 'youtu.be') return `https://www.youtube.com/embed${u.pathname}`;
    return raw;
  } catch { return raw; }
};

export const Player = ({ url: rawUrl, autoplay = false, onPlayback }: { url: string; autoplay?: boolean; onPlayback?: (state: { playing: boolean }) => void }) => {
  if (!rawUrl || !/^https:\/\//.test(rawUrl)) return null;
  const url = toEmbed(rawUrl);
  const allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  const src = autoplay ? withAutoplay(url) : url;
  if (onPlayback && new URL(url).hostname === 'open.spotify.com') return <SpotifyPlayer url={url} onPlayback={onPlayback} />;
  if (/youtube\.com|youtu\.be/.test(url)) {
    return (
      <div className="relative w-full overflow-hidden rounded-[10px] bg-muted/30" style={{ aspectRatio: '16 / 9' }}>
        <iframe src={src} title="Lecteur" className="absolute inset-0 h-full w-full" loading={autoplay ? 'eager' : 'lazy'} allow={allow} allowFullScreen />
      </div>
    );
  }
  const h = /music\.apple\.com/.test(url) ? 175 : 152;
  return (
    <div className="w-full overflow-hidden rounded-[10px] bg-muted/30" style={{ height: h }}>
      <iframe src={src} title="Lecteur" height={h} className="block h-full w-full border-0" loading={autoplay ? 'eager' : 'lazy'} allow={allow} />
    </div>
  );
};

/** Back side of an artist card: stats, status, facts, why SBR, how SBR helps, socials. */
export const ArtistProfile = ({ r }: { r: Row }) => {
  const links = LINKS.filter((l) => /^https?:\/\//.test(r[l.key] || ''));
  const stats = [
    ['Auditeurs Spotify', formatCompact(r.auditeurs_spotify || '')],
    ['Abonnés Instagram', formatCompact(r.abonnes_instagram || '')],
    ['Score SBR', r.score ? `${r.score}/100` : ''],
  ].filter(([, value]) => value);
  const facts = (r.faits_marquants || '').split('·').map((f) => f.trim()).filter(Boolean);
  const sbrHelp = (r.sbr_aide || '').split('·').map((i) => i.trim()).filter(Boolean);
  const label = 'font-ui text-xs uppercase tracking-[0.15em] text-muted-foreground';
  return (
    <>
      <div className="pr-20">
        <p className={label}>Fiche artiste</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h3 className="break-words font-editorial text-2xl text-foreground">{r.artiste}</h3>
          {r.statut && <span className={`rounded-[10px] border px-2 py-1 font-ui text-xs ${statusClass(r.statut)}`}>{r.statut}</span>}
        </div>
      </div>
      {stats.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-2 font-ui text-sm sm:grid-cols-3">
          {stats.map(([k, v]) => (
            <div key={k} className="min-w-0 rounded-[10px] border border-border bg-muted/30 px-3 py-3">
              <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{k}</dt>
              <dd className="mt-2 break-words font-editorial text-xl text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {(r.dernier_titre || r.style) && (
        <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          {r.dernier_titre && <div><p className={label}>Dernier titre</p><p className="mt-1 font-ui text-sm text-foreground">{r.dernier_titre}</p></div>}
          {r.style && <div><p className={label}>Style</p><p className="mt-1 font-ui text-sm text-foreground">{r.style}</p></div>}
        </div>
      )}
      {facts.length > 0 && (
        <div className="mt-5">
          <p className={label}>Faits marquants</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {facts.map((f) => <li key={f} className="rounded-[10px] border border-border bg-muted/30 px-3 py-1.5 font-ui text-xs text-foreground/90">{f}</li>)}
          </ul>
        </div>
      )}
      {r.angle && <div className="mt-5"><p className={label}>Pourquoi SBR</p><p className="mt-2 font-ui text-sm leading-relaxed text-foreground/90">{r.angle}</p></div>}
      {sbrHelp.length > 0 && (
        <div className="mt-5">
          <p className={label}>Comment SBR peut aider</p>
          <ul className="mt-2 space-y-2 font-ui text-sm text-foreground/90">
            {sbrHelp.map((i) => <li key={i} className="flex gap-2 before:mt-[0.55em] before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-primary">{i}</li>)}
          </ul>
        </div>
      )}
      {r.detecte_via && <p className="mt-4 font-ui text-xs text-muted-foreground">Détecté via {r.detecte_via}</p>}
      {links.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
          {links.map(({ key, label: l, Icon }) => (
            <a key={key} href={r[key]} target="_blank" rel="noopener noreferrer" aria-label={`${l} — ${r.artiste}`} title={l}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-muted-foreground hover:border-primary hover:text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </>
  );
};
