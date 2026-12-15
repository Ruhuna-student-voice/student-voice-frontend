const steps = [
  { title: 'Verify your details', text: 'No account needed. Enter your registration and contact details to get started.' },
  { title: 'Tell us what happened', text: 'Choose complaint or grievance, explain your concern, and upload evidence.' },
  { title: 'Stay informed', text: 'Track updates, communicate securely, and share your feedback.' },
];

export default function Steps() {
  return (
    <ol className="home-steps">
      {steps.map(({ title, text }, index) => (
        <li key={title}>
          <h2>0{index + 1} {title}</h2>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
