import React, { useState } from 'react';
import ChairpersonDashboard from './pages/ChairpersonDashboard';
import DeputyCounsellingDashboard from './pages/DeputyCounsellingDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

export default function App() {
  const [currentPage, setCurrentPage] = useState('chairperson');

  // 1. Cases වලට assignedTo property එක එකතු කිරීම
  const [cases, setCases] = useState([
    {
      id: 'FOS-2026-0142',
      subject: 'Laboratory access during practical sessions',
      type: 'Grievance',
      status: 'Under investigation',
      updated: '14 Oct 2026',
      description: 'Issues with access hours for Physics Lab B during practical sessions.',
      assignedTo: 'chairperson' // Chairperson ට අයිති නඩුවක්
    },
    {
      id: 'FOS-2026-0138',
      subject: 'Request for review of assessment procedure',
      type: 'Complaint',
      status: 'Awaiting information',
      updated: '13 Oct 2026',
      description: 'Requesting clarification and re-marking review for CS3102 module.',
      assignedTo: 'counselling' // Deputy Counselling ට අයිති නඩුවක්
    },
    {
      id: 'FOS-2026-0129',
      subject: 'Concern regarding student facilities',
      type: 'Grievance',
      status: 'Assigned',
      updated: '12 Oct 2026',
      description: 'Seating capacity issue and study desk shortages in the Main Library.',
      assignedTo: 'chairperson' // Chairperson ට අයිති නඩුවක්
    },
  ]);

  const [selectedCaseId, setSelectedCaseId] = useState('FOS-2026-0142');

  const handleNavigateToWorkspace = (caseItem) => {
    if (caseItem) {
      setSelectedCaseId(caseItem.id);
    }
    setCurrentPage('investigation');
  };

  const handleUpdateStatus = (caseId, newStatus) => {
    setCases((prevCases) =>
      prevCases.map((c) =>
        c.id === caseId ? { ...c, status: newStatus, updated: 'Today' } : c
      )
    );
  };

  const selectedCaseData = cases.find((c) => c.id === selectedCaseId) || cases[0];

  return (
    <div>
      {/* Navigation Topbar */}
      <div className="bg-slate-800 text-white p-3 flex justify-center gap-4 text-sm font-medium sticky top-0 z-50 shadow-md">
        <span className="text-gray-400 py-1">Select View:</span>
        <button 
          onClick={() => setCurrentPage('chairperson')}
          className={`px-3 py-1 rounded transition-colors ${currentPage === 'chairperson' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-700 hover:bg-slate-600 text-gray-200'}`}
        >
          1. Chairperson Dashboard
        </button>
        <button 
          onClick={() => setCurrentPage('counselling')}
          className={`px-3 py-1 rounded transition-colors ${currentPage === 'counselling' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-700 hover:bg-slate-600 text-gray-200'}`}
        >
          2. Deputy Counselling
        </button>
        <button 
          onClick={() => setCurrentPage('investigation')}
          className={`px-3 py-1 rounded transition-colors ${currentPage === 'investigation' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-700 hover:bg-slate-600 text-gray-200'}`}
        >
          3. Investigation Workspace
        </button>
      </div>

      {/* 2. Dashboards වෙත යවද්දී අදාළ role එක අනුව filter කිරීම */}
      {currentPage === 'chairperson' && (
        <ChairpersonDashboard 
          cases={cases.filter(c => c.assignedTo === 'chairperson')}
          onNavigateToWorkspace={handleNavigateToWorkspace} 
        />
      )}
      {currentPage === 'counselling' && (
        <DeputyCounsellingDashboard 
          cases={cases.filter(c => c.assignedTo === 'counselling')}
          onNavigateToWorkspace={handleNavigateToWorkspace} 
        />
      )}
      {currentPage === 'investigation' && (
        <InvestigationWorkspace 
          caseData={selectedCaseData} 
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
}