import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/BloodBankDashboard.css";

const BloodBankDashboard = () => {
  const [bloodBank, setBloodBank] = useState(null);
  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    registrationNumber: "",
    contactNumber: "",
    email: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  const [selectedGroup, setSelectedGroup] = useState("A+");
  const [availableUnits, setAvailableUnits] = useState("");

  const bloodGroups = [
    "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-",
  ];

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const profileResponse = await api.get("/blood-banks/profile");

      setBloodBank(profileResponse.data.bloodBank);

      const inventoryResponse = await api.get(
        "/blood-inventory/my-inventory"
      );

      setInventory(inventoryResponse.data.inventory);
    } catch (error) {
      if (error.response?.status === 404) {
        setBloodBank(null);
      } else {
        setError(
          error.response?.data?.message ||
          "Failed to load blood bank dashboard."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Register Blood Bank
 const handleRegister = async (e) => {
  e.preventDefault();

  try {
    setError("");
    setMessage("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await api.post("/blood-banks/register", {
            name: formData.name,
            registrationNumber: formData.registrationNumber,
            contactNumber: formData.contactNumber,
            email: formData.email,
            address: formData.address,
            latitude,
            longitude,
          });

          setBloodBank(response.data.bloodBank);

          await api.post("/blood-inventory/initialize");

          setMessage("Blood bank registered successfully!");

          await fetchDashboard();
        } catch (error) {
          setError(
            error.response?.data?.message ||
            "Blood bank registration failed."
          );
        }
      },
      () => {
        setError("Please allow location access to register your blood bank.");
      }
    );
  } catch (error) {
    setError("Something went wrong.");
  }
};
  // Update Blood Inventory
  const handleUpdateInventory = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const response = await api.put("/blood-inventory/update", {
        bloodGroup: selectedGroup,
        availableUnits: Number(availableUnits),
      });

      setMessage("Blood inventory updated successfully.");

      setAvailableUnits("");

      await fetchDashboard();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to update inventory."
      );
    }
  };

  if (loading) {
    return <div className="dashboard-container">Loading...</div>;
  }

  // Registration Form
  if (!bloodBank) {
    return (
      <div className="bloodbank-container">
        <h1>Register Your Blood Bank</h1>
        <p>Register your blood bank with LifeLine.</p>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}

        <form onSubmit={handleRegister} className="bloodbank-form">
          <input
            type="text"
            name="name"
            placeholder="Blood Bank Name"
            value={formData.name}
            onChange={handleFormChange}
            required
          />

          <input
            type="text"
            name="registrationNumber"
            placeholder="Registration Number"
            value={formData.registrationNumber}
            onChange={handleFormChange}
            required
          />

          <input
            type="tel"
            name="contactNumber"
            placeholder="Contact Number"
            value={formData.contactNumber}
            onChange={handleFormChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleFormChange}
            required
          />

          <textarea
            name="address"
            placeholder="Complete Address"
            value={formData.address}
            onChange={handleFormChange}
            required
          />

          <button type="submit">
            Register Blood Bank
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bloodbank-container">
      <h1>Blood Bank Dashboard</h1>

      <div className="bloodbank-profile">
        <h2>{bloodBank.name}</h2>

        <p><strong>Registration:</strong> {bloodBank.registrationNumber}</p>
        <p><strong>Email:</strong> {bloodBank.email}</p>
        <p><strong>Contact:</strong> {bloodBank.contactNumber}</p>
        <p><strong>Address:</strong> {bloodBank.address}</p>

        <p>
          <strong>Verification:</strong>{" "}
          {bloodBank.verificationStatus}
        </p>

        <p>
          <strong>Account Status:</strong>{" "}
          {bloodBank.isActive ? "Active" : "Inactive"}
        </p>
      </div>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <section className="inventory-section">
        <h2>Blood Inventory</h2>

        <div className="inventory-grid">
          {inventory.map((item) => (
            <div className="inventory-card" key={item._id}>
              <h3>{item.bloodGroup}</h3>
              <p>{item.availableUnits} Units</p>
            </div>
          ))}
        </div>

        {bloodBank.verificationStatus === "verified" &&
          bloodBank.isActive && (
            <form
              onSubmit={handleUpdateInventory}
              className="inventory-form"
            >
              <h3>Update Blood Stock</h3>

              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
              >
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0"
                step="1"
                placeholder="Available Units"
                value={availableUnits}
                onChange={(e) => setAvailableUnits(e.target.value)}
                required
              />

              <button type="submit">
                Update Inventory
              </button>
            </form>
          )}

        {bloodBank.verificationStatus !== "verified" && (
          <p>
            Inventory updates will be available after admin verification.
          </p>
        )}
      </section>
    </div>
  );
};

export default BloodBankDashboard;