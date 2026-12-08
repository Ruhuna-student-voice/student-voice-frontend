import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentFormLayout from "../components/StudentFormLayout";
import { sendCode } from "../api";
import { demoEnabled, sampleStudent } from "../demo/session";

const inputStyle = "form-input";

function Field({ label, ...props }) {
  return (
    <label className="form-label">

      {label}

      <input className={inputStyle} {...props} />
    </label>
  );
}

export default function VerifyDetails() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ regNo: "", fullName: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const onChange = (e) => {
    const { name, value } = e.target;

    setForm({ ...form, [name]: value });
  };

  const onSubmit = async (e) => {

    e.preventDefault();

    setError("");

    setLoading(true);

    try {

      await sendCode({
        reg_no: form.regNo.trim().toUpperCase(), // backend needs capital letters (SC/...)
        full_name: form.fullName.trim(),  // remove extra spaces
        email: form.email.trim(),
        phone: form.phone,
      });

      navigate("/otp", {
        state: {
          regNo: form.regNo.trim().toUpperCase(),
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone,
        },
      });
    } catch (err) {

      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <StudentFormLayout step={1} title="Verify your details" description="You do not need to create an account.">

      <form
        onSubmit={onSubmit}
        className="student-card verify-form"
      >
        <div className="verify-fields">

          <Field
            label="Student registration number"
            name="regNo"
            value={form.regNo}
            onChange={onChange}
            placeholder="e.g. SC/2023/12345"
            required
          />

          <Field
            label="Full name"
            name="fullName"
            value={form.fullName}
            onChange={onChange}
            placeholder="Enter your full name"
            required
          />

          <Field
            label="Email address"
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            placeholder="student@example.com"
            required
          />

          <Field
            label="Contact number"
            type="tel"
            name="phone"
            value={form.phone}
            onChange={onChange}
            placeholder="07X XXX XXXX"
            required
          />
        </div>

        <div className="mt-5">
          <p className="mb-3 text-sm text-muted">
            {demoEnabled ? 'Use fictional details. The demo displays a verification code on the next screen.' : "We'll send a one-time verification code to your email."}
          </p>

          {error && <p className="mb-3 text-xs text-[#a3262f]">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={loading} className="btn btn--primary">
              {loading ? "Sending..." : "Send verification code"}
            </button>
            {demoEnabled && (
              <button type="button" className="btn btn--soft" onClick={() => setForm(sampleStudent)}>Use sample details</button>
            )}
          </div>
        </div>
      </form>
    </StudentFormLayout>
  );
}