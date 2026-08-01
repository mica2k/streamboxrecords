/**
 * Subtle audio waveform for the hero — purely decorative.
 * Vanilla CSS animation only, disabled under prefers-reduced-motion.
 */
const BARS = [
  0.30, 0.55, 0.38, 0.72, 0.46, 0.88, 0.52, 0.66, 0.34, 0.78,
  0.44, 0.92, 0.40, 0.60, 0.33, 0.70, 0.48, 0.84, 0.36, 0.58,
  0.42, 0.76, 0.31, 0.64, 0.50,
];

const HeroWaveform = ({ active = true }: { active?: boolean }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto mt-12 flex h-12 w-full max-w-[420px] items-center justify-center gap-[3px] md:mt-16 md:h-14 md:max-w-[520px]"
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
          className="animate-wave-bar block w-[2px] rounded-[10px] bg-primary/50"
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