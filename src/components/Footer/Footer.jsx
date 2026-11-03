import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p>© {new Date().getFullYear()} Faculty of Science, University of Ruhuna</p>
        <p>Student Voice · Complaints &amp; grievances</p>
      </div>
    </footer>
  );
}
