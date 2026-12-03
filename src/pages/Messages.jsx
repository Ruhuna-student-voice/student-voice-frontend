import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Heading } from '../components/UI';
import { roles } from '../data';
import { api } from '../api';

const MAX = 2000;

const when = iso =>
    new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

const initials = name =>
    (name || '?')
        .split(/[\s,]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');

export default function Messages({ dean = false }) {
    const [thread, setThread] = useState(null),
        [error, setError] = useState(null),
        [text, setText] = useState(''),
        [sending, setSending] = useState(false),
        [sendError, setSendError] = useState(null);

    const box = useRef(null),
        lastCount = useRef(0);

    const load = useCallback(
        () =>
            api.messages(dean)
                .then(r => { setThread(r.data); setError(null); })
                .catch(e => setError(e.message)),
        [dean]
    );

    // Load now, then check for new messages every 5 seconds.
    useEffect(() => {
        load();
        const timer = setInterval(load, 5000);

        return () => clearInterval(timer);
    }, [load]);

    // Scroll to the newest message when the number of messages changes.
    useEffect(() => {
        const count = thread?.messages.length ?? 0;

        if (count !== lastCount.current) {
            lastCount.current = count;
            if (box.current) box.current.scrollTop = box.current.scrollHeight;
        }
    }, [thread]);

    const send = async e => {
        e?.preventDefault();

        const body = text.trim();
        if (!body || sending) return;

        setSending(true);
        setSendError(null);

        try {
            await api.sendMessage(dean, body);
            setText('');
            await load();
        } catch (err) {
            setSendError(Object.values(err.errors || {}).flat()[0] || err.message);
        } finally {
            setSending(false);
        }
    };

    const field = 'block w-full resize-none rounded-lg border border-line bg-white px-[14px] py-[14px] text-sm font-normal text-ink placeholder:text-muted';

    return <>
        <Heading
            role={dean ? roles.dean : roles.proctor}
            title="Messages"
            description={dean
                ? 'Send messages to the Deputy Proctor.'
                : 'Send messages to the Dean.'}
        />

        {error &&
            <p role="alert" className="mb-6 rounded-lg bg-[#fbeaea] p-4 text-[#b04747]">{error}</p>
        }

        {!thread && !error && <p className="text-muted">Loading messages…</p>}

        {thread &&
            <section className="overflow-hidden rounded-lg bg-white">
                <header className="flex items-center gap-4 border-b border-line p-6">
                    <div
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-soft font-bold text-primary"
                    >
                        {initials(thread.other.name)}
                    </div>

                    <div className="min-w-0">
                        <h2 className="break-words text-lg font-bold">{thread.other.name}</h2>
                        <p className="text-xs text-muted">{thread.other.title}</p>
                    </div>
                </header>

                <div
                    ref={box}
                    aria-live="polite"
                    className="flex h-[420px] flex-col gap-3 overflow-y-auto p-6"
                >
                    {thread.messages.length === 0 &&
                        <p className="m-auto text-center text-muted">
                            No messages yet. Write the first message below.
                        </p>
                    }

                    {thread.messages.map(m =>
                        <div
                            key={m.id}
                            className={`max-w-[80%] ${m.mine ? 'self-end text-right' : 'self-start'}`}
                        >
                            <p
                                className={`whitespace-pre-wrap break-words rounded-lg px-4 py-3 text-left ${m.mine ? 'bg-primary text-white' : 'bg-soft text-ink'}`}
                            >
                                {m.body}
                            </p>
                            <p className="mt-1 text-[11px] text-muted">
                                {when(m.sent_at)}{m.mine && m.read ? ' · Read' : ''}
                            </p>
                        </div>
                    )}
                </div>

                <form onSubmit={send} className="space-y-3 border-t border-line p-6">
                    <label className="block text-[13px] font-semibold">
                        <span className="sr-only">Message</span>
                        <textarea
                            value={text}
                            maxLength={MAX}
                            rows={3}
                            onChange={e => setText(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    send();
                                }
                            }}
                            placeholder={`Write a message to ${thread.other.name}…`}
                            className={field}
                        />
                    </label>

                    <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-muted">
                            Enter to send · Shift + Enter for a new line · {text.length}/{MAX}
                        </p>

                        <Button type="submit" disabled={sending || !text.trim()}>
                            {sending ? 'Sending…' : 'Send'}
                        </Button>
                    </div>

                    {sendError &&
                        <p role="alert" className="rounded-lg bg-[#fbeaea] p-3 text-[#b04747]">{sendError}</p>
                    }
                </form>
            </section>
        }
    </>;
}
