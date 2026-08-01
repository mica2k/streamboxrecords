/**
 * Subtle audio waveform for the hero — purely decorative.
 * Vanilla CSS animation only, disabled under prefers-reduced-motion.
 */
const BARS = [
  0.22, 0.38, 0.30, 0.55, 0.42, 0.70, 0.34, 0.86, 0.48, 0.62,
  0.28, 0.74, 0.40, 0.95, 0.36, 0.58, 0.26, 0.80, 0.44, 0.66,
  0.32, 0.90, 0.38, 0.54, 0.24, 0.72, 0.46, 0.84, 0.30, 0.60,
  0.40, 0.76, 0.28, 0.50, 0.34, 0.88, 0.42, 0.64, 0.26, 0.44,
];

const HeroWaveform = ({ active = true }: { active?: boolean }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto mt-14 flex h-10 w-full max-w-[440px] items-center justify-between gap-[3px] md:h-12 md:max-w-[620px]"
      style={{
        opacity: active ? 1 : 0,
        transition: 'opacity 1.2s ease 0.6s',
        maskImage: 'linear-gradient(to right, transparent, black 18%, black 82%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 18%, black 82%, transparent)',
      }}
    >
      {BARS.map((peak, i) => (
        <span
          key={i}
          className="animate-wave-bar block min-w-[2px] flex-1 rounded-[10px] bg-primary/45"
          style={{
            height: `${Math.round(peak * 100)}%`,
            animationDelay: `${(i % 7) * 0.16 + (i % 3) * 0.07}s`,
            animationDuration: `${2.2 + (i % 4) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
};

export default HeroWaveform;