import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ChevronRight, MessageCircle, X } from 'lucide-react';
// The guideline text (same data the Guidelines page uses)
import { GUIDELINES } from '../data/guidelines';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([
    { from: 'bot', text: 'Hi! Tap a question below and I will answer it from the official guidelines.' },
  ]);
  // true while the bot is "typing"
  const [loading, setLoading] = useState(false);
  // the empty spot at the end of the messages (we scroll to it)
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, loading, open]);

  // runs when the student taps a question
  const ask = async (g) => {
    if (loading) return;
    setMsgs((m) => [...m, { from: 'user', text: g.question }]);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setMsgs((m) => [...m, { from: 'bot', text: g.description, guideline: g }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div className="flex h-[32rem] max-h-[80vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
          {/* header */}
          <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand">
              <Bot size={18} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Student Voice Assistant</p>
              <p className="text-xs text-slate-300">Answers from the official guidelines</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg p-1.5 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>

          {/* messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.from === 'user'
                      ? 'rounded-br-md bg-brand text-white'
                      : 'rounded-bl-md bg-white text-navy shadow-sm ring-1 ring-slate-200'
                  }`}
                >
                  {m.text}
                  {m.guideline && (
                    <Link
                      to={`/guidelines#${m.guideline.id}`}
                      onClick={() => setOpen(false)}
                      className="mt-2 block text-xs font-semibold text-brand hover:underline"
                    >
                      Read the full guideline
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {/* typing dots */}
            {loading && (
              <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* questions (tap only, no typing) */}
          <div className="max-h-52 space-y-1.5 overflow-y-auto border-t border-slate-200 bg-white p-3">
            <p className="px-1 text-[0.7rem] font-semibold uppercase tracking-wide text-slate-500">Choose a question</p>
            {GUIDELINES.map((g) => (
              <button
                key={g.id}
                disabled={loading}
                onClick={() => ask(g)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-left text-xs font-medium text-navy transition hover:border-brand hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {g.question}
                <ChevronRight size={14} className="shrink-0 text-brand" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* round chat button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Toggle chat"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/40 transition hover:scale-105 active:scale-95"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}