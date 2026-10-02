import { useEffect, useState } from 'react';

/** Re-renders every 30 s and returns ms remaining until `iso` (null if unknown). */
export function useRemaining(iso: string | null | undefined) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  return iso ? new Date(iso).getTime() - now : null;
}

export function fmtRemaining(ms: number) {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), min = m % 60;
  if (d > 0) return `${d} j ${h} h`;
  if (h > 0) return `${h} h ${min} min`;
  return `${min} min`;
}
