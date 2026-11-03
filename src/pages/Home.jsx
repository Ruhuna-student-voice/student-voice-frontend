import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Hero from '../components/Home/Herro/Hero';
import Guidelines from '../components/Guideline';
import Steps from '../components/Home/Steps/Steps';
import '../Styles/Styles.css';

export default function Home() {
  const navigate = useNavigate();
    
  return (
    <div className="container h-1 ">
          <Header />
          <Hero />
          <Steps />
          <Guidelines />
        </div>
   
  );
}

