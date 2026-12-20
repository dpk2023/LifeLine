import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/PatientDashboard.css";
import { useNavigate } from "react-router-dom";

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);

  // Tracking States
  const [trackingData, setTrackingData] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState("");
  const [trackingRequestId, setTrackingRequestId] = useState(null);

  // Blood Bank Search States
  const [showBloodBankSearch, setShowBloodBankSearch] = useState(false);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("A+");
  const [bloodBanks, setBloodBanks] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searched, setSearched] = useState(false);

  // Donor Search States
  const [showDonorSearch, setShowDonorSearch] = useState(false);
  const [selectedDonorBloodGroup, setSelectedDonorBloodGroup] =
    useState("A+");
  const [donors, setDonors] = useState([]);
  const [donorSearchLoading, setDonorSearchLoading] = useState(false);
  const [donorSearchError, setDonorSearchError] = useState("");
  const [donorsSearched, setDonorsSearched] = useState(false);

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  // Fetch Patient Requests
  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await api.get("/blood-requests/my-requests");

      setRequests(response.data.bloodRequests);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch blood requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Cancel Blood Request
  const handleCancelRequest = async (requestId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this blood request?"
    );

    if (!confirmCancel) return;

    try {
      const response = await api.patch(
        `/blood-requests/${requestId}/cancel`
      );

      setRequests((prev) =>
        prev.map((request) =>
          request._id === requestId
            ? response.data.bloodRequest
            : request
        )
      );

      if (trackingRequestId === requestId) {
        await handleTrackRequest(requestId, true);
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to cancel blood request."
      );
    }
  };

  // Confirm Donation
  const handleConfirmDonation = async (requestId, donorId) => {
    const confirmed = window.confirm(
      "Have you received the blood donation from this donor?"
    );

    if (!confirmed) return;

    try {
      setConfirmingId(donorId);

      await api.patch(
        `/blood-requests/${requestId}/donors/${donorId}/confirm`
      );

      alert("Donation confirmed successfully!");

      await fetchRequests();

      if (trackingRequestId === requestId) {
        await handleTrackRequest(requestId, true);
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to confirm donation."
      );
    } finally {
      setConfirmingId(null);
    }
  };

  // Track Blood Request
  const handleTrackRequest = async (requestId, refresh = false) => {
    if (!refresh && trackingRequestId === requestId) {
      setTrackingRequestId(null);
      setTrackingData(null);
      setTrackingError("");
      return;
    }

    try {
      setTrackingLoading(true);
      setTrackingRequestId(requestId);
      setTrackingData(null);
      setTrackingError("");

      const response = await api.get(
        `/blood-requests/${requestId}/tracking`
      );

      setTrackingData(response.data.tracking);
    } catch (error) {
      setTrackingError(
        error.response?.data?.message || "Failed to load request tracking."
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  // Search Nearby Blood Banks
  const handleSearchBloodBanks = async () => {
    setSearchLoading(true);
    setSearchError("");
    setBloodBanks([]);
    setSearched(false);

    if (!navigator.geolocation) {
      setSearchError("Geolocation is not supported by your browser.");
      setSearchLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await api.get("/blood-inventory/search", {
            params: {
              bloodGroup: selectedBloodGroup,
              latitude,
              longitude,
              maxDistance: 50000,
            },
          });

          setBloodBanks(response.data.results || []);
          setSearched(true);
        } catch (error) {
          setSearchError(
            error.response?.data?.message ||
              "Failed to search nearby blood banks."
          );
        } finally {
          setSearchLoading(false);
        }
      },
      () => {
        setSearchError(
          "Unable to access your location. Please allow location permission."
        );
        setSearchLoading(false);
      }
    );
  };

  // Search Nearby Donors
  const handleSearchDonors = async () => {
    setDonorSearchLoading(true);
    setDonorSearchError("");
    setDonors([]);
    setDonorsSearched(false);

    if (!navigator.geolocation) {
      setDonorSearchError(
        "Geolocation is not supported by your browser."
      );
      setDonorSearchLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await api.get("/donors/search", {
            params: {
              bloodGroup: selectedDonorBloodGroup,
              latitude,
              longitude,
              maxDistance: 50000,
            },
          });

          setDonors(response.data.donors || []);
          setDonorsSearched(true);
        } catch (error) {
          setDonorSearchError(
            error.response?.data?.message ||
              "Failed to search nearby donors."
          );
        } finally {
          setDonorSearchLoading(false);
        }
      },
      () => {
        setDonorSearchError(
          "Unable to access your location. Please allow location permission."
        );
        setDonorSearchLoading(false);
      }
    );
  };

  return (
    <div className="patient-dashboard">

      {/* Welcome Section */}
      <div className="patient-welcome">
        <div>
          <span className="dashboard-label">PATIENT PORTAL</span>
          <h1>Welcome, {user?.name}!</h1>
          <p>
            Find nearby blood donors and blood banks when you need them.
          </p>
        </div>

        <div className="welcome-icon">🩸</div>
      </div>

      {/* Patient Actions */}
      <div className="patient-actions">
        <h2>What do you need today?</h2>
        <p>Choose an option to get started.</p>

        <div className="patient-action-grid">

          <div className="patient-action-card">
            <div className="action-icon">🩸</div>
            <h3>Request Blood</h3>
            <p>
              Create a blood request and connect with potential donors.
            </p>

            <button
              type="button"
              onClick={() => navigate("/patient/request-blood")}
            >
              Request Blood
            </button>
          </div>

          <div className="patient-action-card">
            <div className="action-icon">🔍</div>
            <h3>Find Blood Donors</h3>
            <p>
              Search for nearby donors based on blood group and location.
            </p>

            <button
              type="button"
              onClick={() => {
                setShowDonorSearch(!showDonorSearch);
                setShowBloodBankSearch(false);
                setDonors([]);
                setDonorSearchError("");
                setDonorsSearched(false);
              }}
            >
              {showDonorSearch ? "Close Search" : "Find Donors"}
            </button>
          </div>

          <div className="patient-action-card">
            <div className="action-icon">🏥</div>
            <h3>Find Blood Banks</h3>
            <p>
              Discover nearby blood banks and check their inventory.
            </p>

            <button
              type="button"
              onClick={() => {
                setShowBloodBankSearch(!showBloodBankSearch);
                setShowDonorSearch(false);
                setBloodBanks([]);
                setSearchError("");
                setSearched(false);
              }}
            >
              {showBloodBankSearch ? "Close Search" : "Find Blood Banks"}
            </button>
          </div>

        </div>
      </div>

      {/* Nearby Donor Search */}
      {showDonorSearch && (
        <div className="blood-bank-search">
          <h2>Find Nearby Blood Donors</h2>

          <p>
            Search verified and available donors within 50 km
            of your current location.
          </p>

          <div className="blood-bank-search-form">
            <select
              value={selectedDonorBloodGroup}
              onChange={(e) =>
                setSelectedDonorBloodGroup(e.target.value)
              }
            >
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSearchDonors}
              disabled={donorSearchLoading}
            >
              {donorSearchLoading ? "Searching..." : "Search Donors"}
            </button>
          </div>

          {donorSearchError && (
            <p className="error-message">{donorSearchError}</p>
          )}

          {donorsSearched && donors.length === 0 && (
            <div className="empty-requests">
              No available verified donors found for{" "}
              {selectedDonorBloodGroup} blood group nearby.
            </div>
          )}

          {donors.length > 0 && (
            <div className="blood-bank-results">
              <h3>Available Donors ({donors.length})</h3>

              {donors.map((donor) => (
                <div
                  className="blood-bank-result-card"
                  key={donor.donorId}
                >
                  <div className="blood-bank-result-header">
                    <h3>{donor.name}</h3>
                    <span>{donor.bloodGroup}</span>
                  </div>

                  <p>
                    <strong>Address:</strong> {donor.address}
                  </p>

                  <p>
                    <strong>Contact:</strong> {donor.phone || "Not provided"}
                  </p>

                  <p>
                    <strong>Email:</strong> {donor.email || "Not provided"}
                  </p>

                  <p>
                    <strong>Total Donations:</strong>{" "}
                    {donor.totalDonations}
                  </p>

                  <p>
                    <strong>Last Donation:</strong>{" "}
                    {donor.lastDonationDate
                      ? new Date(
                          donor.lastDonationDate
                        ).toLocaleDateString()
                      : "No previous donation recorded"}
                  </p>

                  <p>
                    <strong>Availability:</strong>{" "}
                    {donor.isAvailable ? "Available" : "Unavailable"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Blood Bank Search */}
      {showBloodBankSearch && (
        <div className="blood-bank-search">
          <h2>Find Nearby Blood Banks</h2>

          <p>
            Find verified blood banks within 50 km of your current
            location and check blood availability.
          </p>

          <div className="blood-bank-search-form">
            <select
              value={selectedBloodGroup}
              onChange={(e) => setSelectedBloodGroup(e.target.value)}
            >
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSearchBloodBanks}
              disabled={searchLoading}
            >
              {searchLoading
                ? "Searching..."
                : "Search Nearby Blood Banks"}
            </button>
          </div>

          {searchError && (
            <p className="error-message">{searchError}</p>
          )}

          {searched && bloodBanks.length === 0 && (
            <div className="empty-requests">
              No verified blood banks found with{" "}
              {selectedBloodGroup} blood available within 50 km.
            </div>
          )}

          {bloodBanks.length > 0 && (
            <div className="blood-bank-results">
              <h3>Nearby Blood Banks ({bloodBanks.length})</h3>

              {bloodBanks.map((item, index) => {
                const bank = item.bloodBank;

                if (!bank) return null;

                return (
                  <div
                    className="blood-bank-result-card"
                    key={`${bank._id}-${item.bloodGroup}-${index}`}
                  >
                    <div className="blood-bank-result-header">
                      <h3>{bank.name}</h3>
                      <span>Verified</span>
                    </div>

                    <p>
                      <strong>Address:</strong> {bank.address}
                    </p>

                    <p>
                      <strong>Contact:</strong>{" "}
                      {bank.contactNumber || "Not provided"}
                    </p>

                    <p>
                      <strong>Email:</strong>{" "}
                      {bank.email || "Not provided"}
                    </p>

                    <h4>Blood Availability</h4>

                    <div className="blood-inventory-grid">
                      <div className="blood-inventory-item">
                        <strong>{item.bloodGroup}</strong>
                        <span>{item.availableUnits} Units</span>
                      </div>
                    </div>

                    <p>
                      <strong>Last Updated:</strong>{" "}
                      {item.lastUpdated
                        ? new Date(item.lastUpdated).toLocaleString()
                        : "Not available"}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* My Blood Requests */}
      <div className="patient-requests">
        <div>
          <h2>My Blood Requests</h2>
          <p>Track the status of your blood requests.</p>
        </div>

        {loading ? (
          <div className="empty-requests">
            Loading your requests...
          </div>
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

                <button
                  type="button"
                  className="track-request-btn"
                  onClick={() => handleTrackRequest(request._id)}
                >
                  {trackingRequestId === request._id
                    ? "Close Tracking"
                    : "Track Request"}
                </button>

                {trackingRequestId === request._id && (
                  <div className="request-tracking">
                    <h4>Request Tracking</h4>

                    {trackingLoading ? (
                      <p>Loading tracking details...</p>
                    ) : trackingError ? (
                      <p className="error-message">{trackingError}</p>
                    ) : trackingData ? (
                      <>
                        <div className="tracking-summary">
                          <div>
                            <strong>{trackingData.completedUnits}</strong>
                            <span>Completed Units</span>
                          </div>

                          <div>
                            <strong>{trackingData.remainingUnits}</strong>
                            <span>Remaining Units</span>
                          </div>

                          <div>
                            <strong>{trackingData.unitsRequired}</strong>
                            <span>Required Units</span>
                          </div>
                        </div>

                        <div className="tracking-status">
                          Request Status:{" "}
                          <span
                            className={`request-status ${trackingData.status}`}
                          >
                            {trackingData.status.replace("_", " ")}
                          </span>
                        </div>

                        <div className="tracking-timeline">
                          {trackingData.timeline.map((event, index) => (
                            <div
                              className="tracking-event"
                              key={index}
                            >
                              <div className="tracking-marker">✓</div>

                              <div className="tracking-event-content">
                                <h5>{event.title}</h5>
                                <p>{event.description}</p>

                                <small>
                                  {event.date
                                    ? new Date(event.date).toLocaleString()
                                    : "Date unavailable"}
                                </small>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                )}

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

                {/* Donor Responses */}
                <div className="donor-responses">
                  <h4>Donor Responses</h4>

                  {!request.donorResponses ||
                  request.donorResponses.length === 0 ? (
                    <p>No donor has responded yet.</p>
                  ) : (
                    request.donorResponses.map((response, index) => (
                      <div
                        key={response._id || index}
                        className="donor-response-card"
                      >
                        <p>
                          <strong>Donor:</strong>{" "}
                          {response.donor?.user?.name || "Donor"}
                        </p>

                        <p>
                          <strong>Blood Group:</strong>{" "}
                          {response.donor?.bloodGroup || "N/A"}
                        </p>

                        <p>
                          <strong>Response:</strong>{" "}
                          <span
                            className={`response-status ${response.status}`}
                          >
                            {response.status}
                          </span>
                        </p>

                        {response.status === "accepted" &&
                          request.status !== "cancelled" &&
                          request.status !== "fulfilled" && (
                            <button
                              onClick={() =>
                                handleConfirmDonation(
                                  request._id,
                                  response.donor?._id
                                )
                              }
                              disabled={
                                !response.donor?._id ||
                                confirmingId === response.donor?._id
                              }
                            >
                              {confirmingId === response.donor?._id
                                ? "Confirming..."
                                : "Confirm Donation"}
                            </button>
                          )}
                      </div>
                    ))
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default PatientDashboard;
