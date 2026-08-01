/**
 * Recognisable audio waveform for the hero.
 * 60 vertical bars arranged around a central baseline, animated like a
 * playing track visualiser. Pure CSS animation, disabled under
 * prefers-reduced-motion.
 */
const HeroWaveform = ({ active = true }: { active?: boolean }) => {
  const barCount = 60;

  // Build a spectral shape: louder in the mid-range, quieter at the edges,
  // with a few harmonic bumps so it looks like real audio rather than noise.
  const getBarHeight = (i: number) => {
    const x = (i / (barCount - 1)) * 2 - 1; // -1 .. 1, 0 = centre
    const mid = Math.exp(-2.2 * x * x);
    const bump1 = 0.32 * Math.exp(-9 * Math.pow(x - 0.28, 2));
    const bump2 = 0.22 * Math.exp(-11 * Math.pow(x + 0.42, 2));
    const detail = Math.sin(i * 1.9) * 0.07 + Math.cos(i * 0.63) * 0.05;
    const value = Math.max(0.1, mid + bump1 + bump2 + detail);
    return Math.min(1, value);
  };

  return (
    <div
      aria-hidden="true"
      className="waveform-wrapper"
      style={{ opacity: active ? 1 : 0 }}
    >
      {/* Central zero-crossing line */}
      <div className="waveform-baseline" />

      <div className="waveform-bars">
        {Array.from({ length: barCount }).map((_, i) => {
          const height = getBarHeight(i);
          const duration = 0.75 + (i % 5) * 0.12; // staggered timing
          const delay = i * 0.035;
          return (
            <div
              key={i}
              className="waveform-bar"
              style={
                {
                  '--height': height,
                  '--duration': `${duration}s`,
                  '--delay': `${delay}s`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
};

export default HeroWaveform;
