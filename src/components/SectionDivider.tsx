interface SectionDividerProps {
  direction: 'left' | 'right';
}

const SectionDivider = ({ direction }: SectionDividerProps) => {
  const text = 'STREAMBOX RECORDS  /  RHODE-SAINT-GENÈSE  /  BELGIQUE  /  DÉVELOPPEMENT  /  PRODUCTION  /';

  return (
    <div className="flex h-10 w-full items-center overflow-hidden border-y border-border bg-background text-muted-foreground" aria-hidden="true">
      <div className={direction === 'left' ? 'ticker-left' : 'ticker-right'} style={{ display: 'flex', whiteSpace: 'nowrap' }}>
        <span className="px-8 font-ui text-[10px] font-medium text-muted-foreground">
          {text}
        </span>
        <span className="px-8 font-ui text-[10px] font-medium text-muted-foreground">
          {text}
        </span>
      </div>
    </div>
  );
};

export default SectionDivider;
