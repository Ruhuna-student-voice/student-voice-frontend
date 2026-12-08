// import the tools we need from react
import { useState } from "react";
// Link = clickable link, useLocation = read data from the last page, useNavigate = go to another page
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
// the top bar of the page
import Header from "../components/Header/Header";
// submitCase talks to the backend (from src/api.js)
import { submitCase } from "../api";

// the main page component
export default function ReviewCase() {
  // state = the case details sent from the WriteComplaint page
  const { state } = useLocation();
  // navigate() moves us to another page
  const navigate = useNavigate();

  // take each value from state (use a default if it is missing)
  const type = state?.type ?? "complaint";
  const subject = state?.subject ?? "";
  const description = state?.description ?? "";
  const files = state?.files ?? [];
  // the reg number was saved after the OTP step
  const regNo = sessionStorage.getItem("sv_reg") ?? "";

  // confirmed = is the checkbox ticked
  const [confirmed, setConfirmed] = useState(false);
  // reference = the number we get from the backend after saving
  const [reference, setReference] = useState(null);
  // error = red error message
  const [error, setError] = useState("");
  // loading = true while we wait for the backend
  const [loading, setLoading] = useState(false);

  if (!reference && !sessionStorage.getItem("sv_token")) {
    return <Navigate to="/verify" replace />;
  }

  if (!state) {
    return <Navigate to="/writecase" replace />;
  }

  // runs when the student clicks "Submit case"
  const onSubmit = async () => {
    // clear the old error and show "Submitting..."
    setError("");
    setLoading(true);

    try {
      // FormData is used because we are sending files too
      const formData = new FormData();
      formData.append("type", type);
      formData.append("subject", subject);
      formData.append("description", description);

      // add every file (the name must be files[] for Laravel)
      files.forEach((file) => formData.append("files[]", file));

      // send everything to the backend
      const res = await submitCase(formData);

      // success, so show the reference number from the backend
      setReference(res.reference);

      // the token is not needed anymore, so remove it
      sessionStorage.removeItem("sv_token");
      sessionStorage.removeItem("sv_reg");
    } catch (err) {
      // something went wrong, show the message on screen
      setError(err.message);
    }

    // stop showing "Submitting..."
    setLoading(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      {/* top bar */}
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-8 min-[601px]:py-12">
        {/* the 3 steps at the top */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li>01 Verify details</li>
          <li>02 Write your case</li>
          <li className="font-bold text-plum">03 Review &amp; submit</li>
        </ol>

        {/* page title */}
        <h2 className="text-center text-2xl font-bold text-plum-dark">
          Review and submit
        </h2>
        <p className="mb-6 mt-2 text-center text-xs text-muted">
          Make sure your information is accurate before sending it.
        </p>

        {/* the case summary box */}
        <article className="mx-auto w-full max-w-[760px] rounded-lg bg-card p-6 min-[601px]:p-8">
          {/* small tag: Complaint or Grievance */}
          <span className="inline-block rounded bg-lilac-soft px-2.5 py-1 text-[0.7rem] font-semibold text-plum-dark">
            {type === "complaint" ? "Complaint" : "Grievance"}
          </span>

          {/* the subject */}
          <h3 className="mb-3 mt-4 text-lg font-bold text-ink">
            {subject || "Untitled case"}
          </h3>

          {/* the student reg number (only if we have it) */}
          <p className="mb-4 text-xs text-muted">
            {regNo && <>Student: {regNo} · </>}Contact details verified
          </p>

          {/* the description */}
          <p className="mb-4 text-sm text-ink">{description}</p>

          {/* the file names (only if the student added files) */}
          {files.length > 0 && (
            <p className="mb-4 text-xs font-semibold text-plum">
              Evidence: {files.map((f) => f.name).join(", ")}
            </p>
          )}

          {/* show the checkbox and buttons only before the case is submitted */}
          {!reference && (
            <>
              {/* the confirm checkbox */}
              <label className="mb-4 flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="accent-plum"
                />
                I confirm that this information is accurate to the best of my knowledge.
              </label>

              {/* red error message, shown only if there is an error */}
              {error && (
                <p className="mb-4 text-xs text-[#a3262f]" role="alert">
                  {error}{" "}
                  {/* if the login expired, let the student start again */}
                  {error.includes("Unauthenticated") && (
                    <Link to="/verify" className="font-semibold underline">
                      Verify again
                    </Link>
                  )}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                {/* submit button: disabled until the box is ticked, or while loading */}
                <button
                  type="button"
                  disabled={!confirmed || loading}
                  onClick={onSubmit}
                  className="rounded-md bg-lilac px-6 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {/* change the text while loading */}
                  {loading ? "Submitting..." : "Submit case"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/writecase", { replace: true, state })}
                  className="rounded-md bg-lilac-soft px-6 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#e0c8e5]"
                >
                  Edit details
                </button>
              </div>
            </>
          )}
        </article>

        {/* success box, shown only after the backend saved the case */}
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
