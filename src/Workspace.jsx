import Campus from "./Campus";
import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, useParams } from "react-router-dom";
import { api, clearStaffSession } from "./api";
import { voice } from "./voice";
import crest from "./assets/uni-logo.jpeg";
import {
  LayoutDashboard,
  Users,
  Clock,
  Sparkles,
  MapPin,
  Bell,
  History,
  Database,
  Settings,
  ChartColumn,
} from "lucide-react";

const icons = {
  Overview: LayoutDashboard,
  Staff: Users,
  SLA: Clock,
  AI: Sparkles,
  Locations: MapPin,
  Notifications: Bell,
  Audit: History,
  Backups: Database,
  Settings,
  Analytics: ChartColumn,
};
const titles = {
  Overview: "Administration overview",
  Staff: "Staff & roles",
  SLA: "SLA & routing",
  AI: "AI settings",
  Locations: "Campus locations",
  Notifications: "Notifications",
  Audit: "Audit logs",
  Backups: "Backup management",
  Settings: "System settings",
  Analytics: "Dean analytics",
};
const homes = {
  Dean: "/dean",
  "Deputy Proctor": "/deputy-proctor",
  Chairperson: "/supuni/chairperson",
  "Deputy Counselling": "/supuni/counselling",
};
const groups = {
  AI: {
    classify: "Category suggestions",
    priority: "Priority recommendations",
    writing: "Student writing assistant",
    summary: "Officer summaries",
    duplicates: "Duplicate detection",
    threshold: "Minimum similarity (%)",
    chat: "Student chatbot",
    faq: "Additional FAQ · keywords|answer per line",
  },
  Settings: {
    categories: "Categories · comma separated",
    otp: "OTP lifetime (minutes)",
    session: "Staff session (minutes)",
    mfa: "Require email codes for all staff",
    upload: "Upload limit per file (1–5 MB)",
  },
  SLA: {
    days: "Default resolution days",
    auto: "Escalate overdue cases to Dean",
    reminders: "Deadline reminders",
    leastBusy: "Assign complaints to least busy deputy by default",
  },
  Notifications: {
    alerts: "Staff activity inbox",
    email: "Email deadline alerts to responsible staff",
  },
  Backups: {
    backup: "Daily encrypted SQLite snapshot at 02:00 server time",
    retention: "Retention (days)",
  },
  Locations: { locations: "Campus locations · comma separated" },
};
function Grid({ rows }) {
  const keys = Object.keys(rows[0] || {});
  return rows.length ? (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k}>{r[k]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No entries in this view.</p>
  );
}
function Admin({ page }) {
  const [place, locate] = useState("");
  const [d, set] = useState(),
    [notice, note] = useState(""),
    [staff, edit] = useState(),
    [q, search] = useState("");
  useEffect(() => {
    voice("admin")
      .then(set)
      .catch((e) => note(e.message));
  }, []);
  if (!d) return <p>{notice || "Checking access…"}</p>;
  const { settings: s, files, logs } = d;
  const change = (k, v) => set({ ...d, settings: { ...s, [k]: v } });
  async function save(path, data) {
    try {
      note("Saving…");
      await voice(path, data);
      set(await voice("admin"));
      edit(null);
      note("Saved");
    } catch (e) {
      note(e.message);
    }
  }
  const audit = logs.filter((x) =>
    Object.values(x).join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  const csv = [
    "Time,Actor,Action",
    ...audit.map((x) =>
      [x.created_at, x.actor, x.action]
        .map((v) => '" ' + v.replaceAll('"', '""') + '"')
        .join(","),
    ),
  ].join("\n");
  return (
    <>
      <p role="status">{notice}</p>
      {page === "Overview" && (
        <div className="pair">
          {Object.entries({
            "Active staff": d.staff.filter((x) => x.role !== "inactive").length,
            Categories: s.categories.split(",").length,
            Locations: s.locations.split(",").length,
            "Database snapshots": files.length,
          }).map(([label, value]) => (
            <article key={label}>
              {label}
              <h2>{value}</h2>
            </article>
          ))}
        </div>
      )}
      {page === "Overview" && (
        <article>
          <h3>Service configuration</h3>
          <Grid rows={[d.health]} />
        </article>
      )}
      {["Overview", "Audit"].includes(page) && (
        <article>
          <h3>Administrative activity · read only</h3>
          {page === "Audit" && (
            <>
              <input
                placeholder="Filter by time, action or actor"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <a
                download="audit.csv"
                href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
              >
                Export CSV
              </a>
            </>
          )}
          <Grid
            rows={audit
              .slice(0, page === "Audit" ? 500 : 6)
              .map((x) => ({
                Time: x.created_at,
                Actor: x.actor,
                Action: x.action,
              }))}
          />
        </article>
      )}
      {page === "Staff" && (
        <article>
          <button className="solid" onClick={() => edit({ role: "dcsc" })}>
            + Add staff
          </button>
          {staff && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save("staff", staff);
              }}
            >
              {["name", "email", "password"].map((k) => (
                <label key={k}>
                  {k}
                  {k === "password" && staff.id
                    ? " (blank keeps existing password)"
                    : ""}
                  <input
                    type={k === "name" ? "text" : k}
                    autoComplete="off"
                    required={!staff.id || k !== "password"}
                    value={staff[k] || ""}
                    onChange={(e) => edit({ ...staff, [k]: e.target.value })}
                  />
                </label>
              ))}
              <select
                value={staff.role}
                onChange={(e) => edit({ ...staff, role: e.target.value })}
              >
                {[
                  "dcsc",
                  "chairperson",
                  "deputy_proctor",
                  "dean",
                  "inactive",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <button>Save staff</button>
              <button type="button" onClick={() => edit(null)}>
                Cancel
              </button>
            </form>
          )}
          <input
            placeholder="Search staff"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <Grid
            rows={d.staff
              .filter((x) =>
                JSON.stringify(x).toLowerCase().includes(q.toLowerCase()),
              )
              .map((u) => ({
                Name: u.name,
                Email: u.email,
                Role: u.role,
                Access:
                  u.role === "super_admin" ? (
                    "System only"
                  ) : (
                    <button onClick={() => edit(u)}>Edit</button>
                  ),
              }))}
          />
        </article>
      )}
      {groups[page] && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save("settings", s);
          }}
        >
          <article className="pair">
            {Object.entries(groups[page]).map(([k, label]) => (
              <label key={k}>
                {label}
                {typeof s[k] === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={s[k]}
                    onChange={(e) => change(k, e.target.checked)}
                  />
                ) : k === "faq" ? (
                  <textarea
                    value={s[k] || ""}
                    onChange={(e) => change(k, e.target.value)}
                  />
                ) : (
                  <input
                    required
                    type={typeof s[k] === "number" ? "number" : "text"}
                    value={s[k]}
                    onChange={(e) =>
                      change(
                        k,
                        e.target.type === "number"
                          ? +e.target.value
                          : e.target.value.replace(/, +/g, ","),
                      )
                    }
                  />
                )}
              </label>
            ))}
          </article>
          {page === "Locations" && (
            <article>
              <h3>Campus map</h3>Select a location and click the map to set its
              pin. Save changes to publish.
              <select value={place} onChange={(e) => locate(e.target.value)}>
                <option value="">Choose location</option>
                {s.locations.split(",").map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <Campus
                points={s.points}
                select={locate}
                pin={
                  place
                    ? (coords) =>
                        change("points", { ...s.points, [place]: coords })
                    : null
                }
              />
            </article>
          )}
          {page === "SLA" && (
            <article>
              <h3>Category rules</h3>
              <p>
                Grievances stay with the Chairperson. Deputy assignment is for
                complaints only.
              </p>
              <Grid
                rows={s.categories
                  .split(",")
                  .map((c) => ({
                    Category: c,
                    Days: (
                      <input
                        type="number"
                        min="1"
                        max="365"
                        value={s.deadlines?.[c] ?? s.days}
                        onChange={(e) =>
                          change("deadlines", {
                            ...s.deadlines,
                            [c]: +e.target.value,
                          })
                        }
                      />
                    ),
                    Deputy: (
                      <input
                        type="checkbox"
                        checked={s.routing?.[c] ?? s.leastBusy}
                        onChange={(e) =>
                          change("routing", {
                            ...s.routing,
                            [c]: e.target.checked,
                          })
                        }
                      />
                    ),
                  }))}
              />
            </article>
          )}
          <button className="solid">Save changes</button>
        </form>
      )}
      {page === "Backups" && (
        <article>
          <button onClick={() => save("backup", {})}>Back up now</button>
          <p>
            Database only. Evidence files and application keys require separate
            backups.
          </p>
          {files.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </article>
      )}
    </>
  );
}
function Desk({ page, role }) {
  const [d, set] = useState(),
    [error, note] = useState(""),
    [filter, pick] = useState("All");
  useEffect(() => {
    const refresh = () =>
      voice("desk")
        .then(set)
        .catch((e) => note(e.message));
    refresh();
    const t = setInterval(refresh, 12000);
    return () => clearInterval(t);
  }, []);
  if (!d) return <p>{error || "Loading…"}</p>;
  const path = homes[role].startsWith("/supuni")
    ? "/supuni/investigation/"
    : homes[role] + "/cases/";
  const unread = d.events.filter((h) => h.id > d.seen);
  const link = (c) => <Link to={path + c.id}>{c.reference} →</Link>;
  if (page === "Notifications")
    return (
      <article>
        <h3>
          <Bell /> {unread.length} unread
        </h3>
        <button onClick={() => pick(filter === "Unread" ? "All" : "Unread")}>
          {filter === "Unread" ? "All" : "Unread"}
        </button>
        <button
          onClick={() =>
            voice("seen", { id: d.events[0]?.id || 0 })
              .then(() => set({ ...d, seen: d.events[0]?.id || 0 }))
              .catch((e) => note(e.message))
          }
        >
          Mark all read
        </button>
        {error}
        {(filter === "Unread" ? unread : d.events).map((h) => (
          <article key={h.id}>
            <strong>
              {h.id > d.seen ? "● " : ""}
              {h.action}
            </strong>
            <p>
              {h.created_at} · {h.actor}
            </p>
            {link(
              d.cases.find((c) => c.id === h.case_id) || {
                id: h.case_id,
                reference: "Open",
              },
            )}
          </article>
        ))}
      </article>
    );
  return (
    <article>
      {["All", "Due soon", "Overdue", "Escalated"].map((x) => (
        <button
          key={x}
          className={filter === x ? "solid" : ""}
          onClick={() => pick(x)}
        >
          {x}
        </button>
      ))}
      <Grid
        rows={d.cases
          .filter(
            (c) =>
              !["Resolved", "Closed", "Rejected"].includes(c.status) &&
              (filter === "All" ||
                (filter === "Due soon"
                  ? !c.late && c.due_date <= d.soon
                  : filter === "Overdue"
                    ? c.late
                    : c.status === "Escalated")),
          )
          .map((c) => ({
            Reference: link(c),
            Category: c.category,
            Priority: c.priority,
            Deadline: c.due_date,
            Status: (c.late ? "Overdue · " : "") + c.status,
          }))}
      />
    </article>
  );
}
function Analytics() {
  const [from, F] = useState("2020-01-01"),
    [to, T] = useState(new Date().toISOString().slice(0, 10)),
    [category, C] = useState(""),
    [a, set] = useState(),
    [places, P] = useState([]),
    [selected, S] = useState(""),
    [error, note] = useState("");
  useEffect(() => {
    voice("options")
      .then((d) => P(d.categories.split(",")))
      .catch((e) => note(e.message));
  }, []);
  useEffect(() => {
    let active = true;
    voice("analytics?" + new URLSearchParams({ from, to, category }))
      .then((d) => {
        if (active) {
          set(d);
          note("");
        }
      })
      .catch((e) => note(e.message));
    return () => {
      active = false;
    };
  }, [from, to, category]);
  const n = Object.values(a?.ratings || {}).reduce((x, y) => x + y, 0);
  return (
    <>
      <article className="pair">
        <label>
          From
          <input type="date" value={from} onChange={(e) => F(e.target.value)} />
        </label>
        <label>
          To
          <input type="date" value={to} onChange={(e) => T(e.target.value)} />
        </label>
        <select value={category} onChange={(e) => C(e.target.value)}>
          <option value="">All categories</option>
          {places.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button onClick={() => window.print()}>Print / Save PDF</button>
      </article>
      {error}
      {a && !error && (
        <>
          <div className="pair">
            {Object.entries({
              "Cases received": a.total,
              Overdue: a.overdue,
              "Mean resolution days": a.days?.toFixed(1) ?? "—",
              "Student satisfaction": n
                ? Math.round(
                    (100 * ((a.ratings[4] || 0) + (a.ratings[5] || 0))) / n,
                  ) +
                  "% · " +
                  n +
                  " responses"
                : "No ratings",
            }).map(([k, v]) => (
              <article key={k}>
                {k}
                <h2>{v}</h2>
              </article>
            ))}
          </div>
          <div className="pair">
            {["categories", "priority", "monthly", "status", "ratings"].map(
              (k) => (
                <article key={k}>
                  <h3>{k}</h3>
                  {Object.entries(a[k]).map(([name, count]) => (
                    <div key={name}>
                      {name || "Other"} · {count}
                      <progress max={a.total} value={count} />
                    </div>
                  ))}
                </article>
              ),
            )}
            <article>
              <h3>Feedback summary</h3>
              {Object.entries(a.means).map(([name, value]) => (
                <p key={name}>
                  {name} · {value}/5
                </p>
              ))}
              {n > 0 && (
                <p>Lowest average rating · {Object.keys(a.means)[0]}</p>
              )}
            </article>
            <article>
              <h3>Campus heatmap</h3>
              <p>
                Locations with five or more cases · green 5–10, amber 11–25, red
                26+
              </p>
              <Campus points={a.points} counts={a.locations} select={S} />
              {Object.entries(a.locations).map(([name, row]) => {
                const size = Object.values(row).reduce((x, y) => x + y, 0);
                return (
                  <button
                    key={name}
                    style={{
                      background:
                        "hsl(" + 110 * (1 - size / a.total) + " 86% 84%)",
                    }}
                    onClick={() => S(name)}
                  >
                    {name} · {size}
                  </button>
                );
              })}
              {a.locations[selected] && <Grid rows={[a.locations[selected]]} />}
            </article>
          </div>
        </>
      )}
    </>
  );
}
export default function Workspace() {
  const { page } = useParams(),
    role = sessionStorage.sv_staff_role,
    admin = role === "Super Admin";
  const pages = admin
    ? Object.keys(titles).slice(0, -1)
    : role === "Dean"
      ? ["Notifications", "SLA", "Analytics"]
      : ["Notifications", "SLA"];
  if (!sessionStorage.sv_staff_token || !pages.includes(page))
    return <Navigate to="/staff-login" />;
  const title = (p) => (p === "SLA" && !admin ? "SLA monitor" : titles[p]);
  return (
    <div className="vx shell">
      <aside>
        <div>
          <img src={crest} width="44" alt="University of Ruhuna" />
          <strong>
            Student Voice
            <br />
            {role}
          </strong>
        </div>
        {!admin && <Link to={homes[role]}>← Overview</Link>}
        {pages.map((p) => {
          const Icon = icons[p];
          return (
            <NavLink key={p} to={"/workspace/" + p}>
              <Icon size={17} />
              {title(p)}
            </NavLink>
          );
        })}
        <button
          onClick={async () => {
            try {
              await api.staffLogout();
            } finally {
              clearStaffSession();
              window.location.assign("/staff-login");
            }
          }}
        >
          Sign out
        </button>
      </aside>
      <main>
        <h2>{title(page)}</h2>
        {admin ? (
          <Admin key={page} page={page} />
        ) : page === "Analytics" ? (
          <Analytics />
        ) : (
          <Desk key={page} role={role} page={page} />
        )}
      </main>
    </div>
  );
}
