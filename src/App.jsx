import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import DeputyProctor from './pages/DeputyProctor';
import Dean from './pages/Dean';
import DeanDecision from './pages/DeanDecision';

// Each URL displays one page. HashRouter uses the # part of the URL.
export default function App() {
    return (
        <HashRouter>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/deputy-proctor" replace />}
                />
                <Route path="/deputy-proctor" element={<DeputyProctor />} />
                <Route path="/dean" element={<Dean />} />
                <Route path="/dean/decision" element={<DeanDecision />} />
                <Route
                    path="*"
                    element={<Navigate to="/deputy-proctor" replace />}
                />
            </Routes>
        </HashRouter>
    );
}
