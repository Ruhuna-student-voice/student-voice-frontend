import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import StudentFormLayout from "../components/StudentFormLayout";
import { submitCase } from "../api";
import { demoEnabled, studentSession } from "../demo/session";

export default function ReviewCase() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const type = state?.type ?? "complaint";
  const subject = state?.subject ?? "";
  const description = state?.description ?? "";
  const files = state?.files ?? [];
  const [regNo] = useState(() => studentSession.read("reg") ?? "");
  const [confirmed, setConfirmed] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const reference = receipt?.reference;
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!reference && !studentSession.read("token")) {
    return <Navigate to="/verify" replace />;
  }

  if (!state) {
    return <Navigate to="/writecase" replace />;
  }

  const onSubmit = async () => {

    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("subject", subject);
      formData.append("description", description);

      files.forEach((file) => formData.append("files[]", file));

      const res = await submitCase(formData);

      setReceipt(res);
      studentSession.clear();
    } catch (err) {

      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <StudentFormLayout step={3} title="Review and submit" description="Make sure your information is accurate before sending it.">

      <article className="student-card review-form">

        <span className="inline-block rounded bg-lilac-soft px-2.5 py-1 text-[0.7rem] font-semibold text-plum-dark">
          {type === "complaint" ? "Complaint" : "Grievance"}
        </span>

        <h2 className="mb-4 mt-5 text-[22px] font-bold text-ink">
          {subject || "Untitled case"}
        </h2>

        <p className="mb-5 text-sm text-muted">
          {regNo && <>Student: {regNo} · </>}Contact details verified
        </p>

        <p className="mb-4 text-sm text-ink">{description}</p>

        {files.length > 0 && (
          <p className="mb-4 text-sm font-semibold text-plum">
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

            {error && (
              <p className="mb-4 text-xs text-[#a3262f]" role="alert">
                {error}{" "}

                {error.includes("Unauthenticated") && (
                  <Link to="/verify" className="font-semibold underline">
                    Verify again
                  </Link>
                )}
              </p>
            )}

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                disabled={!confirmed || loading}
                onClick={onSubmit}
                className="btn btn--primary"
              >

                {loading ? "Submitting..." : "Submit case"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/writecase", { replace: true, state })}
                className="btn btn--soft"
              >
                Edit details
              </button>
            </div>
          </>
        )}
      </article>

      {reference && (
        <>
          <section
            role="status"
            className="student-card review-form mt-6 bg-soft"
          >
            <h3 className="mb-2 text-base font-bold text-plum-dark">
              ✓ Your case has been submitted
            </h3>
            <p className="text-xs text-ink">
              Reference: {reference} · Save this number to track your case.
              <br />
              {demoEnabled
                ? `Assigned to ${receipt.reviewer}. The case is saved in this tab for the demo.`
                : "Confirmation and tracking instructions will be sent to your verified email."}
            </p>
            {demoEnabled && <Link className="btn btn--primary mt-4" to="/track" state={{ useLastCase: true }}>Track this case</Link>}
          </section>

          <p className="mt-5 text-center text-xs font-semibold text-plum">
            <Link to="/" className="hover:underline">Back to home</Link>
          </p>
        </>
      )}
    </StudentFormLayout>
  );
}
