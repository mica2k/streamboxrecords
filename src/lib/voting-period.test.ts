import { describe, expect, it, vi } from 'vitest';
import { isSelectionOpen, votingTarget } from '../../supabase/functions/_shared/voting-period';

describe('two-week selection voting', () => {
  it('targets November 1 at 23:59 Brussels for the selection opened October 19', () => {
    expect(votingTarget('2026-10-19T11:14:40.975983Z')).toBe('2026-11-01T22:59:59.000Z');
  });
  it('adds seven calendar days after Sunday across the Brussels clock change', () => {
    expect(votingTarget('2026-10-12T08:00:00Z')).toBe('2026-10-25T22:59:59.000Z');
  });
  it('keeps the current Sheet selection open even after its target Sunday', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-02T10:00:00Z'));
    try {
      expect(Date.now()).toBeGreaterThan(new Date(votingTarget('2026-10-19T11:14:40Z')).getTime());
      expect(isSelectionOpen('43', '43')).toBe(true);
    } finally { vi.useRealTimers(); }
  });
  it('closes the old selection when the Sheet changes week', () => {
    expect(isSelectionOpen('43', '45')).toBe(false);
  });
});