interface SectionDividerProps {
  direction: 'left' | 'right';
}

const SectionDivider = ({ direction }: SectionDividerProps) => {
  const text = '— STREAMBOX RECORDS — RHODE-SAINT-GENÈSE — BELGIQUE — 2025 — SBR —';

  return (
    <div className="w-full h-10 bg-primary text-primary-foreground overflow-hidden flex items-center" aria-hidden="true">
      <div className={direction === 'left' ? 'ticker-left' : 'ticker-right'} style={{ display: 'flex', whiteSpace: 'nowrap' }}>
        <span className="font-ui text-[10px] font-semibold uppercase text-primary-foreground px-4">
          {text}
        </span>
        <span className="font-ui text-[10px] font-semibold uppercase text-primary-foreground px-4">
          {text}
        </span>
      </div>
    </div>
  );
};

export default SectionDivider;
