/**
 * Abstract sonic aura for the hero — a field of slow, breathing elliptical
 * ripples and drifting particles. Purely decorative.
 * Vanilla CSS animation only, disabled under prefers-reduced-motion.
 */
const HeroWaveform = ({ active = true }: { active?: boolean }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto mt-14 w-full max-w-[520px] md:max-w-[720px]"
      style={{
        opacity: active ? 1 : 0,
        transition: 'opacity 1.2s ease 0.6s',
        maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
      }}
    >
      {/* Baseline horizon */}
      <div className="absolute inset-x-0 top-1/2 z-10 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      {/* Breathing elliptical rings */}
      <div className="relative flex h-28 w-full items-center justify-center md:h-36">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="sonic-ring absolute rounded-[50%] border border-primary/30"
            style={{
              width: `${44 + i * 18}%`,
              height: `${26 + i * 12}%`,
              animationDelay: `${i * 1.4}s`,
              animationDuration: `${7 + i * 1.5}s`,
            }}
          />
        ))}

        {/* Central glow */}
        <div
          className="absolute left-1/2 top-1/2 h-20 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-2xl md:h-24 md:w-72"
          style={{ filter: 'blur(36px)' }}
        />

        {/* Drifting particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={`p-${i}`}
              className="sonic-particle absolute block h-[3px] w-[3px] rounded-full bg-primary/80 shadow-[0_0_6px_hsl(var(--primary)/0.6)]"
              style={{
                top: `${32 + (i % 3) * 16}%`,
                left: `${10 + i * 14}%`,
                animationDelay: `${i * 0.7}s`,
                animationDuration: `${4 + (i % 4) * 1.5}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroWaveform;
