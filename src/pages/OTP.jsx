// import the tools we need from react
import { useState } from "react";
// Link = a clickable link, useLocation = read data sent from the last page, useNavigate = go to another page
import { Link, useLocation, useNavigate } from "react-router-dom";
// the top bar of the page
import Header from "../components/Header/Header";
// checkCode and sendCode talk to the backend (from src/api.js)
import { checkCode, sendCode } from "../api";

// the main page component
export default function OTP() {
  // navigate() moves us to another page
  const navigate = useNavigate();

  // state = the details sent from the VerifyDetails page
  const { state } = useLocation();

  // if the student opened this page directly, state will be empty
  const details = state ?? null;

  // otp keeps the 6 digits the student typed
  const [otp, setOtp] = useState("");
  // error keeps the red error message
  const [error, setError] = useState("");
  // info keeps the green message like "New code sent"
  const [info, setInfo] = useState("");
  // loading is true while we wait for the backend
  const [loading, setLoading] = useState(false);

  // if there are no details, ask the student to start from the first step
  if (!details) {
    return (
      <div className="mx-auto w-full max-w-[1100px] px-4">
        <Header />
        <p className="py-12 text-center text-sm">
          Please verify your details first.{" "}
          <Link to="/verify" className="font-semibold text-plum hover:underline">
            Go to step 1
          </Link>
        </p>
      </div>
    );
  }

  // runs when the student clicks "Verify & continue"
  const onSubmit = async (e) => {
    // stop the browser from reloading the page
    e.preventDefault();
    // clear old messages
    setError("");
    setInfo("");

    // the code must be exactly 6 digits
    if (otp.length !== 6) {
      setError("Enter the 6-digit code we sent to your email.");
      return;
    }

    // show "Checking..." on the button
    setLoading(true);

    try {
      // ask the backend if the code is correct
      const res = await checkCode({ reg_no: details.regNo, code: otp });

      // save the token, we need it later to submit the case
      sessionStorage.setItem("sv_token", res.token);
      // save the registration number to show it on the review page
      sessionStorage.setItem("sv_reg", details.regNo);

      // code is correct, so go to the next page
      navigate("/writecase");
    } catch (err) {
      // wrong or expired code, show the message from the backend
      setError(err.message);
    }

    // stop showing "Checking..."
    setLoading(false);
  };

  // runs when the student clicks "Resend code"
  const onResend = async () => {
    // clear old messages
    setError("");
    setInfo("");

    try {
      // ask the backend to email a new code
      await sendCode({
        reg_no: details.regNo,
        full_name: details.fullName,
        email: details.email,
        phone: details.phone,
      });
      // tell the student the new code was sent
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      // something went wrong, show the message
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      {/* top bar */}
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-6 min-[601px]:py-12">
        {/* the 3 steps at the top */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li className="font-bold text-plum">01 Verify details</li>
          <li>02 Write your case</li>
          <li>03 Review &amp; submit</li>
        </ol>

        {/* page title */}
        <h2 className="text-center text-2xl font-bold text-plum-dark">
          Verify your email
        </h2>
        {/* show the email the code was sent to */}
        <p className="mb-6 mt-2 pb-1.5 text-center text-xs text-muted">
          Enter the code sent to {details.email}.
        </p>

        {/* the form, onSubmit runs our function above */}
        <form
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-[560px] rounded-lg bg-card p-6 min-[601px]:p-10 justify-center"
        >
          <label className="flex flex-col items-center gap-2 text-xs font-semibold">
            Verification code
            {/* the box where the student types the 6 digits */}
            <input
              value={otp}
              // keep only digits, remove everything else
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              maxLength={6}
              placeholder="------"
              autoFocus
              className="block w-full max-w-[240px] rounded-md border border-line bg-white px-3 py-2.5 text-center text-sm font-normal tracking-[0.3em] placeholder:text-[#a99fac] focus:border-plum focus:outline-none"
            />
          </label>

          {/* red error message, shown only if there is an error */}
          {error && (
            <p className="mt-3 text-xs text-[#a3262f] text-center" role="alert">
              {error}
            </p>
          )}

          {/* green message, shown only after "Resend code" worked */}
          {info && <p className="mt-3 text-xs text-[#a136a5] text-center">{info}</p>}

          <div className="mt-1 flex justify-center">
             {/* the main button, disabled while loading */}
          <button
            type="submit"
            disabled={loading}
            className="  mt-5 w-full rounded-md bg-lilac px-4 py-2 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] disabled:opacity-50 min-[601px]:w-auto"
          >
            {/* change the text while loading */}
            {loading ? "Checking..." : "Verify & continue"}
          </button>
          </div>
         

          <p className="mt-5 text-xs text-center">
            {/* sends a new code */}
            <button
              type="button"
              onClick={onResend}
              className="font-semibold text-plum hover:underline"
            >
              Resend code
            </button>
            <span aria-hidden="true" className="mx-1.5 text-muted">·</span>
            {/* goes back to step 1 */}
            <Link to="/verify" className="font-semibold text-plum hover:underline">
              Change details
            </Link>
          </p>

          <p className="mt-4 text-xs text-muted text-2xl text-center">
            Incorrect or expired code? Request a new code and try again.
          </p>
        </form>
      </div>
    </div>
  );
}