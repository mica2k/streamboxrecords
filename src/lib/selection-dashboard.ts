export type Cell = string | number | boolean | null;
export type SheetRow = Record<string, Cell>;
export type DashboardData = { res_artistes: SheetRow[]; res_genres: SheetRow[]; res_investisseurs: SheetRow[]; res_votes: SheetRow[]; res_swipes?: SheetRow[]; updatedAt?: string | null; fetchedAt: string };
export type Filters = { selections: string[]; families: string[]; investors: string[]; types: string[]; artist: string };
export const emptyFilters = (): Filters => ({ selections: [], families: [], investors: [], types: [], artist: '' });
export const numeric = (value: Cell | undefined): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (value == null || typeof value === 'boolean' || !String(value).trim()) return null;
  const n = Number(String(value).replace(/[\s\u00a0%]/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
export const text = (value: Cell | undefined) => String(value ?? '').trim();
export const selectionKey = (value: Cell | undefined) => { const m = text(value).match(/^(?:S\s*)?(\d+)$/i); return m ? `S${Number(m[1])}` : ''; };
export const selectionLabel = (value: string) => selectionKey(value);
export const adhesion = (right: number | null, left: number | null): number | null => right == null || left == null || right + left === 0 ? null : right / (right + left) * 100;
export const isGroupMatch = (right: number | null) => right != null && right >= 4;
export const isInactive = (date: string, now = Date.now()) => Number.isFinite(Date.parse(date)) && now - Date.parse(date) > 14 * 86400000;
export const isoDate = (value: Cell | undefined) => {
  const s = text(value); if (!s) return '';
  const fr = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  const input = fr ? `${fr[3]}-${fr[2]}-${fr[1]}T${fr[4] || '00'}:${fr[5] || '00'}:${fr[6] || '00'}+01:00` : s;
  const n = Date.parse(input); return Number.isFinite(n) ? new Date(n).toISOString() : '';
};
export const isTestInvestor = (name: string) => /test/i.test(name);
export const families = ['Urbain', 'RnB / soul', 'Pop / chanson', 'Rock / indie', 'Électro / expérimental', 'Jazz / folk', 'Autre'];
export function familyName(value: Cell | undefined) {
  const s = text(value).toLocaleLowerCase('fr');
  if (/urb|rap|hip.?hop/.test(s)) return families[0];
  if (/r.?n.?b|soul/.test(s)) return families[1];
  if (/pop|chanson/.test(s)) return families[2];
  if (/rock|indie/.test(s)) return families[3];
  if (/lectro|exp.rimental/.test(s)) return families[4];
  if (/jazz|folk/.test(s)) return families[5];
  return families[6];
}
export const familyColor = (family: string) => `var(--dashboard-family-${Math.max(0, families.indexOf(family))})`;
const sum = (values: (number | null)[]) => values.length === 0 ? 0 : values.some(v => v == null) ? null : values.reduce<number>((a, v) => a + (v ?? 0), 0);
export type Artist = { id: string; key: string; artiste: string; selection: string; type: string; famille: string; ville: string; score: number | null; spotify: number | null; instagram: number | null; statut: string; via: string; votes: number; droite: number | null; gauche: number | null; adhesion: number | null; preference: number | null };
export type Event = { selection: string; id: string; artiste: string; investisseur: string; date: string; direction: string };
export function normalizeDashboard(data: DashboardData) {
  const artists: Artist[] = data.res_artistes.map(r => ({ id: text(r.id), key: `${selectionKey(r.selection)}:${text(r.id) || text(r.artiste)}`, artiste: text(r.artiste), selection: selectionKey(r.selection), type: text(r.type) || 'selection', famille: familyName(r.famille || r.genre), ville: text(r.ville), score: numeric(r.score), spotify: numeric(r.auditeurs_spotify), instagram: numeric(r.abonnes_instagram), statut: text(r.statut), via: text(r.detecte_via), votes: 0, droite: numeric(r.swipes_droite), gauche: numeric(r.swipes_gauche), adhesion: adhesion(numeric(r.swipes_droite), numeric(r.swipes_gauche)), preference: null })).filter(a => a.selection && a.type !== 'signe_sbr');
  const events = (rows: SheetRow[]): Event[] => rows.map(r => ({ selection: selectionKey(r.selection), id: text(r.id_artiste), artiste: text(r.artiste), investisseur: text(r.investisseur), date: isoDate(r.date), direction: text(r.direction).toLowerCase() })).filter(e => e.selection && e.investisseur && !isTestInvestor(e.investisseur));
  const votes = events(data.res_votes), swipes = events(data.res_swipes || []).filter(e => ['droite', 'gauche'].includes(e.direction));
  const selections = [...new Set([...artists, ...votes, ...swipes].map(a => a.selection))].sort((a,b) => Number(a.slice(1)) - Number(b.slice(1)));
  const names = [...new Set([...data.res_investisseurs.map(r => text(r.investisseur)), ...votes.map(v => v.investisseur), ...swipes.map(v => v.investisseur)].filter(n => n && !isTestInvestor(n)))].sort((a,b) => a.localeCompare(b,'fr'));
  return { artists, votes, swipes, selections, names, hasSwipes: swipes.length > 0 };
}
export function buildDashboard(data: DashboardData, input: Filters | string = emptyFilters()) {
  const f = typeof input === 'string' ? { ...emptyFilters(), selections: input === 'all' ? [] : [selectionKey(input)] } : input;
  const n = normalizeDashboard(data);
  const sourceArtists = n.artists.filter(a => (!f.selections.length || f.selections.includes(a.selection)) && (!f.families.length || f.families.includes(a.famille)) && (!f.types.length || f.types.includes(a.type)) && (!f.artist || a.key === f.artist));
  const belongs = (e: Event, a: Artist) => e.selection === a.selection && (e.id ? e.id === a.id : e.artiste === a.artiste);
  const allowed = (e: Event) => (!f.investors.length || f.investors.includes(e.investisseur)) && sourceArtists.some(a => belongs(e,a));
  const votes = n.votes.filter(allowed), swipes = n.swipes.filter(allowed);
  const artists = sourceArtists.filter(a => !f.investors.length || [...votes,...swipes].some(e => belongs(e,a))).map(a => {
    const av = votes.filter(e => belongs(e,a)), as = swipes.filter(e => belongs(e,a));
    const droite = n.hasSwipes ? as.filter(e => e.direction === 'droite').length : f.investors.length ? null : a.droite;
    const gauche = n.hasSwipes ? as.filter(e => e.direction === 'gauche').length : f.investors.length ? null : a.gauche;
    return { ...a, votes: av.length, droite, gauche, adhesion: adhesion(droite,gauche), preference: droite == null || gauche == null ? null : av.length * 3 + droite - gauche };
  });
  const weeks = n.selections.filter(s => !f.selections.length || f.selections.includes(s));
  const right = sum(artists.map(a => a.droite)), left = sum(artists.map(a => a.gauche));
  const winners = weeks.map(selection => ({ selection, winner: artists.filter(a => a.selection === selection && a.votes > 0).sort((a,b) => b.votes-a.votes || (b.score ?? -Infinity)-(a.score ?? -Infinity) || a.artiste.localeCompare(b.artiste,'fr'))[0] || null }));
  const genres = families.map(famille => { const group = artists.filter(a => a.famille === famille); const droite = sum(group.map(a => a.droite)), gauche = sum(group.map(a => a.gauche)); return { famille, artistes: group.length, votes: sum(group.map(a => a.votes)), droite, gauche, adhesion: adhesion(droite,gauche) }; }).filter(g => g.artistes > 0).sort((a,b) => (b.adhesion ?? -1)-(a.adhesion ?? -1));
  const evolution = weeks.map(selection => { const group = artists.filter(a => a.selection === selection); const droite = sum(group.map(a => a.droite)), gauche = sum(group.map(a => a.gauche)); const ev = [...votes,...swipes].filter(e => e.selection === selection); return { selection, artists: group.length, votes: votes.filter(v => v.selection === selection).length, swipes: droite == null || gauche == null ? null : droite+gauche, adhesion: adhesion(droite,gauche), participation: n.hasSwipes ? new Set(ev.map(e => e.investisseur)).size / 10 * 100 : null, matches: group.some(a => a.droite == null) ? null : group.filter(a => isGroupMatch(a.droite)).length }; });
  const investors = n.names.filter(name => !f.investors.length || f.investors.includes(name)).map(investisseur => {
    const iv = votes.filter(v => v.investisseur === investisseur), is = swipes.filter(v => v.investisseur === investisseur);
    const allTime = !f.selections.length && !f.families.length && !f.types.length && !f.artist;
    const row = data.res_investisseurs.find(r => text(r.investisseur) === investisseur);
    const droite = n.hasSwipes ? is.filter(e => e.direction === 'droite').length : allTime ? numeric(row?.swipes_droite) : null;
    const total = n.hasSwipes ? is.length : allTime ? numeric(row?.swipes) : null;
    const events = [...iv,...is]; const dates = events.map(e => e.date).filter(Boolean).sort();
    const derniere = n.hasSwipes ? dates[dates.length-1] || '' : allTime ? isoDate(row?.derniere_activite) : '';
    return { investisseur, votes: iv.length, swipes: total, droite, gauche: total == null || droite == null ? null : total-droite, taux: total && droite != null ? droite / total * 100 : null, derniere, active: n.hasSwipes ? new Set(events.map(e => e.selection)).size : null, total: weeks.length };
  }).sort((a,b) => (b.swipes ?? -1)-(a.swipes ?? -1) || a.investisseur.localeCompare(b.investisseur,'fr'));
  const heatmap = investors.map(i => ({ investisseur: i.investisseur, cells: genres.map(g => { const es = swipes.filter(e => e.investisseur === i.investisseur && artists.some(a => a.famille === g.famille && belongs(e,a))); return { famille: g.famille, total: es.length, rate: es.length >= 2 ? es.filter(e => e.direction === 'droite').length / es.length * 100 : null }; }) }));
  const familyEvolution = weeks.map(selection => { const row: Record<string,string | number | null> = { selection }; genres.forEach(g => { const as = artists.filter(a => a.selection === selection && a.famille === g.famille); row[g.famille] = adhesion(sum(as.map(a=>a.droite)),sum(as.map(a=>a.gauche))); }); return row; });
  const latest = n.selections[n.selections.length-1];
  const inactiveNames = n.names.filter(name => ![...n.votes,...n.swipes].some(e => e.selection === latest && e.investisseur === name));
  return { ...n, artists, votes, swipes, weeks, winners, genres, investors, evolution, heatmap, familyEvolution, inactiveNames,
    metrics: { artists: artists.length, votes: votes.length, swipes: right == null || left == null ? null : right+left, adhesion: adhesion(right,left), participation: n.hasSwipes ? new Set([...votes,...swipes].map(e=>e.investisseur)).size / 10 * 100 : null, matches: artists.some(a=>a.droite == null) ? null : artists.filter(a=>isGroupMatch(a.droite)).length },
    funnel: [{ name:'Montrés', value:artists.length }, { name:'Au moins 1 droite', value:artists.some(a=>a.droite == null) ? null : artists.filter(a=>(a.droite ?? 0)>0).length }, { name:'Au moins 1 vote', value:artists.filter(a=>a.votes>0).length }, { name:'Match du groupe', value:artists.some(a=>a.droite == null) ? null : artists.filter(a=>isGroupMatch(a.droite)).length }],
  };
}
export type Report = ReturnType<typeof buildDashboard>;
export const variation = (current: number | null, previous: number | null) => current == null || previous == null || previous === 0 ? null : (current-previous) / previous * 100;
export function readFilters(params: URLSearchParams): Filters { return { selections: params.getAll('selection').map(selectionKey).filter(Boolean), families: params.getAll('famille'), investors: params.getAll('investisseur').filter(n=>!isTestInvestor(n)), types: params.getAll('type').filter(t=>['selection','bonus'].includes(t)), artist: params.get('artiste') || '' }; }
export function writeFilters(f: Filters, page: string) { const p = new URLSearchParams(); p.set('page',page); p.set('vue','1'); f.selections.forEach(v=>p.append('selection',v)); f.families.forEach(v=>p.append('famille',v)); f.investors.forEach(v=>p.append('investisseur',v)); f.types.forEach(v=>p.append('type',v)); if(f.artist)p.set('artiste',f.artist); return p; }
export function artistCSV(artists: Artist[]) {
  const keys: (keyof Artist)[] = ['artiste','selection','type','famille','ville','score','spotify','instagram','votes','droite','gauche','adhesion','statut','via'];
  const escape = (v: unknown) => { const s = v == null || v === '' ? 'n.d.' : String(v); return `"${s.replace(/^[=+@\-]/,"'$&").replace(/"/g,'""')}"`; };
  return '\uFEFF' + [keys.map(escape).join(';'), ...artists.map(a=>keys.map(k=>escape(a[k])).join(';'))].join('\r\n');
}
export const reminderText = (names: string[]) => names.length ? `Bonjour ${names.map(n=>n.split(' ')[0]).join(', ')}, la dernière sélection vous attend. Prenez un moment pour écouter et partager votre choix : https://streambox-records.com/selection` : 'Tout le monde a participé à la dernière sélection.';
