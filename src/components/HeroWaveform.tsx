/**
 * Subtle audio waveform for the hero — purely decorative.
 * Vanilla CSS animation only, disabled under prefers-reduced-motion.
 */
const COUNT = 64;

/** Symmetric envelope (loud in the middle, tapering at both ends) + organic detail. */
const BARS = Array.from({ length: COUNT }, (_, i) => {
  const t = i / (COUNT - 1);
  const envelope = Math.sin(Math.PI * t) ** 0.85;
  const detail =
    0.55 +
    0.25 * Math.sin(i * 1.7) +
    0.14 * Math.sin(i * 0.63 + 1.2) +
    0.1 * Math.sin(i * 3.1 + 0.4);
  return Math.min(1, Math.max(0.12, envelope * detail * 1.55));
});

const HeroWaveform = ({ active = true }: { active?: boolean }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto mt-14 w-full max-w-[460px] md:max-w-[660px]"
      style={{
        opacity: active ? 1 : 0,
        transition: 'opacity 1.2s ease 0.6s',
        maskImage: 'linear-gradient(to right, transparent, black 14%, black 86%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 14%, black 86%, transparent)',
      }}
    >
      {/* Baseline */}
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-primary/25 to-transparent" />

      {/* Bars */}
      <div className="relative flex h-12 w-full items-center justify-between gap-[2px] md:h-16 md:gap-[3px]">
        {BARS.map((peak, i) => {
          const phase = Math.abs(i - (COUNT - 1) / 2) / COUNT;
          return (
            <span
              key={i}
              className="animate-wave-bar block w-[2px] flex-1 shrink-0 rounded-full md:w-[3px]"
              style={{
                height: `${Math.round(peak * 100)}%`,
                background:
                  'linear-gradient(to bottom, hsl(var(--primary) / 0.15), hsl(var(--primary) / 0.85), hsl(var(--primary) / 0.15))',
                boxShadow: peak > 0.7 ? '0 0 10px hsl(var(--primary) / 0.35)' : undefined,
                animationDelay: `${phase * 1.9 + (i % 3) * 0.06}s`,
                animationDuration: `${2.6 + (i % 5) * 0.28}s`,
              }}
            />
          );
        })}
      </div>

      {/* Travelling sheen */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="animate-wave-sheen h-full w-[18%]"
          style={{
            background:
              'linear-gradient(to right, transparent, hsl(var(--primary) / 0.07), transparent)',
            filter: 'blur(10px)',
          }}
        />
      </div>
    </div>
  );
};

export default HeroWaveform;