// Footer component shown at the bottom of every page
export default function Footer() {
  return (
    // Style: centered grey small text with space around
    <footer style={{ textAlign:'center', padding:24, color:'#505e80', fontSize:13 }}>
      {/* Show the current year automatically */}
      © {new Date().getFullYear()} University Grievance Portal · Office of Student Affairs
    </footer>
  );
}