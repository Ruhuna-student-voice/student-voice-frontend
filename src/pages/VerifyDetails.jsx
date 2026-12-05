// import the tools we need from react
import { useState } from "react";
// useNavigate is used to go to another page
import { useNavigate } from "react-router-dom";
// the top bar of the page
import Header from "../components/Header/Header";
// sendCode talks to the backend (from src/api.js)
import { sendCode } from "../api";

// styles for the input boxes
const inputStyle =
  "block w-full rounded-md border border-line bg-white px-2.5 py-3 text-[0.7rem] font-normal " +
  "placeholder:text-[#a99fac] focus:border-plum focus:outline-none";

// one input box with a label above it
function Field({ label, ...props }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 font-semibold text-left">
      {/* the label text */}
      {label}
      {/* the input box (all other props like name, value come from outside) */}
      <input className={inputStyle} {...props} />
    </label>
  );
}

// the main page component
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
    // name = which box, value = what was typed
    const { name, value } = e.target;
    // keep the old values and change only this box
    setForm({ ...form, [name]: value });
  };

  // runs when the student clicks the button
  const onSubmit = async (e) => {
    // stop the browser from reloading the page
    e.preventDefault();
    // clear the old error message
    setError("");
    // show "Sending..." on the button
    setLoading(true);

    try {
      // send the details to the backend, it will email the code
      await sendCode({
        reg_no: form.regNo.toUpperCase(), // backend needs capital letters (SC/...)
        full_name: form.fullName.trim(),  // remove extra spaces
        email: form.email,
        phone: form.phone,
      });

      // success, so go to the OTP page and carry the details with us
      navigate("/otp", {
        state: {
          regNo: form.regNo.toUpperCase(),
          fullName: form.fullName.trim(),
          email: form.email,
          phone: form.phone,
        },
      });
    } catch (err) {
      // something went wrong, show the message on screen
      setError(err.message);
    }

    // stop showing "Sending..."
    setLoading(false);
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
        <h2 className="text-center text-[1.5rem] font-bold text-plum-dark">
          Verify your details
        </h2>
        <p className="mb-5 mt-2 text-center text-[0.65rem] text-muted">
          You do not need to create an account.
        </p>

        {/* the form, onSubmit runs our function above */}
        <form
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-[760px] rounded-lg bg-card p-6 min-[601px]:p-10"
        >
          <div className="grid grid-cols-1 items-start gap-x-5 gap-y-5 text-[0.8rem] min-[601px]:grid-cols-2">
            {/* registration number box */}
            <Field
              label="Student registration number"
              name="regNo"
              value={form.regNo}
              onChange={onChange}
              placeholder="e.g. SC/20XX/XXXXX or SC/ab/20XX/XXXXX"
              required
            />

            {/* name box */}
            <Field
              label="Name"
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              placeholder="e.g. A.B.C.D.Perera"
              required
            />

            {/* email box */}
            <Field
              label="Email address"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="student@example.com"
              required
            />

            {/* phone box */}
            <Field
              label="Contact number"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="07XXXXXXXX"
              required
            />
          </div>

          <div className="mt-5">
            <p className="mb-3 text-left text-[0.65rem] text-muted pb-2">
              We'll send a one-time verification code to your email.
            </p>

            {/* show the error only if there is one */}
            {error && <p className="mb-3 text-xs text-[#a3262f]">{error}</p>}

            {/* the button, disabled while loading */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-lilac px-4 py-2 text-xs font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0] disabled:opacity-50 min-[601px]:w-auto"
            >
              {/* change the text while loading */}
              {loading ? "Sending..." : "Send verification code"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}