import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/DonorDashboard.css";
import IncomingBloodRequests from "../../components/IncomingBloodRequests";

const DonorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [donationHistory, setDonationHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    bloodGroup: "",
    address: "",
    latitude: "",
    longitude: "",
    lastDonationDate: "",
  });

  const fetchDonationHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await api.get("/donors/donation-history");

      setDonationHistory(response.data.donationHistory || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to fetch donation history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get("/donors/profile");
      const donor = response.data.donorProfile;

      setProfile(donor);

      setFormData({
        bloodGroup: donor.bloodGroup,
        address: donor.address,
        latitude: donor.location.coordinates[1],
        longitude: donor.location.coordinates[0],
        lastDonationDate: donor.lastDonationDate
          ? new Date(donor.lastDonationDate).toISOString().split("T")[0]
          : "",
      });

      await fetchDonationHistory();
    } catch (error) {
      if (error.response?.status !== 404) {
        setMessage("Unable to fetch donor profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Geolocation is not supported.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));

        setMessage("Location captured successfully.");
      },
      () => setMessage("Unable to capture location.")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (formData.latitude === "" || formData.longitude === "") {
      setMessage("Please capture your location.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...formData,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
        lastDonationDate: formData.lastDonationDate || null,
      };

      const response = profile
        ? await api.put("/donors/profile", payload)
        : await api.post("/donors/profile", payload);

      setProfile(response.data.donorProfile);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to save donor profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async () => {
    try {
      const response = await api.patch("/donors/availability", {
        isAvailable: !profile.isAvailable,
      });

      setProfile((prev) => ({
        ...prev,
        isAvailable: response.data.isAvailable,
      }));

      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update availability."
      );
    }
  };

  if (loading) {
    return <div className="donor-loading">Loading dashboard...</div>;
  }

  return (
    <div className="donor-dashboard">
      <div className="donor-welcome">
        <div>
          <h1>Donor Dashboard</h1>
          <p>Manage your donor profile and availability.</p>
        </div>
      </div>

      {message && <div className="donor-message">{message}</div>}

      {profile && (
        <div className="availability-card">
          <div>
            <h3>Donation Availability</h3>
            <p>
              Current Status:{" "}
              <strong>
                {profile.isAvailable ? "Available" : "Unavailable"}
              </strong>
            </p>
          </div>

          <button
            onClick={toggleAvailability}
            className={
              profile.isAvailable ? "unavailable-btn" : "available-btn"
            }
          >
            Mark as {profile.isAvailable ? "Unavailable" : "Available"}
          </button>
        </div>
      )}

      <div className="donor-profile-card">
        <h2>{profile ? "Update Donor Profile" : "Create Donor Profile"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Blood Group</label>
          <select
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleChange}
            required
          >
            <option value="">Select Blood Group</option>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
              (group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              )
            )}
          </select>

          <label>Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
          />

          <button type="button" onClick={captureLocation}>
            Capture Current Location
          </button>

          {formData.latitude !== "" && (
            <p className="location-status">Location captured ✓</p>
          )}

          <label>Last Donation Date</label>
          <input
            type="date"
            name="lastDonationDate"
            value={formData.lastDonationDate}
            onChange={handleChange}
          />

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : profile
                ? "Update Profile"
                : "Create Profile"}
          </button>
        </form>
      </div>

      {profile && (
        <div className="donor-stats">
          <div>
            <h3>{profile.bloodGroup}</h3>
            <p>Blood Group</p>
          </div>

          <div>
            <h3>{profile.totalDonations}</h3>
            <p>Total Donations</p>
          </div>

          <div>
            <h3>{profile.verificationStatus}</h3>
            <p>Verification Status</p>
          </div>
        </div>
      )}

      {/* Donation History */}
      {profile && (
        <div className="donation-history-section">
          <h2>My Donation History</h2>
          <p>Keep track of your completed blood donations.</p>

          {historyLoading ? (
            <p>Loading donation history...</p>
          ) : donationHistory.length === 0 ? (
            <div className="empty-donation-history">
              <h3>No Donations Yet</h3>
              <p>Your completed donations will appear here.</p>
            </div>
          ) : (
            <div className="donation-history-list">
              {donationHistory.map((donation, index) => (
                <div
                  className="donation-history-card"
                  key={donation._id || index}
                >
                  <h3>
                    {donation.bloodRequest?.bloodGroup || profile.bloodGroup}{" "}
                    Blood Donation
                  </h3>

                  <p>
                    <strong>Hospital:</strong>{" "}
                    {donation.bloodRequest?.hospitalName || "N/A"}
                  </p>

                  <p>
                    <strong>Address:</strong>{" "}
                    {donation.bloodRequest?.address || "N/A"}
                  </p>

                  <p>
                    <strong>Donation Date:</strong>{" "}
                    {new Date(donation.donatedAt).toLocaleDateString()}
                  </p>

                  <span className="donation-completed-badge">
                    Completed
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <IncomingBloodRequests />
    </div>
  );
};

export default DonorDashboard;