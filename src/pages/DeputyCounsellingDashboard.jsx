import React from 'react';
import OfficerDashboard from '../components/OfficerDashboard';

const CONFIG = {
    type: 'complaint',
    role: 'Deputy Counselling Student Community',
    eyebrow: 'DEPUTY COUNSELLING STUDENT COMMUNITY',
    heading: 'Complaints',
    subtitle: 'Review and manage complaints according to the agreed procedure.',
    openLabel: 'Open complaints',
    tableTitle: 'Complaints requiring attention',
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