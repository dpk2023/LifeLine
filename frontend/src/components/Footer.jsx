import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>LifeLine<span>.</span></h2>
          <p>
            Connecting people with nearby blood donors and
            blood banks to make emergency assistance accessible.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/register">Register</Link>
          <Link to="/login">Login</Link>
        </div>

        <div className="footer-links">
          <h3>Our Services</h3>
          <span>Find Blood Donors</span>
          <span>Blood Banks</span>
          <span>Emergency Requests</span>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 LifeLine. All rights reserved.</p>
        <p>Every Drop Counts. Every Life Matters.</p>
      </div>
    </footer>
  );
};

export default Footer;