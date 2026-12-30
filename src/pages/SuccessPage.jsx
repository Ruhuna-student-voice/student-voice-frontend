// useLocation reads the data sent from the previous page
import { useLocation, Link } from 'react-router-dom';
// Big green check icon
import { CircleCheck } from 'lucide-react';

export default function SuccessPage() {
  // "state" holds the reference number we sent from the Review page
  const { state } = useLocation();

  return (
    // Full page area, card centered
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-50 px-4 py-10">
      {/* White card with soft shadow, all text centered */}
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xl shadow-slate-200/80">
        {/* Light green circle with a check icon */}
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <CircleCheck size={28} className="text-success" />
        </span>
        {/* Title */}
        <h2 className="mt-4 text-2xl font-bold text-navy">Case Submitted</h2>
        {/* Small text */}
        <p className="mt-1 text-sm text-slate-600">Your reference number is</p>
        {/* Reference number in the code font. Shows "—" if missing */}
        <p className="mt-3 rounded-xl bg-purple-50 py-3 font-mono text-xl font-semibold text-primary">
          {state?.reference || '—'}
        </p>
                {/* NEW: the QR code of the reference number (an image sent by the backend). Hidden if there is none */}
        {state?.qr && (
          <img
            src={state.qr}
            alt={`QR code for ${state.reference}`}
            className="mx-auto mt-4 h-44 w-44 rounded-xl border border-slate-200 p-2"
          />
        )}
        {/* Help text */}
        <p className="mt-3 text-sm text-slate-600">
          Save this number or QR code to track your case status. A PDF copy was sent to your email.
        </p>
        {/* Buttons */}
        <div className="mt-6 flex justify-center gap-3">
          {/* Go to the track page */}
          <Link to="/track" className="rounded-2xl bg-brand px-6 py-3 text-sm font-semibold text-white">
            Track a Case
          </Link>
          {/* Go to the home page */}
          <Link to="/" className="rounded-xl border border-outline px-6 py-3 text-sm font-semibold text-navy">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}