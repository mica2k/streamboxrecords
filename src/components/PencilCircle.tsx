import { useRef, useState, useEffect } from 'react';

interface PencilCircleProps {
  children: React.ReactNode;
  className?: string;
}

const PencilCircle = ({ children, className = '' }: PencilCircleProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [draw, setDraw] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDraw(true);
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {children}
      <svg
        className="absolute pointer-events-none"
        style={{
          left: '-14%',
          top: '-25%',
          width: '128%',
          height: '150%',
        }}
        viewBox="0 0 200 80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M30,55 C10,40 8,20 40,12 C72,4 130,2 165,12 C200,22 198,45 175,58 C152,71 90,72 50,65 C25,60 18,50 30,42"
          stroke="hsl(var(--primary))"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          style={{
            strokeDasharray: 420,
            strokeDashoffset: draw ? 0 : 420,
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.65, 0, 0.35, 1)',
          }}
        />
      </svg>
    </span>
  );
};

export default PencilCircle;
