import { useCallback, useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { MessageCircle, X, RotateCcw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import logo from '@/assets/sbr-logo.webp';

const STORAGE_KEY = 'sbr-chat-conversation';

const loadMessages = (): UIMessage[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? (parsed as UIMessage[]) : [];
  } catch {
    return [];
  }
};

const transport = new DefaultChatTransport({
  api: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`,
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
  },
});

const ChatWidget = () => {
  const { t } = useLanguage();
  const c = t.chat;
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [initialMessages] = useState<UIMessage[]>(loadMessages);
  const composerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const focusTextarea = () => composerRef.current?.querySelector('textarea')?.focus();

  const { messages, sendMessage, status, error, setMessages } = useChat({
    id: 'sbr-chat',
    messages: initialMessages,
    transport,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* quota or private mode — ignore */
    }
  }, [messages]);

  const focusInput = useCallback(() => {
    window.requestAnimationFrame(() => focusTextarea());
  }, []);

  useEffect(() => {
    if (open) focusInput();
  }, [open, focusInput]);

  useEffect(() => {
    if (status === 'ready') focusInput();
  }, [status, focusInput]);

  const closePanel = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  // Close on Escape or click outside + keep focus inside the panel (Tab trap)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closePanel();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        !launcherRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open, closePanel]);

  const busy = status === 'submitted' || status === 'streaming';

  const contextualSuggestions = (() => {
    const path = location.pathname;
    if (path.startsWith('/demos')) return [c.s1, c.s2, c.s4];
    if (path.startsWith('/vision')) return [c.s5, c.s2];
    if (path.startsWith('/contact')) return [c.s6, c.s2];
    return [c.s1, c.s2, c.s3];
  })();

  const send = (text: string) => {
    const value = text.trim();
    if (!value || busy) return;
    setInput('');
    void sendMessage({ text: value });
    focusInput();
  };

  const clear = () => {
    setMessages([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    focusInput();
  };

  const textOf = (message: UIMessage) =>
    message.parts
      .map((part) => (part.type === 'text' ? part.text : ''))
      .join('')
      .trim();

  return (
    <>
      <button
        type="button"
        ref={launcherRef}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? c.close : c.open}
        aria-expanded={open}
        aria-controls="sbr-chat-panel"
        className={cn(
          'fixed bottom-5 right-5 z-[60] flex min-h-11 items-center gap-2 rounded-[10px] border border-primary/40 bg-background px-4 py-3',
          'font-ui text-xs uppercase tracking-widest text-foreground shadow-lg transition-all duration-300',
          'hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{open ? c.close : c.button}</span>
        {!open && messages.length === 0 && (
          <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
        )}
      </button>

      {open && (
        <section
          ref={panelRef}
          id="sbr-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-label={c.title}
          className={cn(
            'fixed bottom-[5.5rem] right-3 left-3 z-[60] flex max-h-[70vh] flex-col overflow-hidden rounded-[10px]',
            'border border-border bg-background shadow-2xl sm:left-auto sm:w-[24rem] animate-fade-in',
          )}
        >
          <header className="flex items-start gap-3 border-b border-border px-4 py-3">
            <img src={logo} alt="" aria-hidden className="mt-0.5 h-8 w-8 shrink-0 rounded-full object-contain" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-base leading-tight text-foreground">{c.title}</p>
              <p className="font-ui text-[11px] leading-tight text-muted-foreground">{c.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={clear}
              aria-label={c.clear}
              title={c.clear}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-[10px] p-1.5 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={closePanel}
              aria-label={c.close}
              title={c.close}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-[10px] p-1.5 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <Conversation className="flex-1">
            <ConversationContent
              className="gap-3 p-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.length === 0 && (
                <div className="space-y-4">
                  <p className="font-ui text-sm leading-relaxed text-foreground">{c.greeting}</p>
                  <div className="flex flex-col items-start gap-2" role="list">
                    {contextualSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        role="listitem"
                        onClick={() => send(suggestion)}
                        className="min-h-11 rounded-[10px] border border-border px-3 py-1.5 text-left font-ui text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => {
                const text = textOf(message);
                if (!text) return null;
                return (
                  <Message from={message.role} key={message.id}>
                    <MessageContent
                      className={cn(
                        'font-ui text-sm',
                        message.role === 'assistant' && 'bg-transparent p-0 text-foreground',
                        message.role === 'user' && 'bg-primary text-primary-foreground',
                      )}
                    >
                      <MessageResponse>{text}</MessageResponse>
                    </MessageContent>
                  </Message>
                );
              })}

              {status === 'submitted' && (
                <Shimmer className="font-ui text-sm">{c.thinking}</Shimmer>
              )}
              {error && (
                <p role="alert" className="font-ui text-xs text-destructive">
                  {c.error}
                </p>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border p-3" ref={composerRef}>
            <PromptInput
              onSubmit={(_, event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <PromptInputTextarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={c.placeholder}
                className="font-ui text-sm"
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit status={status} disabled={!input.trim() && !busy} />
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 font-ui text-[10px] leading-tight text-muted-foreground">{c.disclaimer}</p>
          </div>
        </section>
      )}
    </>
  );
};

export default ChatWidget;
