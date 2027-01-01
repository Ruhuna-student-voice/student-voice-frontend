import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import StudentFormLayout from "../components/StudentFormLayout";

import {Writer} from '../Assist'
const inputClass = "form-input";

const types = [
  { value: "complaint", label: "Complaint" },
  { value: "grievance", label: "Grievance" },
];

export default function WriteCase() {
  const navigate = useNavigate();
  const { state: draft } = useLocation();
  const [meta,setMeta]=useState(draft?.meta||{});const fileRef = useRef(null);
  const [type, setType] = useState(draft?.type ?? "complaint");
  const [subject, setSubject] = useState(draft?.subject ?? "");
  const [description, setDescription] = useState(draft?.description ?? "");
  const [files, setFiles] = useState(draft?.files ?? []);
  const addFiles = (list) => setFiles((prev) => [...prev, ...Array.from(list)]);
  const removeFile = (i) => setFiles((prev) => prev.filter((_, idx) => idx !== i));
  const onSubmit = (e) => {
    e.preventDefault();

    navigate("/submitcase", { state: { type, subject, description, files,meta } });
  };

  return (
    <StudentFormLayout step={3} title="Submit a complaint or grievance" description="Share the details that will help the reviewing team understand your case.">

      <form
        onSubmit={onSubmit}
        className="student-card write-form flex flex-col gap-4"
      >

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

        <label className="form-label">
          Subject
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Laboratory access during scheduled practical sessions"
            required
            className={inputClass}
          />
        </label>

        <label className="form-label">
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

        <Writer text={description} apply={setDescription} meta={meta} setMeta={setMeta}/>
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
            Select files or drag them here · Images, documents or videos · Up to 5 files, 5 MB each
          </p>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            accept="image/*,video/*,.pdf,.doc,.docx"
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
            className="btn btn--primary"
          >
            Continue to review
          </button>
        </div>
      </form>
    </StudentFormLayout>
  );
}
