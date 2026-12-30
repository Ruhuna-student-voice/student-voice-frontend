// useRef = point at the hidden file input, useState = values that change
import { useRef, useState } from "react";
// useNavigate = go to another page using code
import { useNavigate } from "react-router-dom";
// icons used in this page
import {
  TriangleAlert, Gavel, ChevronDown, ArrowLeft, ArrowRight,
  Sparkles, UploadCloud, FileText, X,
} from "lucide-react";
// progress bar component
import StepProgress from "../components/StepProgress";
// AI functions: suggest a category, and write a short summary
import { summarizeCase } from "../services/api";

// category list shown in the dropdown
const CATEGORIES = [
  "Campus Facilities & Hostels",
  "Academic & Examinations",
  "Financial & Fees",
  "Harassment & Discipline",
  "Library & IT Services",
  "Other",
];

// the two submission types shown as cards
const TYPES = [
  { value: "complaint", title: "Complaint", text: "Campus service or facility issue", Icon: TriangleAlert },
  { value: "grievance", title: "Grievance", text: "Formal academic or fairness appeal", Icon: Gavel },
];

// classes shared by all inputs
const inputClass =
  "w-full rounded-2xl border border-outline bg-white px-4 py-3 text-sm text-navy " +
  "placeholder:text-slate-500 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

// classes shared by all labels
const labelClass = "mb-2 block text-sm font-medium text-navy";

// turn bytes into KB / MB for display
const formatSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export default function WriteCase() {
  const navigate = useNavigate();
  // points at the hidden <input type="file">
  const fileRef = useRef(null);

  // what the student typed / chose
  const [type, setType] = useState("complaint");
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);

  // true while a file is being dragged over the upload box
  const [dragging, setDragging] = useState(false);

  // AI state
  const [aiLoading, setAiLoading] = useState(false);
  const [summary, setSummary] = useState("");
   const [aiSummary, setAiSummary] = useState("");
  const [aiError, setAiError] = useState("");

  // add new files to the list / remove one by its position
  const addFiles = (list) => setFiles((prev) => [...prev, ...Array.from(list)]);
  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  // runs when the student clicks the AI button
  const askAi = async () => {
    setAiError("");
    // description must be at least 30 characters
    if (description.trim().length < 30) {
      setAiError("Please write at least 30 characters first so the AI can understand your case.");
      return;
    }
    setAiLoading(true);
    try {
            // ask the backend (AI) for a short summary.
      // The student still writes the subject and picks the category by himself.
      const sum = await summarizeCase(description);
      // api.js gives us only the data, so it is sum.summary (not sum.data.summary)
      // keep the summary to show on screen, and to send to the backend later
      setSummary(sum.summary);
      setAiSummary(sum.summary);
    } catch {
      setAiError("AI is unavailable right now. You can continue without the summary.");
    }
    setAiLoading(false);
  };

  // replace the long description with the short AI summary
  const useSummary = () => {
    setDescription(summary);
    setSummary("");
  };

  // runs when the form is submitted (button click or Enter key)
  const onSubmit = (e) => {
    e.preventDefault();
    // go to the review page and carry the case with us
       navigate("/submit/review", { state: { type, category, subject, description, aiSummary, files } });
  };

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
      {/* white card with soft shadow */}
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/80 md:p-8">
        {/* progress bar */}
        <StepProgress current={3} />

        <hr className="my-6 border-slate-200" />

        <h2 className="text-2xl font-bold text-navy">Describe Your Case</h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose the submission type, provide clear details, and attach any supporting evidence.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          {/* ---------- Complaint / Grievance cards ---------- */}
          <div>
            <span className={labelClass}>Submission Type</span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Case type">
              {TYPES.map(({ value, title, text, Icon }) => {
                const active = type === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setType(value)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition
                      ${active ? "border-brand bg-purple-50" : "border-outline bg-white hover:border-brand/50"}`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
                        ${active ? "bg-purple-100 text-brand" : "bg-slate-100 text-navy"}`}
                    >
                      <Icon size={20} />
                    </span>
                    <span>
                      <strong className="block text-sm text-navy">{title}</strong>
                      <small className="text-xs text-slate-600">{text}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ---------- Category + Subject ---------- */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <div>
              <label htmlFor="category" className={labelClass}>Category</label>
              <div className="relative">
                {/* the AI can fill this, or the student can choose */}
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`${inputClass} appearance-none pr-10`}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-navy" />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className={labelClass}>Subject</label>
              <input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your case"
                className={inputClass}
              />
            </div>
          </div>

          {/* ---------- Description + AI ---------- */}
          <div>
            <label htmlFor="description" className={labelClass}>Case Description</label>
            <textarea
              id="description"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened, when and where, who was involved, and the outcome you are seeking..."
              className={`${inputClass} resize-y`}
            />

            {/* AI button + hint on one row */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={askAi}
                disabled={aiLoading}
                className="flex items-center gap-2 rounded-xl border border-brand bg-purple-50 px-4 py-2
                  text-sm font-semibold text-brand transition hover:bg-purple-100
                  disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles size={16} />
                               {aiLoading ? "AI is analyzing..." : "Summarize with AI"}
              </button>
              <span className="text-xs text-slate-500">You can still edit everything after the AI fills it.</span>
            </div>

            {aiError && <p className="mt-2 text-xs text-error" role="alert">{aiError}</p>}

            {/* AI summary box, shown after the AI finished */}
            {summary && (
              <div className="mt-3 rounded-2xl border border-purple-200 bg-purple-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-brand">
                  <Sparkles size={14} /> AI Summary
                </p>
                <p className="mt-2 text-sm text-navy">{summary}</p>
                <button
                  type="button"
                  onClick={useSummary}
                  className="mt-3 text-xs font-semibold text-brand underline-offset-2 hover:underline"
                >
                  Use this summary as my description
                </button>
              </div>
            )}
          </div>

          {/* ---------- Evidence upload (click or drag & drop) ---------- */}
          <div>
            <span className={labelClass}>Supporting Evidence (Optional)</span>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition
                ${dragging ? "border-brand bg-purple-50" : "border-outline bg-slate-50"}`}
            >
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-brand">
                <UploadCloud size={22} />
              </span>
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="mt-3 text-sm font-semibold text-brand hover:underline"
              >
                Upload supporting evidence
              </button>
              <p className="mt-1 text-xs text-slate-500">
                                Select files or drag them here · JPG, PNG, PDF or Word · max 5 files, 5 MB each
              </p>
              <input
                ref={fileRef}
                type="file"
                multiple
                hidden
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
              />
            </div>

            {/* list of chosen files */}
            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <li
                    key={f.name + i}
                    className="flex items-center gap-3 rounded-xl border border-outline bg-white px-3 py-2"
                  >
                    <FileText size={18} className="shrink-0 text-brand" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-navy">{f.name}</span>
                      <span className="text-xs text-slate-500">{formatSize(f.size)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label={`Remove ${f.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <hr className="border-slate-200" />

          {/* bottom row: Back on the left, Review on the right */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("/submit/otp")}
              className="flex items-center gap-2 rounded-xl border border-outline bg-white px-5 py-2.5
                text-sm font-semibold text-navy transition hover:bg-surface"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            {/* disabled until subject, description and category are filled */}
            <button
              type="submit"
              disabled={!subject.trim() || !description.trim() || !category}
              className="flex items-center gap-2 rounded-2xl bg-brand px-6 py-3 text-sm font-semibold
                text-white shadow-lg shadow-brand/30 transition hover:opacity-90
                disabled:cursor-not-allowed disabled:opacity-50"
            >
              Review Submission
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}