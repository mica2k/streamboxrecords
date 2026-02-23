import { useState, useEffect } from 'react';

const CustomCursor = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [isCoarse, setIsCoarse] = useState(true);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    setIsCoarse(coarse);
    if (coarse) return;

    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, [role="button"], input, textarea, select')) {
        setHovering(true);
      }
    };

    const onOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null;
      if (!related || !related.closest('a, button, [role="button"], input, textarea, select')) {
        setHovering(false);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mouseout', onOut, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);

  if (isCoarse) return null;

  return (
    <div
      className="fixed pointer-events-none z-[99999]"
      style={{ left: pos.x, top: pos.y, transform: 'translate(-50%, -50%)' }}
    >
      <div className={`transition-transform duration-200 ${hovering ? 'scale-[1.4]' : 'scale-100'}`}>
        <svg width="24" height="24" viewBox="0 0 24 24" className="animate-cursor-spin" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#0D0D0D" stroke="#1a1a1a" strokeWidth="0.5" />
          <circle cx="12" cy="12" r="9" fill="none" stroke="#2a2a2a" strokeWidth="0.4" />
          <circle cx="12" cy="12" r="7" fill="none" stroke="#2a2a2a" strokeWidth="0.4" />
          <circle cx="12" cy="12" r="5" fill="none" stroke="#2a2a2a" strokeWidth="0.4" />
          <circle cx="12" cy="12" r="3" fill="#C9A84C" />
          <text x="12" y="13.5" textAnchor="middle" fill="white" fontSize="3" fontFamily="Inter, sans-serif" fontWeight="700">SBR</text>
        </svg>
        {hovering && (
          <svg
            width="14" height="14" viewBox="0 0 14 14"
            className="absolute -top-1 -right-2"
            style={{ transform: 'rotate(45deg)' }}
            aria-hidden="true"
          >
            <line x1="2" y1="14" x2="10" y2="4" stroke="#C9A84C" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="10" cy="4" r="1.5" fill="none" stroke="#C9A84C" strokeWidth="1" />
          </svg>
        )}
      </div>
    </div>
  );
};

export default CustomCursor;
