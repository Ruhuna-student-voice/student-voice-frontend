import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import StudentFormLayout from "../components/StudentFormLayout";
import { checkCode, sendCode } from "../api";
import { demoCode, demoEnabled, studentSession } from "../demo/session";

export default function OTP() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const details = state ?? null;
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  if (!details) {
    return (
      <>
        <Header />
        <p className="py-12 text-center text-sm">
          Please verify your details first.{" "}
          <Link to="/verify" className="font-semibold text-plum hover:underline">
            Go to step 1
          </Link>
        </p>
      </>
    );
  }

  const onSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setInfo("");

    if (otp.length !== 6) {
      setError("Enter the six-digit verification code.");
      return;
    }

    setLoading(true);

    try {
      const res = await checkCode({ reg_no: details.regNo, code: otp });

      studentSession.write("token", res.token);

      studentSession.write("reg", details.regNo);

      navigate("/writecase");
    } catch (err) {

      setError(err.message);
    }

    setLoading(false);
  };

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

      setInfo(demoEnabled ? "The demo code is ready to use again." : "A new code has been sent to your email.");
    } catch (err) {

      setError(err.message);
    }
  };

  return (
    <StudentFormLayout
      step={1}
      title="Verify your email"
      description={demoEnabled ? "Enter the demo verification code shown below." : `Enter the code sent to ${details.email.replace(/(^.).*(@.*$)/, "$1•••••$2")}.`}
    >

      <form
        onSubmit={onSubmit}
        className="student-card otp-form"
      >
        <label className="form-label">
          Verification code

          <input
            value={otp}

            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            maxLength={6}
            placeholder="——————"
            className="form-input input--code"
          />
        </label>

        {demoEnabled && <p className="mt-3 text-sm text-primary">Demo code <strong>{demoCode}</strong></p>}

        {error && (
          <p className="mt-3 text-sm text-[#a3262f]" role="alert">
            {error}
          </p>
        )}

        {info && <p className="mt-3 text-sm text-primary">{info}</p>}

        <div className="mt-4">

        <button
          type="submit"
          disabled={loading}
          className="btn btn--primary"
        >

          {loading ? "Checking..." : "Verify & continue"}
        </button>
        </div>


        <p className="mt-4 text-sm">

          <button
            type="button"
            onClick={onResend}
            className="font-semibold text-plum hover:underline"
          >
            Resend code
          </button>
          <span aria-hidden="true" className="mx-1.5 text-muted">·</span>

          <Link to="/verify" className="font-semibold text-plum hover:underline">
            Change email address
          </Link>
        </p>

        <p className="mt-4 text-xs text-muted">
          Incorrect or expired code? Request a new code and try again.
        </p>
      </form>
    </StudentFormLayout>
  );
}