// useState stores values that change
import { useState } from "react";
// Link = clickable link, useLocation = read data from the last page, useNavigate = go to another page
import { Link, useLocation, useNavigate } from "react-router-dom";
// icons used in this page
import { CircleCheck, Paperclip, Pencil, Send } from "lucide-react";
// progress bar component
import StepProgress from "../components/StepProgress";
// submitCase talks to the backend (from src/services/api.js)
import { submitCase } from "../services/api";

// small helper: a small grey label with the value under it
// "mono" = true uses the code font (for the registration number)
const Row = ({ label, value, mono = false }) => (
  <div>
    <p className="text-xs text-slate-600">{label}</p>
    <p className={`mt-1 break-words text-sm text-navy ${mono ? "font-mono" : ""}`}>{value}</p>
  </div>
);

// turn bytes into KB / MB for display
const formatSize = (b) =>
  b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;

export default function ReviewCase() {
  // state = the case details sent from the WriteComplaint page
  const { state } = useLocation();
  // navigate() moves us to another page
  const navigate = useNavigate();

  // take each value from state (use a default if it is missing)
  const type = state?.type ?? "complaint";
  const category = state?.category ?? "";
  const subject = state?.subject ?? "";
  const description = state?.description ?? "";
  const files = state?.files ?? [];
  // NEW: the AI summary (can be empty)
  const aiSummary = state?.aiSummary ?? "";
  // the reg number was saved after the OTP step
  const regNo = sessionStorage.getItem("sv_reg") ?? "";

  // confirmed = is the checkbox ticked
  const [confirmed, setConfirmed] = useState(false);
  // error = red error message
  const [error, setError] = useState("");
  // loading = true while we wait for the backend
  const [loading, setLoading] = useState(false);

  // runs when the student clicks "Submit Official Case"
  const onSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      // FormData is used because we are sending files too
      const formData = new FormData();
      formData.append("type", type);
      formData.append("category", category);
      formData.append("subject", subject);
      formData.append("description", description);
      // NEW: send the AI summary only if there is one
      if (aiSummary) formData.append("ai_summary", aiSummary);
      // add every file (the name must be files[] for Laravel)
      files.forEach((file) => formData.append("files[]", file));

      // send everything to the backend
      const res = await submitCase(formData);

      // the token is not needed anymore, so remove it
      sessionStorage.removeItem("sv_token");
      sessionStorage.removeItem("sv_reg");

      // success: go to the success page and carry the reference number with us
      navigate("/submit/success", { state: { reference: res.reference, qr: res.qr } });
      return;
    } catch (err) {
      // something went wrong, show the message on screen
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
      {/* white card with soft shadow */}
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/80 md:p-8">
        {/* progress bar */}
        <StepProgress current={4} />

        <hr className="my-6 border-slate-200" />

        <h2 className="text-2xl font-bold text-navy">Review Your Submission</h2>
        <p className="mt-1 text-sm text-slate-600">
          Confirm all details are accurate before submitting your case to the University Grievance
          Committee.
        </p>

        {/* ---------- Box 1: verified student ---------- */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-navy">Verified Student</h3>
            <span className="flex items-center gap-1.5 text-xs font-medium text-success">
              <CircleCheck size={14} />
              OTP Verified
            </span>
          </div>
          <div className="mt-4">
            <Row label="Registration No" value={regNo || "-"} mono />
          </div>
        </section>

        {/* ---------- Box 2: case summary ---------- */}
        <section className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-navy">Case Summary</h3>
            {/* pill badge: Complaint or Grievance */}
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-brand">
              {type === "complaint" ? "Complaint" : "Grievance"}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {category && <Row label="Category" value={category} />}
            <Row label="Subject" value={subject || "Untitled case"} />
            <Row label="Description" value={description} />
            {/* NEW: show the AI summary only if there is one */}
            {aiSummary && <Row label="AI Summary" value={aiSummary} />}
          </div>

          {/* the files (only if the student added files) */}
          {files.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {files.map((f, i) => (
                <li key={f.name + i} className="flex items-center gap-2 text-sm text-navy">
                  <Paperclip size={14} className="shrink-0 text-brand" />
                  <span className="truncate">{f.name}</span>
                  <span className="shrink-0 text-xs text-slate-500">({formatSize(f.size)})</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ---------- confirm checkbox ---------- */}
        <label className="mt-5 flex items-start gap-2.5 text-sm text-navy">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand"
          />
          I confirm that this information is accurate to the best of my knowledge.
        </label>

        {/* red error message, shown only if there is an error */}
        {error && (
          <p className="mt-4 text-sm text-error" role="alert">
            {error}{" "}
            {/* if the login expired, let the student start again */}
            {error.includes("Unauthenticated") && (
              <Link to="/submit/verify" className="font-semibold underline">
                Verify again
              </Link>
            )}
          </p>
        )}

        <hr className="my-6 border-slate-200" />

        {/* bottom row: Edit on the left, Submit on the right */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-xl border border-outline bg-white px-5 py-2.5
              text-sm font-semibold text-navy transition hover:bg-surface"
          >
            <Pencil size={14} />
            Edit Case
          </button>

          {/* disabled until the box is ticked, or while loading */}
          <button
            type="button"
            onClick={onSubmit}
            disabled={!confirmed || loading}
            className="flex items-center gap-2 rounded-2xl bg-brand px-6 py-3 text-sm font-semibold
              text-white shadow-lg shadow-brand/30 transition hover:opacity-90
              disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!loading && <Send size={15} />}
            {loading ? "Submitting..." : "Submit Official Case"}
          </button>
        </div>
      </div>
    </main>
  );
}