// Import useState to store data that changes
import { useState } from 'react';
// Import Routes and Route to define pages
import { Routes, Route } from 'react-router-dom';
// Import shared components
import Header from './components/Header';
import Footer from './components/Footer';
import ChatBot from "./components/ChatBot";
// Import all pages
import HomePage from './pages/HomePage';
import GuidelinesPage from './pages/GuidelinesPage';
import VerifyDetailsPage from './pages/VerifyDetailsPage';
import OtpPage from './pages/OtpPage';
import WriteCasePage from './pages/WriteCasePage';
import ReviewSubmitPage from './pages/ReviewSubmitPage';
import SuccessPage from './pages/SuccessPage';
//import TrackCasePage from './pages/TrackCasePage';

// Main App component
export default function App() {
  // Student details typed in the Verify page
 /* const [student, setStudent] = useState({
    regNo: '',
    fullName: '',
    email: '',
    phone: '',
  });
  // Becomes true after the OTP is correct
  const [verified, setVerified] = useState(false);
  // Case details typed in the Write Case page
  const [caseData, setCaseData] = useState({
    type: 'grievance',
    category: '',
    subject: '',
    description: '',
    file: null,
  });*/

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/guidelines" element={<GuidelinesPage />} />
        {/* Pass student data and its setter as props */}
        <Route
          path="/submit/verify"
          element={<VerifyDetailsPage  />}
        />
        <Route
          path="/submit/otp"
          element={<OtpPage  />}
        />
        <Route
          path="/submit/write"
          element={
            <WriteCasePage  />
          }
        />
        <Route
          path="/submit/review"
          element={<ReviewSubmitPage   />}
        />
        <Route path="/submit/success" element={<SuccessPage />} />
        
      </Routes>
      <Footer />
      <ChatBot />
    </>
  );
}