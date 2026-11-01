import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import VerifyDetails from './pages/VerifyDetails';
import OTP from './pages/OTP';
import "./Styles/Styles.css"
import Writecase from './pages/WriteComplaint';
import Submitcase from './pages/SubmitCase';
import EngGuide from './components/Guide/EngGuideline';
import SinGuide from './components/Guide/SinhalaGuideline';
import TamilGuide from './components/Guide/TamilGuideline';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/verify" element={<VerifyDetails />} />  
        <Route path="/" element={<Home />} /> 
        <Route path="/otp" element={<OTP />} />
        <Route path="/writecase" element={<Writecase />} /> 
        <Route path="/submitcase" element={<Submitcase />} /> 
        <Route path='/englishGuide' element={<EngGuide />}></Route>
        <Route path='/sinhalaGuide' element={<SinGuide />}></Route>
         <Route path='/tamilGuide' element={<TamilGuide />}></Route>
      </Routes>
    </Router>
  );
}

export default App;