import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { voice } from "./voice";
import { Sparkles, MessageCircle } from "lucide-react";
import "./voice.css";
export function Writer({ text, apply, meta, setMeta }) {
  const [options, setOptions] = useState({});
  const [suggest, setSuggest] = useState("");
  const [draft, setDraft] = useState("");
  const [message, note] = useState("");
  useEffect(() => {
    voice("options")
      .then(setOptions)
      .catch((e) => note(e.message));
  }, []);
  useEffect(() => {
    if (!options.classify || text.trim().length < 6) return;
    let active = true;
    const t = setTimeout(
      () =>
        voice("assist", { text, mode: "analyse" })
          .then((d) => {
            if (active) setSuggest(d.category);
          })
          .catch(() => {}),
      800,
    );
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [text, options]);
  async function improve(mode) {
    note("Preparing suggestion…");
    try {
      const d = await voice("assist", { text, mode });
      setDraft(d.draft);
      note(
        d.fallback
          ? "Basic formatting only · local model offline."
          : d.draft
            ? "Review facts before accepting."
            : "Local writing model unavailable. You can continue with your original text.",
      );
    } catch (e) {
      note(e.message);
    }
  }
  return (
    <section className="vx panel">
      <div className="pair">
        {[
          ["category", "categories"],
          ["location", "locations"],
        ].map(([key, list]) => (
          <label key={key}>
            {key === "category" ? "Category" : "Incident location"}
            <select
              value={meta[key] || ""}
              onChange={(e) => setMeta({ ...meta, [key]: e.target.value })}
            >
              <option value="">Select if applicable</option>
              {options[list]?.split(",").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {suggest && text.length >= 6 && suggest !== meta.category && (
        <button
          type="button"
          onClick={() => setMeta({ ...meta, category: suggest })}
        >
          <Sparkles size={16} />
          Use suggested category · {suggest}
        </button>
      )}
      {options.writing && text.trim() && (
        <div>
          {["write", "translate"].map((m) => (
            <button key={m} type="button" onClick={() => improve(m)}>
              {m === "write" ? "Improve with AI" : "Translate to English"}
            </button>
          ))}
        </div>
      )}
      <small role="status">{message}</small>
      {draft && (
        <div>
          <p>{draft}</p>
          <button
            type="button"
            onClick={() => {
              apply(draft);
              setDraft("");
            }}
          >
            Use suggestion
          </button>
          <button type="button" onClick={() => setDraft("")}>
            Keep original
          </button>
        </div>
      )}
    </section>
  );
}
export function Chat() {
  const { pathname } = useLocation();
  const [enabled, enable] = useState(false);
  useEffect(() => {
    voice("options")
      .then((d) => enable(d.chat))
      .catch(() => {});
  }, []);
  const [open, toggle] = useState(false),
    [q, set] = useState(""),
    [result, show] = useState({});
  if (!enabled || /^\/(staff|supuni|dean|deputy|workspace)/.test(pathname))
    return null;
  async function ask(text) {
    try {
      show(await voice("chat", { text }));
      set("");
    } catch (e) {
      show({ answer: e.message });
    }
  }
  return (
    <div className="vx bot">
      {open && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <h3>Student Assistant</h3>
          <small>
            Ask about the process. Keep codes and personal details private.
          </small>
          <div>
            {["Submit", "Track", "OTP", "Lost reference"].map((x) => (
              <button type="button" key={x} onClick={() => ask(x)}>
                {x}
              </button>
            ))}
          </div>
          <p aria-live="polite">{result.answer}</p>
          {result.path && (
            <Link to={result.path} onClick={() => toggle(false)}>
              Open guide or form →
            </Link>
          )}
          <input
            required
            maxLength={400}
            placeholder="Ask a question"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <button>Send</button>
        </form>
      )}
      <button className="solid" onClick={() => toggle(!open)}>
        <MessageCircle size={17} />
        {open ? "Close" : "Help"}
      </button>
    </div>
  );
}
export function Insight({ id, choose }) {
  const [a, set] = useState({}),
    [msg, note] = useState("");
  useEffect(() => {
    voice("insight/" + id)
      .then(set)
      .catch((e) => note(e.message));
  }, [id]);
  return (
    <section className="vx panel">
      <h3>
        <Sparkles size={19} /> Officer assistance
      </h3>
      <ul>
        {a.bullets?.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
      {a.priority && (
        <p>
          {a.reason}{" "}
          {choose ? (
            <button onClick={() => choose(a.priority)}>
              Select {a.priority} priority
            </button>
          ) : (
            <strong>Suggested priority · {a.priority}</strong>
          )}
        </p>
      )}
      <small>Read the complete statement before acting.</small>
      <details>
        <summary>Similar cases ({a.matches?.length || 0})</summary>
        {a.matches?.map((m) => (
          <details key={m.id}>
            <summary>
              {m.reference} · {m.subject} · {m.score}% match
            </summary>
            <p>{m.description}</p>
            <button
              onClick={() =>
                voice("link", { a: id, b: m.id })
                  .then(() => voice("insight/" + id))
                  .then(set)
                  .then(() => note("Linked"))
                  .catch((e) => note(e.message))
              }
            >
              Link cases
            </button>
          </details>
        ))}
      </details>
      <details>
        <summary>Audit trail</summary>
        {a.history?.map((h) => (
          <p key={h.id}>
            {h.created_at} · {h.actor} · {h.action}
          </p>
        ))}
      </details>
      {msg}
    </section>
  );
}
export function InboxBadge() {
  const [count, set] = useState(0);
  useEffect(() => {
    const refresh = () =>
      voice("unread")
        .then((d) => set(d.count))
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 12000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span aria-live="polite">
      Notifications {count > 0 ? "(" + count + ")" : ""} &amp; SLA
    </span>
  );
}
