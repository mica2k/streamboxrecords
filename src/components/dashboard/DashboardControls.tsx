import type { ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { familyColor } from '@/lib/selection-dashboard';
export const fmt = (value: number | null | undefined) => value == null ? 'n.d.' : value.toLocaleString('fr-BE', { maximumFractionDigits: 1 });
export const pct = (value: number | null | undefined) => value == null ? 'n.d.' : `${fmt(value)} %`;
export const dateLabel = (value: string | null | undefined) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('fr-BE', { dateStyle:'short', timeStyle:'short', timeZone:'Europe/Brussels' }) : 'n.d.';
export function MultiFilter({ label, options, values, onChange }: { label: string; options: { value:string; label:string }[]; values:string[]; onChange:(v:string[])=>void }) {
  return <Popover><PopoverTrigger asChild><Button variant="outline" className="dashboard-filter"><span className="text-muted-foreground">{label}</span><span className="truncate">{values.length === 0 ? 'Toutes' : values.length === 1 ? options.find(o=>o.value === values[0])?.label || values[0] : `${values.length} choisies`}</span><ChevronDown className="ml-auto" /></Button></PopoverTrigger><PopoverContent className="selection-dashboard max-h-80 overflow-y-auto text-foreground" align="start"><Button variant="ghost" size="sm" className="mb-2 w-full justify-start" onClick={()=>onChange([])}>Toutes</Button>{options.map(o=><label className="flex cursor-pointer items-center gap-3 py-2 text-sm" key={o.value}><Checkbox checked={values.includes(o.value)} onCheckedChange={()=>onChange(values.includes(o.value) ? values.filter(v=>v!==o.value) : [...values,o.value])} />{o.label}</label>)}</PopoverContent></Popover>;
}
export function Panel({ title, subtitle, children, className = '', action }: { title:string; subtitle?:string; children:ReactNode; className?:string; action?:ReactNode }) { return <article className={`dashboard-panel ${className}`}><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold">{title}</h2>{subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}</div>{action}</div>{children}</article>; }
export const Unavailable = () => <div className="dashboard-empty">Données de swipes indisponibles</div>;
export const Empty = ({ text = 'Aucune donnée pour ces filtres.' }: { text?:string }) => <div className="dashboard-empty">{text}</div>;
export const Family = ({ name }: { name:string }) => <span className="inline-flex items-center gap-2 whitespace-nowrap"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill={familyColor(name)} /></svg>{name}</span>;
export const Match = () => <span className="dashboard-match">Match du groupe</span>;
export function FilterChip({ label, clear }: { label:string; clear:()=>void }) { return <Button size="sm" variant="secondary" onClick={clear} className="h-7 max-w-full text-xs"><span className="truncate">Filtre actif : {label}</span><X /></Button>; }
export const chartTooltip = { contentStyle:{ background:'var(--dashboard-surface)', border:'1px solid var(--dashboard-grid)', color:'var(--dashboard-ink)', borderRadius:12, fontSize:12 }, labelStyle:{ color:'var(--dashboard-ink)' } };
