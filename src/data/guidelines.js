// ONE place for all guideline text.
// The Guidelines page AND the chatbot both read from this list,
// so if you edit a description here, both of them update.
//
// id          = used for scrolling (the page and the chatbot link use it)
// short       = the name in the left menu
// title       = the heading on the Guidelines page
// description = the text on the page, and the answer the chatbot gives
// question    = the default question shown as a button in the chatbot
// keywords    = extra words so typed questions can be matched too

export const GUIDELINES = [
  {
    id: 'step-1',
    short: 'Verify Eligibility',
    title: 'Verify Eligibility & Student Identity',
    description:
      'All currently enrolled undergraduate and postgraduate students may file a complaint or formal grievance. Have your University Registration Number and institutional email ready to receive a one-time verification code.',
    question: 'Who can submit a complaint or grievance?',
    keywords: ['eligible', 'eligibility', 'who', 'student', 'identity', 'verify', 'otp', 'code', 'registration', 'email', 'undergraduate', 'postgraduate'],
  },
  {
    id: 'step-2',
    short: 'Prepare Evidence',
    title: 'Prepare Supporting Evidence',
    description:
      'Gather clear documentation such as correspondence, assessment sheets, medical certificates, or photographs. Files up to 10 MB in PDF, JPG, or PNG format can be attached securely during submission.',
    question: 'What evidence can I attach?',
    keywords: ['evidence', 'attach', 'upload', 'file', 'document', 'photo', 'pdf', 'jpg', 'png', 'size', 'mb', 'medical', 'certificate'],
  },
  {
    id: 'step-3',
    short: 'Submit Your Case',
    title: 'Submit Your Case Online',
    description:
      'Select whether your matter is a service Complaint or formal Grievance, summarize the timeline objectively, and review your entry. Upon submission, you will receive a unique Reference Number.',
    question: 'How do I submit my case?',
    keywords: ['submit', 'how', 'start', 'file', 'case', 'complaint', 'grievance', 'type', 'reference', 'number', 'review'],
  },
  {
    id: 'step-4',
    short: 'Initial Screening',
    title: 'Initial Screening & Routing',
    description:
      'Within 24 working hours, the Office of Student Affairs assigns a priority level and routes your case to the appropriate DCSC Chairperson or faculty officer.',
    question: 'What happens after I submit my case?',
    keywords: ['after', 'screening', 'routing', 'priority', 'hours', 'time', 'long', 'office', 'student affairs', 'chairperson', 'officer', 'dcsc'],
  },
  {
    id: 'step-5',
    short: 'Committee Review',
    title: 'Committee Investigation & Hearing',
    description:
      'The assigned officer reviews evidence, consults relevant departments, and records findings. Complex or high-priority matters may be escalated directly to the Faculty Dean.',
    question: 'Who reviews my case?',
    keywords: ['review', 'committee', 'investigation', 'hearing', 'officer', 'dean', 'escalate', 'escalated', 'faculty', 'department', 'findings'],
  },
  {
    id: 'step-6',
    short: 'Final Resolution',
    title: 'Final Resolution & Notification',
    description:
      'You will be notified of the final decision and any actions taken. You can follow every milestone using your Reference Number on the Track Status page.',
    question: 'How will I know the final decision and track my case?',
    keywords: ['decision', 'final', 'resolution', 'notified', 'notification', 'track', 'status', 'progress', 'reference', 'outcome', 'result'],
  },
];