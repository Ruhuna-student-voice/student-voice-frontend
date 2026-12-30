// useEffect = runs code when something changes (we use it for the resend timer)
import { useEffect, useState } from "react";
// Link = clickable link, useLocation = read data sent from the last page, useNavigate = go to another page
import { Link, useLocation, useNavigate } from "react-router-dom";
// icons
import { MailCheck, ArrowLeft, ArrowRight } from "lucide-react";
// progress bar component
import StepProgress from "../components/StepProgress";
// checkCode and sendCode talk to the backend (from src/services/api.js)
import { checkCode, sendCode } from "../services/api";

export default function OTP() {
  // navigate() moves us to another page
  const navigate = useNavigate();

  // state = the details sent from the VerifyDetails page
  const { state } = useLocation();

  // if the student opened this page directly, state will be empty
  const details = state ?? null;

  // the 6 digits the student typed
  const [otp, setOtp] = useState("");
  // red error message
  const [error, setError] = useState("");
  // green message like "New code sent"
  const [info, setInfo] = useState("");
  // true while we wait for the backend
  const [loading, setLoading] = useState(false);
  // countdown seconds before "Resend code" is allowed
  const [seconds, setSeconds] = useState(60);

  // count down 1 second at a time until 0
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // no details = student opened this page directly, send them to step 1
  if (!details) {
    return (
      <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
        <p className="text-center text-sm text-slate-600">
          Please verify your details first.{" "}
          <Link to="/submit/verify" className="font-semibold text-brand hover:underline">
            Go to step 1
          </Link>
        </p>
      </main>
    );
  }

  // runs when the student clicks "Verify & Continue" or presses Enter
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    // the code must be exactly 6 digits
    if (otp.length !== 6) {
      setError("Enter the 6-digit code we sent to your email.");
      return;
    }

    setLoading(true);
    try {
      // ask the backend if the code is correct
    const res = await checkCode({ reg_no: details.regNo, code: otp });

      // save the token (needed later to submit the case) and the reg number
      sessionStorage.setItem("sv_token", res.token);
      sessionStorage.setItem("sv_reg", details.regNo);

      // code is correct, go to the next page
      navigate("/submit/write");
    } catch (err) {
      // wrong or expired code, show the message from the backend
      setError(err.message);
    }
    setLoading(false);
  };

  // runs when the student clicks "Resend code"
  const onResend = async () => {
    setError("");
    setInfo("");
    try {
      await sendCode({
        reg_no: details.regNo,
        full_name: details.fullName,
        email: details.email,
        phone: details.phone,
      });
      setOtp("");
      setSeconds(60);
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      setError(err.message);
    }
  };

  // turn 42 into "00:42"
  const timeText = `00:${String(seconds).padStart(2, "0")}`;

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
      {/* white card with soft shadow */}
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/80 md:p-8">
        {/* progress bar */}
        <StepProgress current={2} />

        <hr className="my-6 border-slate-200" />

        {/* form lets the Enter key submit the code */}
        <form onSubmit={onSubmit}>
          {/* icon, title, help text */}
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
              <MailCheck size={22} className="text-brand" />
            </span>
            <h2 className="mt-3 text-2xl font-bold text-navy">Verify your email</h2>
            <p className="mt-2 max-w-sm text-sm text-slate-600  ">
              We sent a one-time code to {details.email}. Enter it below to unlock the case
              submission form.
            </p>
          </div>

          {/* single input box for the 6 digits */}
          <label className="mt-7 flex flex-col items-center gap-2 text-xs font-semibold text-navy">
            Verification code
            <input
              value={otp}
              // keep only digits, remove everything else
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="------"
              autoFocus
              className="block w-full max-w-[240px] rounded-xl border border-outline bg-white px-3 py-3 text-center text-lg font-normal tracking-[0.4em] placeholder:text-slate-300 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </label>

          {/* red error message */}
          {error && (
            <p className="mt-3 text-center text-sm text-error" role="alert">
              {error}
            </p>
          )}

          {/* green message after a successful resend */}
          {info && <p className="mt-3 text-center text-sm text-brand">{info}</p>}

          {/* countdown, then Resend button */}
          <div className="mt-5 text-center text-xs">
            {seconds > 0 ? (
              <span className="text-brand">Resend code in {timeText}</span>
            ) : (
              <button
                type="button"
                onClick={onResend}
                className="font-medium text-brand underline-offset-2 hover:underline"
              >
                Resend code
              </button>
            )}
          </div>

          <hr className="my-6 border-slate-200" />

          {/* bottom row: Back on the left, Verify on the right */}
          <div className="flex items-center justify-between">
            <Link
              to="/submit/verify"
              className="flex items-center gap-2 rounded-xl border border-outline bg-white px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-surface"
            >
              <ArrowLeft size={16} />
              Back
            </Link>

            <button
              type="submit"
              disabled={otp.length < 6 || loading}
              className="flex items-center gap-2 rounded-2xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Checking..." : "Verify & Continue"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}