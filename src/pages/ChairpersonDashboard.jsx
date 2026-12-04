import React from 'react';
import OfficerDashboard from '../components/OfficerDashboard';

const CONFIG = {
    type: 'grievance',
    role: 'Grievance Community Chairperson',
    eyebrow: 'GRIEVANCE COMMUNITY CHAIRPERSON',
    heading: 'Grievances',
    subtitle: 'Review grievances, coordinate investigations, and record decisions.',
    openLabel: 'Open grievances',
    tableTitle: 'Cases requiring attention',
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