import React, { useState } from 'react';
import ChairpersonDashboard from './pages/ChairpersonDashboard';
import DeputyCounsellingDashboard from './pages/DeputyCounsellingDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

export default function App() {
  const [currentPage, setCurrentPage] = useState('chairperson');
  const [selectedCase, setSelectedCase] = useState(null);

  const handleNavigateToWorkspace = (caseItem) => {
    if (caseItem) {
      setSelectedCase(caseItem);
    }
    setCurrentPage('investigation');
  };

  const handleUpdateStatus = (caseId, newStatus) => {
    setSelectedCase((prev) =>
      prev && prev.id === caseId.toString() ? { ...prev, status: newStatus } : prev
    );
  };

  const handleUpdatePriority = (caseId, newPriority) => {
    setSelectedCase((prev) =>
      prev && prev.id === caseId.toString() ? { ...prev, priority: newPriority } : prev
    );
  };

  return (
    <div>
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

      {currentPage === 'chairperson' && (
        <ChairpersonDashboard onNavigateToWorkspace={handleNavigateToWorkspace} />
      )}
      {currentPage === 'counselling' && (
        <DeputyCounsellingDashboard onNavigateToWorkspace={handleNavigateToWorkspace} />
      )}
      {currentPage === 'investigation' && (
        <InvestigationWorkspace
          caseData={selectedCase}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePriority={handleUpdatePriority}
          onBack={() =>
            setCurrentPage(selectedCase?.assignedTo === 'chairperson' ? 'chairperson' : 'counselling')
          }
        />
      )}
    </div>
  );
}