import { useEffect, useRef, useState } from 'react';

type Playback = { playing: boolean };
type Controller = { addListener: (event: string, listener: (event: { data: { isPaused?: boolean; isBuffering?: boolean } }) => void) => void; destroy: () => void };
type SpotifyAPI = { createController: (element: HTMLElement, options: { uri: string; height: number }, callback: (controller: Controller) => void) => void };
declare global { interface Window { onSpotifyIframeApiReady?: (api: SpotifyAPI) => void } }

let apiPromise: Promise<SpotifyAPI> | undefined;
const loadAPI = () => {
  if (!apiPromise) apiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => { apiPromise = undefined; script.remove(); reject(new Error('spotify_unavailable')); };
    document.head.appendChild(script);
  });
  return apiPromise;
};

export const SpotifyPlayer = ({ url, onPlayback }: { url: string; onPlayback: (state: Playback) => void }) => {
  const host = useRef<HTMLDivElement>(null);
  const callback = useRef(onPlayback);
  callback.current = onPlayback;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let controller: Controller | undefined;
    const parts = new URL(url).pathname.split('/').filter((part) => part && part !== 'embed' && !part.startsWith('intl-'));
    loadAPI().then((api) => {
      if (cancelled || !host.current) return;
      api.createController(host.current, { uri: `spotify:${parts.join(':')}`, height: 152 }, (created) => {
        if (cancelled) { created.destroy(); return; }
        controller = created;
        created.addListener('playback_started', () => callback.current({ playing: true }));
        created.addListener('playback_update', ({ data }) => callback.current({ playing: data.isPaused === false && !data.isBuffering }));
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; controller?.destroy(); };
  }, [url]);
  return <div className="min-h-[152px] w-full overflow-hidden rounded-[10px] bg-muted/30">
    <div ref={host} />
    {failed && <p role="alert" className="p-4 font-ui text-sm text-muted-foreground">Lecteur Spotify indisponible. Réessaie en rechargeant la page.</p>}
  </div>;
};