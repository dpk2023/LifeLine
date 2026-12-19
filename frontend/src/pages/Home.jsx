import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Home.css";

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardLink = () => {
    if (user?.roles.includes("patient")) return "/patient";
    if (user?.roles.includes("donor")) return "/donor";
    if (user?.roles.includes("bloodBank")) return "/bloodbank";
    if (user?.roles.includes("admin")) return "/admin";

    return "/login";
  };

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            Every Drop Counts. Every Life Matters.
          </span>

          <h1>
            Find Blood.
            <br />
            <span>Save Lives.</span>
          </h1>

          <p>
            LifeLine connects patients with nearby blood donors
            and verified blood banks, making emergency blood
            assistance faster and more accessible.
          </p>

          <div className="hero-buttons">
            {isAuthenticated ? (
              <Link to={getDashboardLink()} className="primary-btn">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="primary-btn">
                  Get Started
                </Link>

                <Link to="/login" className="secondary-btn">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-visual">
          <div className="blood-card">
            <div className="blood-icon">+</div>
            <h2>Donate Blood</h2>
            <p>Your small contribution can save someone's life.</p>
            <span>Be Someone's Lifeline ❤️</span>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Our Services</h2>
          <p>
            Everything you need to find and manage blood assistance.
          </p>
        </div>

        <div className="services-grid">

          <div className="service-card">
            <div className="service-icon">🩸</div>
            <h3>Find Blood Donors</h3>
            <p>
              Discover nearby blood donors based on blood group
              and location.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">🏥</div>
            <h3>Blood Banks</h3>
            <p>
              Find nearby registered blood banks and check
              available blood inventory.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">🚨</div>
            <h3>Emergency Requests</h3>
            <p>
              Create blood requests and connect with potential
              donors during emergencies.
            </p>
          </div>

        </div>
      </section>

      {/* How It Works */}
      <section className="how-section">
        <div className="section-heading">
          <span>SIMPLE PROCESS</span>
          <h2>How LifeLine Works</h2>
          <p>Getting blood assistance is simple and straightforward.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Create Account</h3>
            <p>Register as a patient, donor or blood bank.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Find & Connect</h3>
            <p>Search for nearby donors or registered blood banks.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Get Assistance</h3>
            <p>Connect with available sources of blood assistance.</p>
          </div>
        </div>
      </section>

      {/* Why LifeLine */}
      <section className="why-section">
        <div className="why-content">
          <span>WHY CHOOSE US</span>
          <h2>Making Blood Assistance More Accessible</h2>

          <p>
            During emergencies, finding the right blood assistance
            can be challenging. LifeLine aims to simplify this
            process by connecting people with nearby resources.
          </p>

          <ul>
            <li>Location-based donor discovery</li>
            <li>Verified donor and blood bank profiles</li>
            <li>Blood request management</li>
            <li>Easy-to-use platform</li>
          </ul>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Be Someone's Lifeline Today.</h2>
        <p>
          Join our community and help make blood assistance
          more accessible.
        </p>

        {!isAuthenticated && (
          <Link to="/register" className="cta-button">
            Join LifeLine
          </Link>
        )}
      </section>

    </div>
  );
};

export default Home;