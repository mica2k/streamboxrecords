import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SwipeFlow, type Results } from './SwipeFlow';

vi.mock('./ArtistProfile', () => ({
  Player: ({ onPlayback }: { onPlayback?: (state: { playing: boolean }) => void }) => <button onClick={() => onPlayback?.({ playing: true })}>Lancer Spotify</button>,
  ArtistProfile: () => null, LINKS: [], toEmbed: (url: string) => url, formatCompact: (value: string) => value, statusClass: () => '', statusLabel: (value: string) => value,
}));
const artist = { id: 'alice', artiste: 'Alice Wake', genre: 'Électro / expérimental', semaine: '43', embed_url: 'https://open.spotify.com/track/alice' };
const other = { ...artist, id: 'other', artiste: 'Autre artiste' };
const makeProps = () => ({ call: vi.fn().mockResolvedValue({ ok: true, status: 200, data: {} }), token: 'test-session', selection: [artist, other], bonus: [], votedId: null,
  initialSwipes: [], initialAvis: {}, closed: false, streak: 0, matches: [], results: null, remainingLabel: '', endDateLabel: '', onVoted: vi.fn(), onClosed: vi.fn(), onUnauthorized: vi.fn() });
beforeEach(() => { localStorage.clear(); localStorage.setItem('sbr_swipe_intro_seen', '1'); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('selection voting availability', () => {
  it('does not unlock from idle time, but unlocks immediately when playback starts', () => {
    vi.useFakeTimers();
    const props = makeProps();
    render(<SwipeFlow {...props} />);
    vi.advanceTimersByTime(11000);
    expect(screen.getByRole('button', { name: 'Mon étoile' })).toBeDisabled();
    expect(props.call).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Lancer Spotify' }));
    expect(screen.getByRole('button', { name: 'Mon étoile' })).toBeEnabled();
    vi.useRealTimers();
  });

  it('confirms the exact star artist before advancing and saves exactly one weekly vote', async () => {
    const props = makeProps();
    render(<SwipeFlow {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lancer Spotify' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mon étoile' }));
    expect(screen.getByRole('status')).toHaveTextContent('Alice Wake');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continuer' })).toBeEnabled());
    expect(props.call.mock.calls.filter(([payload]) => payload.action === 'vote')).toEqual([[{ action: 'vote', t: 'test-session', id: 'alice' }]]);
    expect(props.onVoted).toHaveBeenCalledWith('alice');
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByRole('article', { name: 'Autre artiste' })).toBeInTheDocument();
  });

  it('allows an optional star on bonus artists without requiring playback', async () => {
    const props = { ...makeProps(), selection: [artist], bonus: [other] };
    render(<SwipeFlow {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Lancer Spotify' }));
    fireEvent.click(screen.getByRole('button', { name: "J'aime" }));
    await waitFor(() => expect(screen.getByText('Les chiffres')).toBeVisible());
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Voir les bonus' })).toBeVisible());
    fireEvent.click(screen.getByRole('button', { name: 'Choisir parmi les artistes aimés' }));
    expect(screen.getByRole('button', { name: /Alice Wake/ })).toBeVisible();
  });

  it('hides figures before the swipe and sends listening seconds with it', async () => {
    const props = makeProps();
    const withFigures = { ...artist, auditeurs_spotify: '12345', sbr_aide: 'Studio · Distribution' };
    render(<SwipeFlow {...props} selection={[withFigures, other]} />);
    expect(screen.queryByText('Les chiffres')).toBeNull();
    expect(screen.queryByText('12345')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Lancer Spotify' }));
    fireEvent.click(screen.getByRole('button', { name: "J'aime" }));
    await waitFor(() => expect(screen.getByText('12345')).toBeVisible());
    expect(screen.getByText('Studio')).toBeVisible();
    expect(screen.getByText('Distribution')).toBeVisible();
    const swipe = props.call.mock.calls.find(([p]) => p.action === 'swipe')?.[0];
    expect(typeof swipe.ecoute_s).toBe('number');
  });

  it('shows the actual historical result through the results menu view instead of the current recap', () => {
    const props = makeProps();
    const resultArtist = { ...artist, artist_id: 'alice', stars: 4 } as unknown as NonNullable<Results['winner']>;
    localStorage.setItem('sbr_results_seen_41', '1');
    render(<SwipeFlow {...props} results={{ semaine: '41', winner: resultArtist, ranking: [resultArtist], totalVoters: 5, matches: [], myStar: 'alice' }} view={{ to: 'results', n: 1 }} />);
    expect(screen.getByText('Gagnant · Semaine 41')).toBeVisible();
    expect(screen.getByText('Tu avais vu juste !')).toBeVisible();
  });
});