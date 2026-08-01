import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Navbar from '@/components/Navbar';
import FooterSection from '@/components/FooterSection';

type State = 'loading' | 'valid' | 'invalid' | 'already' | 'done' | 'error';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const UnsubscribePage = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [state, setState] = useState<State>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setState('invalid');
      return;
    }
    (async () => {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: SUPABASE_KEY } }
        );
        const data = await res.json();
        if (data?.valid) setState('valid');
        else if (data?.reason === 'already_unsubscribed') setState('already');
        else setState('invalid');
      } catch {
        setState('error');
      }
    })();
  }, [token]);

  const confirm = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('handle-email-unsubscribe', {
        body: { token },
      });
      if (error) throw error;
      setState(data?.success ? 'done' : 'already');
    } catch {
      setState('error');
    } finally {
      setBusy(false);
    }
  };

  const messages: Record<State, string> = {
    loading: 'Checking your link…',
    valid: 'Confirm that you no longer want to receive emails from Streambox Records.',
    invalid: 'This unsubscribe link is invalid or has expired.',
    already: 'You are already unsubscribed.',
    done: 'You have been unsubscribed. You will no longer receive emails from us.',
    error: 'Something went wrong. Please try again later.',
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="max-w-xl mx-auto px-6 pt-40 pb-32">
        <h1 className="font-display text-4xl mb-6">Unsubscribe</h1>
        <p className="font-ui text-sm text-muted-foreground mb-8">{messages[state]}</p>
        {state === 'valid' && (
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="rounded-[10px] bg-primary text-primary-foreground px-6 py-3 font-ui text-xs tracking-widest small-caps disabled:opacity-60"
          >
            {busy ? 'Processing…' : 'Confirm unsubscribe'}
          </button>
        )}
        <div className="mt-10">
          <Link to="/" className="font-ui text-xs tracking-widest small-caps text-primary">
            Back to home
          </Link>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default UnsubscribePage;