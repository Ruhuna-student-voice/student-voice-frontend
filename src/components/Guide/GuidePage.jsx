import { Link } from 'react-router-dom';
import crest from '../../assets/uni-logo.jpeg';
import { GuidelineLinks } from '../Guideline';

export default function GuidePage({ language, title, description, homeLabel, steps }) {
  return (
    <main className="guide-page" lang={language}>
      <header className="guide-heading">
        <img className="guideline-crest" src={crest} alt="" />
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <div className="guide-body">
        <Link className="guide-home" to="/">← {homeLabel}</Link>
        <GuidelineLinks />
        <ol className="guide-steps">
          {steps.map(({ title: heading, description: text }, index) => (
            <li key={heading}>
              <h2>{index + 1}. {heading}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
