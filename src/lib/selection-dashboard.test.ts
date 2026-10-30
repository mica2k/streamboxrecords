import { describe, expect, it } from 'vitest';
import { adhesion, artistCSV, buildDashboard, emptyFilters, isGroupMatch, isInactive, normalizeDashboard, numeric, readFilters, reminderText, variation, writeFilters, type DashboardData } from './selection-dashboard';
const data: DashboardData = {
 fetchedAt:'2026-10-30T10:00:00Z',updatedAt:'2026-10-30T09:00:00Z',
 res_artistes:[{selection:'S40',id:'a',artiste:'Alpha',type:'selection',famille:'Pop',score:80,swipes_droite:4,swipes_gauche:1,votes:99},{selection:40,id:'b',artiste:'Beta',type:'bonus',famille:'Rock',score:95,swipes_droite:1,swipes_gauche:4},{selection:'S43',id:'c',artiste:'Gamma',type:'selection',famille:'Pop',score:70,swipes_droite:3,swipes_gauche:0}],
 res_votes:[{selection:40,id_artiste:'a',artiste:'Alpha',investisseur:'A',date:'2026-10-01T10:00:00Z'},{selection:'S40',id_artiste:'b',artiste:'Beta',investisseur:'B',date:'2026-10-02T10:00:00Z'},{selection:43,id_artiste:'c',artiste:'Gamma',investisseur:'A',date:'2026-10-30T10:00:00Z'},{selection:43,id_artiste:'c',investisseur:'Test compte'}],
 res_swipes:[{selection:40,id_artiste:'a',investisseur:'A',direction:'droite',date:'2026-10-01T10:00:00Z'},{selection:40,id_artiste:'a',investisseur:'B',direction:'droite'},{selection:40,id_artiste:'b',investisseur:'A',direction:'gauche'},{selection:43,id_artiste:'c',investisseur:'A',direction:'droite',date:'2026-10-30T10:00:00Z'},{selection:43,id_artiste:'c',investisseur:'B',direction:'droite'},{selection:43,id_artiste:'c',investisseur:'Test compte',direction:'droite'}],
 res_genres:[],res_investisseurs:[{investisseur:'A',votes:2,swipes:3,swipes_droite:2},{investisseur:'B'},{investisseur:'Margot'},{investisseur:'Test compte'}],
};
describe('dashboard reporting rules',()=>{
 it('uses res_votes for winners and highest score for a tie including bonus',()=>{const w=buildDashboard(data).winners[0].winner;expect(w?.id).toBe('b');expect(w?.votes).toBe(1);expect(w?.score).toBe(95);});
 it('requires at least 4 right swipes for a group match',()=>{expect(isGroupMatch(4)).toBe(true);expect(isGroupMatch(3)).toBe(false);expect(isGroupMatch(null)).toBe(false);});
 it('marks more than 14 days as inactive, but not exactly 14 days',()=>{const now=Date.parse('2026-10-30T10:00:00Z');expect(isInactive('2026-10-16T10:00:00Z',now)).toBe(false);expect(isInactive('2026-10-16T09:59:59Z',now)).toBe(true);});
 it('normalizes comma numbers and keeps n.d. and empty values null',()=>{expect(numeric('1 234,5')).toBe(1234.5);expect(numeric('n.d.')).toBeNull();expect(numeric('')).toBeNull();expect(adhesion(0,0)).toBeNull();expect(adhesion(4,1)).toBe(80);});
 it('normalizes and sorts selections by number',()=>{expect(normalizeDashboard(data).selections).toEqual(['S40','S43']);});
 it('excludes test investors and their vote and swipe events',()=>{const r=buildDashboard(data);expect(r.metrics.votes).toBe(3);expect(r.metrics.swipes).toBe(5);expect(r.names).toEqual(['A','B','Margot']);});
 it('cross filters all event totals by family, investor and type',()=>{const r=buildDashboard(data,{...emptyFilters(),families:['Rock / indie'],investors:['A'],types:['bonus']});expect(r.artists.map(a=>a.id)).toEqual(['b']);expect(r.metrics.votes).toBe(0);expect(r.metrics.swipes).toBe(1);expect(r.metrics.adhesion).toBe(0);expect(r.investors[0].swipes).toBe(1);});
 it('uses ten as participation denominator',()=>{expect(buildDashboard(data,'40').metrics.participation).toBe(20);});
 it('computes preference as votes x 3 plus right minus left',()=>{expect(buildDashboard(data).artists.find(a=>a.id==='a')?.preference).toBe(5);});
 it('heatmap requires at least two swipes',()=>{const r=buildDashboard(data);const a=r.heatmap.find(i=>i.investisseur==='A');expect(a?.cells.find(c=>c.famille==='Pop / chanson')?.rate).toBe(100);expect(a?.cells.find(c=>c.famille==='Rock / indie')?.rate).toBeNull();});
 it('missing swipe events hide per-selection participation and investor swipe counts',()=>{const r=buildDashboard({...data,res_swipes:undefined},'40');expect(r.hasSwipes).toBe(false);expect(r.metrics.participation).toBeNull();expect(r.investors[0].swipes).toBeNull();expect(r.metrics.swipes).toBe(10);});
 it('round trips all filters in URL',()=>{const f={selections:['S43'],families:['Pop / chanson'],investors:['Margot'],types:['bonus'],artist:'S43:c'};expect(readFilters(writeFilters(f,'artists'))).toEqual(f);});
 it('exports only filtered artists and neutralizes spreadsheet formulas',()=>{const r=buildDashboard(data,'43');const csv=artistCSV(r.artists.map(a=>({...a,artiste:'=danger'})));expect(csv).toContain("'=danger");expect(csv).not.toContain('Alpha');expect(csv.split('\r\n')).toHaveLength(2);});
 it('reminder uses inactive investors on latest selection and production selection link',()=>{const r=buildDashboard(data);expect(r.inactiveNames).toEqual(['Margot']);expect(reminderText(r.inactiveNames)).toContain('https://streambox-records.com/selection');});
 it('does not invent percentage variation from missing or zero baseline',()=>{expect(variation(20,10)).toBe(100);expect(variation(20,0)).toBeNull();expect(variation(null,10)).toBeNull();});
});
