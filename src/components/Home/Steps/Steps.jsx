const steps = [
  { title: "Verify your details", text: "No account needed. Enter your registration and contact details to get started." },
  { title: "Tell us what happened", text: "Choose complaint or grievance, explain your concern, and upload evidence." },
  { title: "Stay informed", text: "Track updates, communicate securely, and share your feedback." },
];

export default function Steps() {
  return (
    <ol className="grid list-none grid-cols-1 gap-5 rounded-lg px-3 min-[400px]:grid-cols-3 min-[400px]:gap-8">
      {steps.map((s, i) => (
        <li key={s.title}>
          <h4 className="mb-1.5 text-[0.9rem] font-semibold text-ink text-center min-[400px]:text-left">
            {String(i + 1).padStart(2, "0")} {s.title}
          </h4>
          <p className="max-w-[30ch] text-start text-[0.78rem] text-muted">
            {s.text}
          </p>
        </li>
      ))}
    </ol>
  );
}