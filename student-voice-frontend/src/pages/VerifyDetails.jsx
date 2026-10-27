import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";

/* ---------- validation rules ---------- */
// SC/2023/12345  (SC / 20XX / digits 5)
const REG_NO = /^SC\/20\d{2}\/\d{5}$/;
// A.B.C.D. Perera  |  A.B.C.D.Perera  |  Kasun Perera
const FULL_NAME = /^(?:[A-Za-z]\.\s*)*[A-Za-z]{2,}(?:\s+[A-Za-z]{2,})*$/;
// 0712345678
const PHONE = /^07\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = {
  regNo: (v) => (REG_NO.test(v) ? "" : "Use the format SC/20XX/XXXXX"),
  fullName: (v) =>
    FULL_NAME.test(v.trim())
      ? ""
      : "Use letters, dots and spaces only (e.g. A.B.C.D. Perera).",
  email: (v) => (EMAIL.test(v) ? "" : "Enter a valid email address."),
  phone: (v) => (PHONE.test(v) ? "" : "Enter a 10-digit number starting with 07."),
};

// typing karaddi allow wena characters witharak
const sanitize = {
  regNo: (v) => v.toUpperCase().replace(/[^A-Z0-9/]/g, "").slice(0, 13),
  fullName: (v) => v.replace(/[^A-Za-z.\s]/g, ""),
  email: (v) => v.replace(/\s/g, ""),
  phone: (v) => v.replace(/\D/g, "").slice(0, 10),
};

const inputBase =
  "block w-full rounded-md border bg-white px-2.5 py-3 text-[0.7rem] font-normal " +
  "placeholder:text-[#a99fac] focus:outline-none";

function Field({ label, name, error, ...props }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 font-semibold">
      {label}
      <input
        name={name}
        aria-invalid={!!error}
        className={`${inputBase} ${
          error ? "border-[#a3262f] focus:border-[#a3262f]" : "border-line focus:border-plum"
        }`}
        {...props}
      />
      {error && (
        <span role="alert" className="text-[0.68rem] font-normal text-[#a3262f]">
          {error}
        </span>
      )}
    </label>
  );
}

export default function VerifyDetails() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ regNo: "", fullName: "", email: "", phone: "" });
  const [errors, setErrors] = useState({});

  const onChange = (e) => {
    const { name, value } = e.target;
    const clean = sanitize[name](value);
    setForm((f) => ({ ...f, [name]: clean }));
    // error eka thiyenawanam type karaddi aye check karanawa
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validate[name](clean) }));
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    setErrors((er) => ({ ...er, [name]: validate[name](value) }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    const next = {};
    Object.keys(validate).forEach((k) => {
      next[k] = validate[k](form[k]);
    });
    setErrors(next);
    if (Object.values(next).some(Boolean)) return; // awul thiyenawanam nawathinawa

    // TODO: call backend to send the verification code
    navigate("/otp", {
      state: {
        regNo: form.regNo,
        fullName: form.fullName.trim(),
        email: form.email,
        phone: form.phone,
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      <Header />

      <div className="mx-auto w-full max-w-[1000px] px-4 py-6 min-[601px]:py-12">
        {/* 01 / 02 / 03 */}
        <ol className="mb-6 flex list-none justify-between gap-2 text-[0.7rem] text-muted min-[601px]:px-[clamp(0px,7vw,60px)] min-[601px]:text-sm">
          <li className="font-bold text-plum">01 Verify details</li>
          <li>02 Write your case</li>
          <li>03 Review &amp; submit</li>
        </ol>

        <h2 className="text-center text-[1.5rem] font-bold text-plum-dark">
          Verify your details
        </h2>
        <p className="mb-5 mt-2 text-center text-[0.65rem] text-muted">
          You do not need to create an account.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto w-full max-w-[760px] rounded-lg bg-card p-6 min-[601px]:p-10"
        >
          {/* 1 column on phone, 2 per row from 601px up */}
          <div className="grid grid-cols-1 items-start gap-x-5 gap-y-5 text-[0.8rem] min-[601px]:grid-cols-2">
            <Field
              label="Student registration number"
              name="regNo"
              value={form.regNo}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.regNo}
              placeholder="e.g. SC/20XX/XXXXX"
              autoComplete="off"
              required
            />

            <Field
              label="Name"
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.fullName}
              placeholder="e.g. A.B.C.D.Perera"
              autoComplete="name"
              required
            />

            <Field
              label="Email address"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.email}
              placeholder="student@example.com"
              autoComplete="email"
              required
            />

            <Field
              label="Contact number"
              type="tel"
              inputMode="numeric"
              name="phone"
              value={form.phone}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.phone}
              placeholder="07X XXX XXXX"
              autoComplete="tel"
              required
            />
          </div>

          <div className="mt-5">
            <p className="mb-3 text-left text-[0.65rem] text-muted">
              We'll send a one-time verification code to your email.
            </p>
            <button
              type="submit"
              className="w-full rounded-md bg-lilac px-4 py-2 text-xs font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] min-[601px]:w-auto"
            >
              Send verification code
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}