import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, LayoutDashboard, Music2, RefreshCw, SlidersHorizontal, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildDashboard, emptyFilters, normalizeDashboard, readFilters, writeFilters, type DashboardData, type Filters } from '@/lib/selection-dashboard';
import { dateLabel, FilterChip, MultiFilter } from '@/components/dashboard/DashboardControls';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { DashboardArtists } from '@/components/dashboard/DashboardArtists';
import { DashboardFamilies } from '@/components/dashboard/DashboardFamilies';
import { DashboardInvestors } from '@/components/dashboard/DashboardInvestors';
import { callSelection, TOKEN_KEY } from './SelectionPage';
const views = [{key:'overview',name:'Vue d’ensemble',icon:LayoutDashboard},{key:'artists',name:'Artistes',icon:Music2},{key:'families',name:'Goûts par famille',icon:BarChart3},{key:'investors',name:'Investisseurs',icon:Users}];
export default function SelectionDashboardPage() {
  const navigate=useNavigate(); const [params,setParams]=useSearchParams();
  const [data,setData]=useState<DashboardData|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  const inFlight=useRef(false),mounted=useRef(true);const initialized=useRef(false);
  const view=views.some(v=>v.key===params.get('page'))?params.get('page')||'overview':'overview';
  const filters=useMemo(()=>readFilters(params),[params]);
  const update=useCallback((change:Partial<Filters>,page=view)=>setParams(old=>writeFilters({...readFilters(old),...change},page)),[setParams,view]);
  const refresh=useCallback(async(force=false)=>{
    if(inFlight.current)return;const token=localStorage.getItem(TOKEN_KEY);if(!token){navigate('/selection',{replace:true});return;}
    inFlight.current=true;setLoading(true);setError('');
    try{const result=await callSelection({action:'admin_dashboard',t:token,force});if(!mounted.current)return;
      if(result.status===401||result.status===403){navigate('/selection',{replace:true});return;}
      if(!result.ok){setError('Les résultats sont indisponibles pour le moment. Réessayez.');return;}
      setData(result.data);
    }catch{if(mounted.current)setError('Impossible de charger les résultats. Réessayez.');}
    finally{inFlight.current=false;if(mounted.current)setLoading(false);}
  },[navigate]);
  useEffect(()=>{mounted.current=true;void refresh();return()=>{mounted.current=false;};},[refresh]);
  useEffect(()=>{if(!data||initialized.current)return;initialized.current=true;if(!params.has('vue')&&!params.has('selection')){const selections=normalizeDashboard(data).selections;const latest=selections[selections.length-1];if(latest)update({selections:[latest]});}},[data,params,update]);
  const report=useMemo(()=>data?buildDashboard(data,filters):null,[data,filters]);
  const options=useMemo(()=>data?normalizeDashboard(data):null,[data]);
  const selectWeek=(s:string)=>update({selections:[s]});const selectFamily=(s:string)=>update({families:[s]});const selectInvestor=(s:string)=>update({investors:[s]});const selectArtist=(s:string)=>update({artist:s});
  const reset=()=>update(emptyFilters());
  const title=views.find(v=>v.key===view)?.name||'Vue d’ensemble';
  return <main id="main-content" className="selection-dashboard min-h-screen bg-background text-foreground font-ui tabular-nums">
    <Helmet><title>Dashboard admin · Streambox Records</title><meta name="robots" content="noindex, nofollow"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"/></Helmet>
    <div className="dashboard-shell"><aside className="dashboard-sidebar"><div className="dashboard-brand"><span className="dashboard-brand-mark">SBR</span><div><p className="text-sm font-semibold">Streambox Records</p><p className="mt-1 text-[10px] uppercase text-muted-foreground">Intelligence musicale</p></div></div><p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase text-muted-foreground lg:block">Dashboard</p><nav aria-label="Pages du dashboard" className="dashboard-nav">{views.map(v=><Button key={v.key} variant="ghost" aria-current={view===v.key?'page':undefined} className={`dashboard-nav-item ${view===v.key?'dashboard-nav-active':''}`} onClick={()=>update({},v.key)}><v.icon/><span>{v.name}</span></Button>)}</nav><div className="mt-auto hidden border-t border-border pt-4 lg:block"><Button asChild variant="ghost" className="w-full justify-start"><Link to="/selection/admin"><ArrowLeft/>Retour à l’admin</Link></Button><p className="mt-5 px-3 text-[10px] text-muted-foreground">Espace privé · Lecture seule</p></div></aside>
    <div className="dashboard-workspace"><header className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-2 text-[11px] font-medium uppercase text-muted-foreground">Admin / Dashboard</p><h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1></div><div className="flex items-center gap-2"><Button asChild variant="outline" size="icon" aria-label="Retour à l’admin" className="lg:hidden"><Link to="/selection/admin"><ArrowLeft/></Link></Button><Button variant="outline" onClick={()=>void refresh(true)} disabled={loading}><RefreshCw className={loading?'animate-spin':''}/>Actualiser</Button></div></header>
    <div className="dashboard-filterbar"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold"><SlidersHorizontal className="h-3.5 w-3.5"/>Filtres</span><span className="text-[11px] text-muted-foreground" aria-live="polite">{data?`Données au ${dateLabel(data.updatedAt||data.fetchedAt)}`:'Chargement des données'}</span></div><div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4"><MultiFilter label="Sélection" options={options?.selections.map(s=>({value:s,label:s}))||[]} values={filters.selections} onChange={v=>update({selections:v})}/><MultiFilter label="Famille" options={[...new Set(options?.artists.map(a=>a.famille)||[])].map(s=>({value:s,label:s}))} values={filters.families} onChange={v=>update({families:v})}/><MultiFilter label="Investisseur" options={options?.names.map(s=>({value:s,label:s}))||[]} values={filters.investors} onChange={v=>update({investors:v})}/><MultiFilter label="Type" options={[{value:'selection',label:'Sélection'},{value:'bonus',label:'Bonus'}]} values={filters.types} onChange={v=>update({types:v})}/></div><div className="mt-3 flex flex-wrap items-center gap-2">{(['selections','families','investors','types'] as const).flatMap(key=>filters[key].map(v=><FilterChip key={`${key}-${v}`} label={v==='selection'?'Sélection':v==='bonus'?'Bonus':v} clear={()=>update({[key]:filters[key].filter(x=>x!==v)})}/>))}{filters.artist&&<FilterChip label={options?.artists.find(a=>a.key===filters.artist)?.artiste||filters.artist} clear={()=>update({artist:''})}/>}<Button variant="ghost" size="sm" className="ml-auto h-7 text-xs text-muted-foreground" onClick={reset}><X/>Réinitialiser les filtres</Button></div></div>
    {error&&<div role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}{data&&' Les dernières données restent affichées.'}</div>}
    {!report&&loading&&<div role="status" aria-label="Chargement des résultats" className="grid grid-cols-12 gap-4">{Array.from({length:6},(_,i)=><div key={i} className="dashboard-skeleton col-span-12 h-36 sm:col-span-6 xl:col-span-4"/>)}<div className="dashboard-skeleton col-span-12 h-80"/></div>}
    {report&&data&&<div className="space-y-5">{view==='overview'&&<DashboardOverview report={report} data={data} filters={filters} selectWeek={selectWeek} selectArtist={selectArtist}/>} {view==='artists'&&<DashboardArtists report={report} selectArtist={selectArtist}/>} {view==='families'&&<DashboardFamilies report={report} selectFamily={selectFamily} selectInvestor={selectInvestor} selectWeek={selectWeek} selectCell={(family,investor)=>update({families:[family],investors:[investor]})}/>} {view==='investors'&&<DashboardInvestors report={report} selectInvestor={selectInvestor} selectWeek={selectWeek} selectCell={(investor,week)=>update({investors:[investor],selections:[week]})}/>}</div>}
    <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground"><span>Streambox Records · Analytics</span><span>Lecture seule · {report?.selections.length||0} sélections disponibles</span></footer></div></div>
  </main>;
}
