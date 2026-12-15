import { useCallback, useEffect, useRef, useState } from 'react';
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
        [contactId, setContactId] = useState(''),
        [text, setText] = useState(''),
        [sending, setSending] = useState(false),
        [sendError, setSendError] = useState(null);

    const box = useRef(null);
    const pendingLoad = useRef(null);
    const activeThread = thread?.other &&
        (!contactId || String(thread.other.id) === contactId) ? thread : null;
    const lastMessageId = activeThread?.messages.at(-1)?.id;
    const activeContactId = activeThread?.other.id;

    const load = useCallback(async () => {
        pendingLoad.current?.abort();
        const controller = new AbortController();
        pendingLoad.current = controller;
        try {
            const response = await api.messages(dean, contactId, controller.signal);
            if (!controller.signal.aborted) {
                setThread(response.data);
                setError(null);
            }
        } catch (err) {
            if (!controller.signal.aborted) setError(err.message);
        }
    }, [dean, contactId]);

    useEffect(() => {
        const initial = setTimeout(load, 0);
        const timer = setInterval(load, 5000);
        return () => {
            clearTimeout(initial);
            clearInterval(timer);
            pendingLoad.current?.abort();
        };
    }, [load]);

    useEffect(() => {
        if (box.current) box.current.scrollTop = box.current.scrollHeight;
    }, [activeContactId, lastMessageId]);

    const chooseContact = event => {
        setContactId(event.target.value);
        setThread(current => current && { ...current, other: null, messages: [] });
        setText('');
        setSendError(null);
        setError(null);
    };

    const send = async e => {
        e?.preventDefault();

        const body = text.trim();
        if (!body || sending || !activeThread) return;

        setSending(true);
        setSendError(null);

        try {
            await api.sendMessage(dean, body, activeThread.other.id);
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

        {thread?.contacts.length > 1 &&
            <label className="mb-4 block max-w-lg text-sm font-semibold">
                {dean ? 'Choose a Deputy Proctor' : 'Choose a Dean'}
                <select
                    value={contactId}
                    onChange={chooseContact}
                    disabled={sending}
                    className={field + ' mt-2'}
                >
                    <option value="">Select a recipient</option>
                    {thread.contacts.map(contact =>
                        <option key={contact.id} value={contact.id}>
                            {contact.name} ({contact.email}){contact.unread_count ? ` · ${contact.unread_count} unread` : ''}
                        </option>
                    )}
                </select>
            </label>
        }

        {thread?.contacts.length === 0 &&
            <p className="text-muted">No {dean ? 'Deputy Proctor' : 'Dean'} accounts are available for messaging.</p>
        }

        {thread && contactId && !activeThread && !error &&
            <p className="text-muted">Loading conversation…</p>
        }

        {activeThread &&
            <section className="overflow-hidden rounded-lg bg-white">
                <header className="flex items-center gap-4 border-b border-line p-6">
                    <div
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-soft font-bold text-primary"
                    >
                        {initials(activeThread.other.name)}
                    </div>

                    <div className="min-w-0">
                        <h2 className="break-words text-lg font-bold">{activeThread.other.name}</h2>
                        <p className="text-xs text-muted">{activeThread.other.title}</p>
                    </div>
                </header>

                <div
                    ref={box}
                    aria-live="polite"
                    className="flex h-[420px] flex-col gap-3 overflow-y-auto p-6"
                >
                    {activeThread.messages.length === 0 &&
                        <p className="m-auto text-center text-muted">
                            No messages yet. Write the first message below.
                        </p>
                    }

                    {activeThread.messages.map(m =>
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
                            placeholder={`Write a message to ${activeThread.other.name}…`}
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
