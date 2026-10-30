export type Cell = string | number | boolean | null;
export type SheetRow = Record<string, Cell>;
export type DashboardData = {
  res_artistes: SheetRow[]; res_genres: SheetRow[];
  res_investisseurs: SheetRow[]; res_votes: SheetRow[]; fetchedAt: string;
};
export const numeric = (value: Cell | undefined): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const number = Number(String(value ?? '').replace(/[\s\u00a0%]/g, '').replace(',', '.'));
  return Number.isFinite(number) ? number : 0;
};
const text = (value: Cell | undefined) => String(value ?? '').trim();
export const selectionKey = (value: Cell | undefined) => text(value).replace(/^S\s*/i, '');
export const selectionLabel = (value: string) => `S${value}`;
export const adhesion = (right: number, left: number) => right + left > 0 ? right / (right + left) * 100 : 0;
export const isGroupMatch = (right: number) => right >= 4;
export const isInactive = (date: string, now = Date.now()) => {
  const last = Date.parse(date);
  return Number.isFinite(last) && now - last > 14 * 24 * 60 * 60 * 1000;
};

export function buildDashboard(data: DashboardData, selection = 'all') {
  const allArtists = data.res_artistes.map((row) => ({
    id: text(row.id), artiste: text(row.artiste), selection: selectionKey(row.selection),
    famille: text(row.famille) || 'Non renseignée', votes: numeric(row.votes),
    droite: numeric(row.swipes_droite), gauche: numeric(row.swipes_gauche),
    score: numeric(row.score), spotify: numeric(row.auditeurs_spotify),
    adhesion: adhesion(numeric(row.swipes_droite), numeric(row.swipes_gauche)),
  }));
  const allVotes = data.res_votes.map((row) => ({
    selection: selectionKey(row.selection), id: text(row.id_artiste), artiste: text(row.artiste),
    investisseur: text(row.investisseur),
  }));
  const selections = [...new Set([...allArtists.map((a) => a.selection), ...allVotes.map((v) => v.selection)].filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
  const artists = allArtists.filter((a) => selection === 'all' || a.selection === selection);
  const votes = allVotes.filter((v) => selection === 'all' || v.selection === selection);
  const right = artists.reduce((sum, a) => sum + a.droite, 0);
  const left = artists.reduce((sum, a) => sum + a.gauche, 0);
  const weeks = selection === 'all' ? selections : selections.filter((s) => s === selection);
  const winners = weeks.map((week) => {
    const tally = new Map<string, { id: string; artiste: string; votes: number; score: number }>();
    for (const vote of allVotes.filter((v) => v.selection === week)) {
      const key = vote.id || vote.artiste;
      const artist = allArtists.find((a) => a.selection === week && (vote.id ? a.id === vote.id : a.artiste === vote.artiste));
      const item = tally.get(key) || { id: key, artiste: artist?.artiste || vote.artiste || key, votes: 0, score: artist?.score || 0 };
      item.votes++; tally.set(key, item);
    }
    const winner = [...tally.values()].sort((a, b) => b.votes - a.votes || b.score - a.score || a.artiste.localeCompare(b.artiste, 'fr'))[0];
    return { selection: week, winner: winner || null };
  });
  const genreMap = new Map<string, { famille: string; droite: number; gauche: number }>();
  if (selection === 'all') {
    for (const row of data.res_genres) {
      const famille = text(row.famille) || 'Non renseignée';
      const item = genreMap.get(famille) || { famille, droite: 0, gauche: 0 };
      item.droite += numeric(row.swipes_droite); item.gauche += numeric(row.swipes_gauche);
      genreMap.set(famille, item);
    }
  } else {
    for (const artist of artists) {
      const item = genreMap.get(artist.famille) || { famille: artist.famille, droite: 0, gauche: 0 };
      item.droite += artist.droite; item.gauche += artist.gauche; genreMap.set(artist.famille, item);
    }
  }
  const genres = [...genreMap.values()].map((g) => ({ ...g, adhesion: adhesion(g.droite, g.gauche) }))
    .sort((a, b) => b.adhesion - a.adhesion);
  const evolution = weeks.map((week) => ({
    selection: selectionLabel(week), votes: allVotes.filter((v) => v.selection === week).length,
    swipes: allArtists.filter((a) => a.selection === week).reduce((sum, a) => sum + a.droite + a.gauche, 0),
  }));
  // This source has no selection column: investor swipe totals and last activity are all-time.
  const investors = data.res_investisseurs.map((row) => ({
    investisseur: text(row.investisseur), votes: numeric(row.votes), swipes: numeric(row.swipes),
    taux: numeric(row.swipes) > 0 ? numeric(row.swipes_droite) / numeric(row.swipes) * 100 : 0,
    derniere: text(row.derniere_activite),
  })).sort((a, b) => b.swipes - a.swipes || a.investisseur.localeCompare(b.investisseur, 'fr'));
  return { selections, artists, winners, genres, investors, evolution,
    metrics: { artists: artists.length, votes: votes.length, swipes: right + left, adhesion: adhesion(right, left) } };
}