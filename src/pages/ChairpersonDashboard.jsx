import OfficerDashboard from '../components/OfficerDashboard';

const CONFIG = {
    type: 'grievance',
    role: 'Grievance Community Chairperson',
    eyebrow: 'GRIEVANCE COMMUNITY CHAIRPERSON',
    heading: 'Grievances',
    subtitle: 'Review grievances, coordinate investigations, and record decisions.',
    metrics: [ ['open', 'Open grievances'], ['under_investigation', 'Under investigation'], ['awaiting_decision', 'Awaiting decision'], ['resolved_this_month', 'Resolved this month'] ],
    assignedTitle: 'Assigned cases',
    messagesTitle: 'Workspace Messages',
    messagesFrom: 'Counselling Unit',
    messagesText: 'Grievance FOS-2026-0138 requires chairperson review.',
    reportsTitle: 'Reports & Analytics',
    reportsText: 'Download monthly grievance resolution summary.',
    reportsButton: 'Export Monthly Report (PDF)',
};

export default function ChairpersonDashboard({ onNavigateToWorkspace }) {
    return <OfficerDashboard config={CONFIG} onNavigateToWorkspace={onNavigateToWorkspace} />;
}