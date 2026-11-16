import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import TrackCase from './pages/TrackCase.jsx'
import CaseProgress from './pages/CaseProgress.jsx'

export default function App() {
  return (
    <div className="app">
      <Header />
      <Routes>
        <Route path="/" element={<Navigate to="/track" replace />} />
        <Route path="/track" element={<TrackCase />} />
        <Route path="/case/:reference" element={<CaseProgress />} />
        <Route path="*" element={<Navigate to="/track" replace />} />
      </Routes>
    </div>
  )
}
