import GuidePage from './GuidePage';

const steps = [
  {
    title: "Verify your details",
    description: 'Select "Submit a case". Enter your student registration number, full name, email, and contact number. Enter the verification code sent to your email. No student account is required.',
  },
  {
    title: "Describe your concern",
    description: "Choose Complaint or Grievance. Add a subject and explain what happened, including relevant dates, locations, and the outcome you are seeking.",
  },
  {
    title: "Add evidence and submit",
    description: 'Upload relevant supporting files if available. Review your details before selecting "Submit case". Keep the case reference number shown after submission.',
  },
  {
    title: "Track your case",
    description: 'Select "Track my case". Enter your case reference and the email used for submission. Verify the access code to view the status, current reviewer, and updates.',
  },
  {
    title: "Messages and feedback",
    description: "Reply to the reviewing team and attach further evidence from your case page. After a decision, you can provide feedback or request reopening with a reason.",
  },
  {
    title: "Staff access and privacy",
    description: 'Authorized staff use "Staff login" with their username and password. Students do not use this login. Keep your access codes private and share only information relevant to the case.',
  }
];

export default function EngGuideline() {
  return (
    <GuidePage
      language="en"
      title="User guidelines"
      description="How to use the student complaint and grievance system"
      homeLabel="Back to home"
      steps={steps}
    />
  );
}
