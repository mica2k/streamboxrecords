import { describe, expect, it } from 'vitest';
import { adhesion, buildDashboard, isGroupMatch, isInactive, numeric, type DashboardData } from './selection-dashboard';

const data: DashboardData = {
  fetchedAt: '2026-10-30T10:00:00Z',
  res_artistes: [
    { selection: 'S40', id: 'a', artiste: 'Alpha', famille: 'Pop', score: 80, swipes_droite: 4, swipes_gauche: 1, votes: 99 },
    { selection: 40, id: 'b', artiste: 'Beta', famille: 'Rock', score: 95, swipes_droite: 1, swipes_gauche: 4, votes: 0 },
    { selection: 'S43', id: 'c', artiste: 'Gamma', famille: 'Pop', score: 70, swipes_droite: 3, swipes_gauche: 0 },
  ],
  res_votes: [
    { selection: 40, id_artiste: 'a', artiste: 'Alpha', investisseur: 'A' },
    { selection: 'S40', id_artiste: 'b', artiste: 'Beta', investisseur: 'B' },
    { selection: 43, id_artiste: 'c', artiste: 'Gamma', investisseur: 'A' },
  ],
  res_genres: [{ famille: 'Pop', swipes_droite: 7, swipes_gauche: 1 }, { famille: 'Rock', swipes_droite: 1, swipes_gauche: 4 }],
  res_investisseurs: [{ investisseur: 'A', votes: 2, swipes: 3, swipes_droite: 2, taux_droite: '66,67%', derniere_activite: '2026-10-01T10:00:00Z' }],
};
describe('dashboard reporting rules', () => {
  it('uses res_votes for winners and the highest score to break equal vote counts', () => {
    expect(buildDashboard(data).winners[0].winner).toEqual({ id: 'b', artiste: 'Beta', votes: 1, score: 95 });
  });
  it('awards a group match at 4 right swipes, not 3', () => {
    expect(isGroupMatch(4)).toBe(true); expect(isGroupMatch(3)).toBe(false);
  });
  it('marks activity older than 14 days, but not exactly 14 days, as inactive', () => {
    const now = Date.parse('2026-10-30T10:00:00Z');
    expect(isInactive('2026-10-16T10:00:00Z', now)).toBe(false);
    expect(isInactive('2026-10-16T09:59:59Z', now)).toBe(true);
    expect(isInactive('', now)).toBe(false);
  });
  it('filters selections consistently and computes weighted adhesion from right / total', () => {
    const report = buildDashboard(data, '40');
    expect(report.metrics).toEqual({ artists: 2, votes: 2, swipes: 10, adhesion: 50 });
    expect(report.evolution).toEqual([{ selection: 'S40', votes: 2, swipes: 10 }]);
    expect(report.genres.map((g) => g.famille)).toEqual(['Pop', 'Rock']);
    expect(buildDashboard(data).metrics.adhesion).toBeCloseTo(8 / 13 * 100);
  });
  it('handles comma decimals and zero swipes without invalid numbers', () => {
    expect(numeric('1 234,5')).toBe(1234.5); expect(adhesion(0, 0)).toBe(0);
  });
});