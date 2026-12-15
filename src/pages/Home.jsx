import Header from '../components/Header/Header';
import Hero from '../components/Home/Herro/Hero';
import Guidelines from '../components/Guideline';
import Steps from '../components/Home/Steps/Steps';
import '../Styles/Styles.css';

export default function Home() {

  return (
    <div className="container h-1 ">
          <Header />
          <Hero />
          <Steps />
          <Guidelines />
        </div>

  );
}
