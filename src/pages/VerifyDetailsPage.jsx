// useState stores values that change
import { useState } from "react";
// useNavigate is used to go to another page
import { useNavigate } from "react-router-dom";
// icons: lock (privacy note) and arrow (button)
import { Lock, ArrowRight } from "lucide-react";
// progress bar component
import StepProgress from "../components/StepProgress";
// sendCode talks to the backend (from src/services/api.js)
import { sendCode } from "../services/api";
// one input box with a label above it
function Field({ label, className = "", ...props }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-2 block text-sm font-medium text-navy">
        {label}
      </label>
      {/* all other props like name, value, onChange come from outside */}
      <input
        id={props.name}
        className={`w-full rounded-2xl border border-outline bg-white px-4 py-3 text-sm text-navy
          placeholder:text-slate-500 focus:border-brand focus:outline-none focus:ring-2
          focus:ring-brand/20 ${className}`}
        {...props}
      />
    </div>
  );
}

export default function VerifyDetails() {
  // navigate() moves us to another page
  const navigate = useNavigate();

  // form keeps what the student typed
  const [form, setForm] = useState({ regNo: "", fullName: "", email: "", phone: "" });
  // error keeps the error message from the backend
  const [error, setError] = useState("");
  // loading is true while we wait for the backend
  const [loading, setLoading] = useState(false);

  // runs every time the student types in any box
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // runs when the student clicks the button or presses Enter
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // clean the values once, use them for both the backend and the next page
    const details = {
      regNo: form.regNo.trim().toUpperCase(), // backend needs capital letters (SC/...)
      fullName: form.fullName.trim(),         // remove extra spaces
      email: form.email.trim(),
      phone: form.phone.trim(),
    };

    try {
      // send the details to the backend, it will email the code
      await sendCode({
        reg_no: details.regNo,
        full_name: details.fullName,
        email: details.email,
        phone: details.phone,
      });

      // success, go to the OTP page and carry the details with us
      navigate("/submit/otp", { state: details });
    } catch (err) {
      // something went wrong, show the message on screen
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
      {/* white card with soft shadow */}
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/80 md:p-8">
        {/* progress bar */}
        <StepProgress current={1} />

        <hr className="my-6 border-slate-200" />

        {/* page title */}
        <h2 className="text-2xl font-bold text-navy">Verify Your Student Details</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter your enrollment details below. We will send a one-time verification code to your
          university email. You do not need to create an account.
        </p>

        {/* the form, onSubmit runs our function above */}
        <form onSubmit={onSubmit} className="mt-6">
          {/* 1 column on phone, 2 columns on bigger screens */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <Field
              label="Registration No"
              name="regNo"
              value={form.regNo}
              onChange={onChange}
              placeholder="e.g. SC/20XX/XXXXX or SC/XX/20XX/XXXXX"
              className="font-mono"
              required
            />
            <Field
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              placeholder="e.g. A.B.C.D. Perera"
              required
            />
            <Field
              label="University Email"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="student@uni.edu.lk"
              required
            />
            <Field
              label="Phone Number"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="07XXXXXXXX"
              required
            />
          </div>

          {/* backend error, only shown if there is one */}
          {error && (
            <p className="mt-4 text-sm text-error" role="alert">
              {error}
            </p>
          )}

          <hr className="my-6 border-slate-200" />

          {/* bottom row: privacy note on the left, button on the right */}
          <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-xs text-slate-600">
              <Lock size={14} className="text-brand" />
              Your data is used only for verification purposes.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-brand px-7 py-3 text-sm font-semibold
                text-white shadow-lg shadow-brand/30 transition hover:opacity-90
                disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP Code"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}