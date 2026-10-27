import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";

export default function ReviewCase() {
  const { state } = useLocation(); // WriteCase eken enawa
  const navigate = useNavigate();

  const type = state?.type ?? "complaint";
  const subject = state?.subject ?? "";
  const description = state?.description ?? "";
  const files = state?.files ?? [];
  const regNo = state?.regNo ?? "";

  const [confirmed, setConfirmed] = useState(false);
  const [reference, setReference] = useState(null);

  const onSubmit = () => {
    // TODO: backend ekata POST karala real reference number eka gannna
    const letter = type === "complaint" ? "C" : "G";
    const num = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    setReference(`FOS-${letter}-${new Date().getFullYear()}-${num}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-8 min-[601px]:py-12">
        {/* 01 / 02 / 03 */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li>01 Verify details</li>
          <li>02 Write your case</li>
          <li className="font-bold text-plum">03 Review &amp; submit</li>
        </ol>

        <h2 className="text-center text-2xl font-bold text-plum-dark">
          Review and submit
        </h2>
        <p className="mb-6 mt-2 text-center text-xs text-muted">
          Make sure your information is accurate before sending it.
        </p>

        {/* case summary */}
        <article className="mx-auto w-full max-w-[760px] rounded-lg bg-card p-6 min-[601px]:p-8">
          <span className="inline-block rounded bg-lilac-soft px-2.5 py-1 text-[0.7rem] font-semibold text-plum-dark">
            {type === "complaint" ? "Complaint" : "Grievance"}
          </span>

          <h3 className="mb-3 mt-4 text-lg font-bold text-ink">
            {subject || "Untitled case"}
          </h3>

          <p className="mb-4 text-xs text-muted">
            {regNo && <>Student: {regNo} · </>}Contact details verified
          </p>

          <p className="mb-4 text-sm text-ink">{description}</p>

          {files.length > 0 && (
            <p className="mb-4 text-xs font-semibold text-plum">
              Evidence: {files.map((f) => f.name).join(", ")}
            </p>
          )}

          {!reference && (
            <>
              <label className="mb-4 flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="accent-plum"
                />
                I confirm that this information is accurate to the best of my knowledge.
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!confirmed}
                  onClick={onSubmit}
                  className="rounded-md bg-lilac px-6 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Submit case
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="rounded-md bg-lilac-soft px-6 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#e0c8e5]"
                >
                  Edit details
                </button>
              </div>
            </>
          )}
        </article>

        {/* success banner */}
        {reference && (
          <>
            <section
              role="status"
              className="mx-auto mt-5 w-full max-w-[760px] rounded-lg bg-lilac-soft p-6"
            >
              <h3 className="mb-2 text-base font-bold text-plum-dark">
                ✓ Your case has been submitted
              </h3>
              <p className="text-xs text-ink">
                Reference: {reference} · Save this number to track your case.
                <br />
                Confirmation and tracking instructions will be sent to your verified email.
              </p>
            </section>

            <p className="mt-5 text-center text-xs font-semibold text-plum">
              <Link to="/" className="hover:underline">Back to home</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}