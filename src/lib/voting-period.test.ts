import { describe, expect, it } from 'vitest';
import { isSelectionOpen, votingTarget } from '../../supabase/functions/_shared/voting-period';

describe('two-week selection voting', () => {
  it('targets November 1 at 23:59 Brussels for the selection opened October 19', () => {
    expect(votingTarget('2026-10-19T11:14:40.975983Z')).toBe('2026-11-01T22:59:59.000Z');
  });
  it('adds seven calendar days after Sunday across the Brussels clock change', () => {
    expect(votingTarget('2026-10-12T08:00:00Z')).toBe('2026-10-25T22:59:59.000Z');
  });
  it('keeps the current Sheet selection open even after its target Sunday', () => {
    expect(isSelectionOpen('43', '43')).toBe(true);
  });
  it('closes the old selection when the Sheet changes week', () => {
    expect(isSelectionOpen('43', '45')).toBe(false);
  });
});