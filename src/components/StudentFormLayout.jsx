import Header from './Header';

const steps = ['Verify details','OTP', 'Write your case', 'Review & submit'];

export default function StudentFormLayout({ step, title, description, children }) {
  return (
    <>
      <Header />
      <main className={step === 3 ? 'student-flow student-flow--compact' : 'student-flow'}>
        <ol className="student-steps" aria-label="Submission steps">
          {steps.map((label, index) => (
            <li key={label} aria-current={step === index + 1 ? 'step' : undefined}>
              0{index + 1} {label}
            </li>
          ))}
        </ol>
        <div className="student-heading">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </main>
    </>
  );
}
