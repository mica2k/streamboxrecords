import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fr from '@/translations/fr.json';
import DemosPage from './DemosPage';

const mocks = vi.hoisted(() => ({ insert: vi.fn(), invoke: vi.fn() }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: fr, lang: 'fr' }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ insert: mocks.insert }), functions: { invoke: mocks.invoke } },
}));
vi.mock('@/components/Navbar', () => ({ default: () => null }));
vi.mock('@/components/FooterSection', () => ({ default: () => null }));
vi.mock('@/components/SEO', () => ({ default: () => null }));
vi.mock('@/components/SubmissionSuccess', () => ({ default: () => <div role="status">Received</div> }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.insert.mockResolvedValue({ error: null });
  mocks.invoke.mockResolvedValue({ error: null });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const reachFinalStep = () => {
  fireEvent.change(screen.getByLabelText(fr.demos.artistName), { target: { value: 'Test Artist' } });
  fireEvent.change(screen.getByLabelText(fr.demos.email), { target: { value: 'artist@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: fr.demos.next }));
  fireEvent.change(screen.getByLabelText(fr.demos.projectTitle), { target: { value: 'Test Song' } });
  fireEvent.click(screen.getByRole('button', { name: fr.demos.next }));
  fireEvent.change(screen.getByLabelText(fr.demos.musicLink), { target: { value: 'https://soundcloud.com/test/song' } });
  fireEvent.click(screen.getByRole('button', { name: fr.demos.next }));
};

describe('explicit final submission', () => {
  it('does not send during the three Next clicks or an implicit form submit', () => {
    const { container } = render(<DemosPage />);
    const form = container.querySelector('form');
    if (!form) throw new Error('Missing form');
    fireEvent.submit(form);
    reachFinalStep();
    fireEvent.submit(form);
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(screen.getByLabelText(fr.demos.message)).toBeInTheDocument();
  });

  it('sends exactly once from the final button and then shows confirmation', async () => {
    render(<DemosPage />);
    reachFinalStep();
    fireEvent.change(screen.getByLabelText(fr.demos.message), { target: { value: 'Completed at the final step' } });
    const button = screen.getByRole('button', { name: fr.demos.submit });
    const form = button.closest('form');
    if (!form) throw new Error('Missing form');
    // jsdom does not populate submitter for the button's default submit action.
    const event = new Event('submit', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'submitter', { value: button });
    fireEvent(form, event);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Received'));
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({
      artist_name: 'Test Artist', project_title: 'Test Song', message: 'Completed at the final step',
    }));
    expect(mocks.invoke).toHaveBeenCalledTimes(2);
  });
});