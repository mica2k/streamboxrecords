import { useState, useEffect, useRef, useCallback } from 'react';

const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [isCoarse, setIsCoarse] = useState(true);
  const rafId = useRef<number>(0);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const animate = useCallback(() => {
    ringPos.current.x = lerp(ringPos.current.x, pos.current.x, 0.15);
    ringPos.current.y = lerp(ringPos.current.y, pos.current.y, 0.15);

    if (dotRef.current) {
      dotRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`;
    }
    if (ringRef.current) {
      ringRef.current.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px) translate(-50%, -50%) scale(${hovering ? 1.8 : clicking ? 0.8 : 1})`;
    }

    rafId.current = requestAnimationFrame(animate);
  }, [hovering, clicking]);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    setIsCoarse(coarse);
    if (coarse) return;

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };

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

    const onDown = () => setClicking(true);
    const onUp = () => setClicking(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mouseout', onOut, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    rafId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      cancelAnimationFrame(rafId.current);
    };
  }, [animate]);

  if (isCoarse) return null;

  return (
    <>
      {/* Dot — follows instantly */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[99999]"
        style={{ willChange: 'transform' }}
      >
        <div
          className="rounded-full bg-primary"
          style={{
            width: 8,
            height: 8,
            transition: 'width 0.2s, height 0.2s',
            ...(hovering ? { width: 6, height: 6 } : {}),
          }}
        />
      </div>

      {/* Ring — trails behind with lerp */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[99998]"
        style={{ willChange: 'transform' }}
      >
        <div
          className="rounded-full border border-primary/60"
          style={{
            width: 40,
            height: 40,
            transition: 'border-color 0.3s, opacity 0.3s',
            mixBlendMode: 'difference',
            ...(hovering ? { borderColor: 'hsl(42, 50%, 54%)' } : {}),
          }}
        />
      </div>
    </>
  );
};

export default CustomCursor;
