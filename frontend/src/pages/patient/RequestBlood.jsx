import { useState } from "react";
import api from "../../services/api";
import "../../styles/RequestBlood.css";

const RequestBlood = () => {
  const [formData, setFormData] = useState({
    bloodGroup: "",
    unitsRequired: 1,
    hospitalName: "",
    address: "",
    latitude: "",
    longitude: "",
    urgency: "normal",
    requiredBy: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Geolocation is not supported by your browser.");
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
      () => {
        setMessage("Unable to get location. Please allow location access.");
      },
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.latitude || !formData.longitude) {
      setMessage("Please capture your location first.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/blood-requests", {
        ...formData,
        unitsRequired: Number(formData.unitsRequired),
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
      });

      setMessage(response.data.message);

      setFormData({
        bloodGroup: "",
        unitsRequired: 1,
        hospitalName: "",
        address: "",
        latitude: "",
        longitude: "",
        urgency: "normal",
        requiredBy: "",
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to create blood request.",
      );
    } finally {
      setLoading(false);
    }
  };
  const minDateTime = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 16);
  return (
    <div className="request-form-container">
      <h2>Create Blood Request</h2>
      <p>Provide the details of the blood you need.</p>

      <form onSubmit={handleSubmit} className="request-form">
        <label>Blood Group</label>
        <select
          name="bloodGroup"
          value={formData.bloodGroup}
          onChange={handleChange}
          required
        >
          <option value="">Select Blood Group</option>
          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>

        <label>Units Required</label>
        <input
          type="number"
          name="unitsRequired"
          min="1"
          value={formData.unitsRequired}
          onChange={handleChange}
          required
        />

        <label>Hospital Name</label>
        <input
          type="text"
          name="hospitalName"
          value={formData.hospitalName}
          onChange={handleChange}
          placeholder="Enter hospital name"
          required
        />

        <label>Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Enter hospital address"
          required
        />

        <button type="button" onClick={getLocation}>
          {formData.latitude
            ? "Location Captured ✓"
            : "Use My Current Location"}
        </button>

        <label>Urgency</label>
        <select name="urgency" value={formData.urgency} onChange={handleChange}>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent</option>
          <option value="critical">Critical</option>
        </select>

        <label>Required By</label>
        <input
          type="datetime-local"
          name="requiredBy"
          min={minDateTime}
          value={formData.requiredBy}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Blood Request"}
        </button>

        {message && <p className="request-message">{message}</p>}
      </form>
    </div>
  );
};

export default RequestBlood;
