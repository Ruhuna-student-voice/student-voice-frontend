import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";


const inputClass =
  "block w-full rounded-md border border-line bg-white px-3.5 py-3 text-sm font-normal " +
  "placeholder:text-[#a99fac] focus:border-plum focus:outline-none";

const types = [
  { value: "complaint", label: "Complaint" },
  { value: "grievance", label: "Grievance" },
];

export default function WriteCase() {
  const navigate = useNavigate();
  const { state: draft } = useLocation();
  const fileRef = useRef(null);

  const [type, setType] = useState(draft?.type ?? "complaint");
  const [subject, setSubject] = useState(draft?.subject ?? "");
  const [description, setDescription] = useState(draft?.description ?? "");
  const [files, setFiles] = useState(draft?.files ?? []);

  const addFiles = (list) => setFiles((prev) => [...prev, ...Array.from(list)]);
  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const onSubmit = (e) => {
    e.preventDefault();
    //navigate to review page
    navigate("/submitcase", { state: { type, subject, description, files } });
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-8 min-[601px]:py-12">
        {/* 01 / 02 / 03 */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li>01 Verify details</li>
          <li className="font-bold text-plum">02 Write your case</li>
          <li>03 Review &amp; submit</li>
        </ol>

        <h2 className="text-center text-2xl font-bold text-plum-dark">
          Submit a complaint or grievance
        </h2>
        <p className="mb-6 mt-2 text-center text-xs text-muted">
          Share the details that will help the reviewing team understand your case.
        </p>

        <form
          onSubmit={onSubmit}
          className="mx-auto flex w-full max-w-[760px] flex-col gap-5 rounded-lg bg-card p-6 min-[601px]:p-8 text-justify"
        >
          {/* Complaint / Grievance */}
          <div className="grid grid-cols-1 gap-3 min-[481px]:grid-cols-2" role="radiogroup" aria-label="Case type">
            {types.map((t) => (
              <label
                key={t.value}
                className={`flex cursor-pointer items-center gap-2.5 rounded-md px-4 py-3 text-sm font-semibold ${
                  type === t.value ? "bg-lilac-soft text-plum-dark" : "bg-page text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={t.value}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                  className="accent-plum"
                />
                {t.label}
              </label>
            ))}
          </div>

          {/* Subject */}
          <label className="flex flex-col gap-2 text-xs font-semibold">
            Subject
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Laboratory access during scheduled practical sessions"
              required
              className={inputClass}
            />
          </label>

          {/* Description */}
          <label className="flex flex-col gap-2 text-xs font-semibold">
            Describe your concern
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened, when and where, who was involved, and the outcome you are seeking."
              required
              rows={4}
              className={`${inputClass} resize-y`}
            />
          </label>

          {/* Upload */}
          <div
            className="rounded-lg bg-page p-5"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
          >
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="text-xs font-bold text-plum hover:underline"
            >
              + Upload supporting evidence
            </button>
            <p className="mt-3 text-xs text-muted">
              Select files or drag them here · Images and documents
            </p>
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => addFiles(e.target.files)}
            />

            {files.length > 0 && (
              <ul className="mt-3 list-none text-xs">
                {files.map((f, i) => (
                  <li key={f.name + i} className="flex items-center justify-between py-1">
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label={`Remove ${f.name}`}
                      className="px-2 text-base text-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <button
              type="submit"
              className="w-full rounded-md bg-lilac px-6 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] min-[601px]:w-auto"
            >
              Continue to review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
