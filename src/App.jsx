import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChairpersonDashboard from './pages/ChairpersonDashboard';
import DeputyCounsellingDashboard from './pages/DeputyCounsellingDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

const API_URL = 'http://127.0.0.1:8000/api/officer';

export default function App() {
  const [currentPage, setCurrentPage] = useState('chairperson');
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/complaints`)
      .then((response) => {
        const apiCases = (response.data.cases || []).map((item) => ({
          id: item.id.toString(),
          reference: item.reference_no,
          subject: item.title,
          type: item.type,
          status: item.status,
          priority: item.priority,
          updated: item.updated_at ? item.updated_at.split('T')[0] : 'Today',
          description: item.description,
          assignedTo: item.assigned_role === 'chairperson' ? 'chairperson' : 'counselling',
        }));

        setCases(apiCases);
        if (apiCases.length > 0) {
          setSelectedCaseId(apiCases[0].id);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching complaints:', err);
        setError('Could not load data from the server. Please check that the backend is running.');
        setLoading(false);
      });
  }, []);

  const handleNavigateToWorkspace = (caseItem) => {
    if (caseItem && caseItem.id) {
      setSelectedCaseId(caseItem.id.toString());
    }
    setCurrentPage('investigation');
  };

  const handleUpdateStatus = (caseId, newStatus) => {
    const stringId = caseId.toString();
    setCases((prevCases) =>
      prevCases.map((c) =>
        c.id === stringId ? { ...c, status: newStatus, updated: 'Today' } : c
      )
    );
  };

  const handleUpdatePriority = (caseId, newPriority) => {
  const stringId = caseId.toString();
  setCases((prevCases) =>
    prevCases.map((c) => (c.id === stringId ? { ...c, priority: newPriority } : c))
  );
};

  const selectedCaseData =
    cases.find((c) => c.id === selectedCaseId) ||
    cases[0] || {
      id: '',
      reference: '',
      subject: '',
      type: '',
      status: '',
      updated: '',
      description: '',
      assignedTo: '',
    };

  if (loading) {
    return <div className="p-6 text-center text-lg font-semibold">Loading system data...</div>;
  }

  if (error) {
    return <div className="p-6 text-center text-lg font-semibold text-red-600">{error}</div>;
  }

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
        <ChairpersonDashboard
          cases={cases.filter((c) => c.assignedTo === 'chairperson')}
          onNavigateToWorkspace={handleNavigateToWorkspace}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
      {currentPage === 'counselling' && (
        <DeputyCounsellingDashboard
          cases={cases.filter((c) => c.assignedTo === 'counselling')}
          onNavigateToWorkspace={handleNavigateToWorkspace}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
      {currentPage === 'investigation' && (
        <InvestigationWorkspace
          caseData={selectedCaseData}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePriority={handleUpdatePriority}
        />
      )}
    </div>
  );
}