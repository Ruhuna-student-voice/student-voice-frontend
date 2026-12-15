import OfficerDashboard from '../components/OfficerDashboard';

const CONFIG = {
    type: 'complaint',
    role: 'Deputy Counselling Student Community',
    eyebrow: 'DEPUTY COUNSELLING STUDENT COMMUNITY',
    heading: 'Complaints',
    subtitle: 'Review and manage complaints according to the agreed procedure.',
    metrics: [ ['open', 'Open complaints'], ['awaiting_information', 'Awaiting information'], ['under_review', 'Under review'], ['resolved_this_month', 'Resolved this month'] ],
    assignedTitle: 'Assigned complaints',
    messagesTitle: 'Counselling Messages',
    messagesFrom: 'Chairperson Office',
    messagesText: 'Updates on FOS-2026-0138 recorded successfully.',
    reportsTitle: 'Counselling Reports',
    reportsText: 'Download monthly counselling activity logs.',
    reportsButton: 'Export Counselling Report (PDF)',
};

export default function DeputyCounsellingDashboard({ onNavigateToWorkspace }) {
    return <OfficerDashboard config={CONFIG} onNavigateToWorkspace={onNavigateToWorkspace} />;
}