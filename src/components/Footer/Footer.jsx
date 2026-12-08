import "./Footer.css";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p>© {year} Faculty of Science, University of Ruhuna</p>
        <p>Student Voice · Complaints &amp; grievances</p>
      </div>
    </footer>
  );
}
