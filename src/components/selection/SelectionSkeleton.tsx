export const SelectionSkeleton = () => <section aria-label="Chargement de la sélection" aria-busy="true" className="mx-auto w-full max-w-[452px] space-y-4 px-4 py-6 lg:max-w-5xl">
  <div className="h-6 w-48 animate-pulse rounded-[10px] bg-muted motion-reduce:animate-none" />
  <div className="overflow-hidden rounded-[10px] border border-border bg-card lg:grid lg:grid-cols-2">
    <div className="aspect-square animate-pulse bg-muted motion-reduce:animate-none lg:aspect-auto lg:min-h-[480px]" />
    <div className="space-y-5 p-6">
      <div className="h-8 w-3/4 animate-pulse rounded-[10px] bg-muted motion-reduce:animate-none" />
      <div className="h-4 w-1/2 animate-pulse rounded-[10px] bg-muted motion-reduce:animate-none" />
      <div className="h-[152px] animate-pulse rounded-[10px] bg-muted motion-reduce:animate-none" />
      <div className="h-20 animate-pulse rounded-[10px] bg-muted motion-reduce:animate-none" />
    </div>
  </div>
</section>;