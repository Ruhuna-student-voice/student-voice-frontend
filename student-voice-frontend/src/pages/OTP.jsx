import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Header from "../components/Header/Header";

const maskEmail = (email = "") => {
  const [name = "", domain = ""] = email.split("@");
  return name && domain ? `${name.charAt(0)}•••••@${domain}` : "your email";
};

export default function OTP() {
  const { state } = useLocation(); // VerifyDetails eken yawana email eka
  const email = state?.email ?? "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit code we sent to your email.");
      return;
    }
    setError("");
    // TODO: backend eken code eka verify karanna, ita passe next page ekata yanna
    console.log("Verify code", otp);
  };

  const onResend = () => {
    // TODO: aluth code ekak yawanna
    console.log("Resend code to", email);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-6 min-[601px]:py-12">
        {/* 01 / 02 / 03 */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li className="font-bold text-plum">01 Verify details</li>
          <li >02 Write your case</li>
          <li>03 Review &amp; submit</li>
        </ol>

        <h2 className="text-center text-2xl font-bold text-plum-dark">
          Verify your email
        </h2>
        <p className="mb-6 mt-2 text-center text-xs text-muted pb-1.5">
          Enter the code sent to {email}.
        </p>

        <form
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-[560px] rounded-lg bg-card p-6 min-[601px]:p-10"
        >
          <label className="flex flex-col items-center gap-2 text-xs font-semibold">
              Verification code
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              maxLength={6}
              placeholder="----"
              autoFocus
              className="block w-full max-w-[240px] rounded-md border border-line bg-white px-3 py-2.5 text-center text-sm font-normal tracking-[0.3em] placeholder:text-[#a99fac] focus:border-plum focus:outline-none"
            />
          </label>

          {error && (
            <p className="mt-2 text-xs text-[#a3262f]" role="alert pt-5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-md bg-lilac px-4 py-2 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] min-[601px]:w-auto"
          >
            Verify &amp; continue
          </button>

          <p className="mt-5 text-xs">
            <button
              type="button"
              onClick={onResend}
              className="font-semibold text-plum hover:underline"
            >
              Resend code
            </button>
            <span aria-hidden="true" className="mx-1.5 text-muted">·</span>
            <Link to="/verify" className="font-semibold text-plum hover:underline">
              Change details
            </Link>
          </p>

          <p className="mt-4 text-xs text-muted">
            Incorrect or expired code? Request a new code and try again.
          </p>
        </form>
      </div>
    </div>
  );
}