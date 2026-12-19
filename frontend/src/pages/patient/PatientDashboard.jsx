import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/PatientDashboard.css";

const PatientDashboard = () => {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await api.get("/blood-requests/my-requests");

      setRequests(response.data.bloodRequests);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch blood requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCancelRequest = async (requestId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this blood request?",
    );

    if (!confirmCancel) return;

    try {
      const response = await api.patch(`/blood-requests/${requestId}/cancel`);

      setRequests((prev) =>
        prev.map((request) =>
          request._id === requestId ? response.data.bloodRequest : request,
        ),
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel blood request.");
    }
  };

  return (
    <div className="patient-dashboard">
      <div className="patient-welcome">
        <div>
          <span className="dashboard-label">PATIENT PORTAL</span>
          <h1>Welcome, {user?.name}!</h1>
          <p>Find nearby blood donors and blood banks when you need them.</p>
        </div>

        <div className="welcome-icon">🩸</div>
      </div>

      <div className="patient-actions">
        <h2>What do you need today?</h2>
        <p>Choose an option to get started.</p>

        <div className="patient-action-grid">
          <div className="patient-action-card">
            <div className="action-icon">🩸</div>
            <h3>Request Blood</h3>
            <p>Create a blood request and connect with potential donors.</p>

            <Link to="/patient/request-blood" className="request-blood-btn">
              Request Blood
            </Link>
          </div>

          <div className="patient-action-card">
            <div className="action-icon">🔍</div>
            <h3>Find Blood Donors</h3>
            <p>Search for nearby donors based on blood group and location.</p>

            <button disabled>Coming Soon</button>
          </div>

          <div className="patient-action-card">
            <div className="action-icon">🏥</div>
            <h3>Find Blood Banks</h3>
            <p>Discover nearby blood banks and check their inventory.</p>

            <button disabled>Coming Soon</button>
          </div>
        </div>
      </div>

      <div className="patient-requests">
        <div>
          <h2>My Blood Requests</h2>
          <p>Track the status of your blood requests.</p>
        </div>

        {loading ? (
          <div className="empty-requests">Loading your requests...</div>
        ) : error ? (
          <div className="empty-requests">
            {error}
            <br />
            <button onClick={fetchRequests}>Try Again</button>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-requests">
            <div>📋</div>
            <h3>No Blood Requests Yet</h3>
            <p>Your blood requests will appear here.</p>
          </div>
        ) : (
          <div className="blood-requests-list">
            {requests.map((request) => (
              <div className="blood-request-card" key={request._id}>
                {!["cancelled", "fulfilled"].includes(request.status) && (
                  <button
                    className="cancel-request-btn"
                    onClick={() => handleCancelRequest(request._id)}
                  >
                    Cancel Request
                  </button>
                )}
                <div className="request-card-header">
                  <h3>{request.bloodGroup} Blood</h3>

                  <span className={`request-status ${request.status}`}>
                    {request.status.replace("_", " ")}
                  </span>
                </div>

                <p>
                  <strong>Units Required:</strong> {request.unitsRequired}
                </p>

                <p>
                  <strong>Hospital:</strong> {request.hospitalName}
                </p>

                <p>
                  <strong>Address:</strong> {request.address}
                </p>

                <p>
                  <strong>Urgency:</strong> {request.urgency}
                </p>

                <p>
                  <strong>Required By:</strong>{" "}
                  {new Date(request.requiredBy).toLocaleString()}
                </p>

                <p>
                  <strong>Created:</strong>{" "}
                  {new Date(request.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
