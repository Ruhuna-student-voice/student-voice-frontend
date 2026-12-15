import Header from '../components/Header';
import Hero from '../components/Home/Herro/Hero';
import Guidelines from '../components/Guideline';
import Steps from '../components/Home/Steps/Steps';

export default function Home() {
  return (
    <>
      <Header showMark />
      <main className="home-page">
        <Hero />
        <Steps />
        <Guidelines />
      </main>
    </>
  );
}
