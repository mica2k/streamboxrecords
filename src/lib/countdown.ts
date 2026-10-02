import { useEffect, useState } from 'react';

/** Re-renders every second and returns ms remaining until `iso` (null if unknown). */
export function useRemaining(iso: string | null | undefined) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return iso ? new Date(iso).getTime() - now : null;
}

export function fmtRemaining(ms: number, seconds = false) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  if (seconds) return `${d > 0 ? `${d} j ` : ''}${p(h)} h ${p(m)} min ${p(sec)} s`;
  if (d > 0) return `${d} j ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min`;
}
