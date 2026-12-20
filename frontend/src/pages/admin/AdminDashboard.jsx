import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/AdminDashboard.css";

const AdminDashboard = () => {
  // Donor States
  const [donors, setDonors] = useState([]);
  const [allDonors, setAllDonors] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Blood Bank States
  const [bloodBanks, setBloodBanks] = useState([]);
  const [allBloodBanks, setAllBloodBanks] = useState([]);
  const [selectedBankStatus, setSelectedBankStatus] = useState("all");

  // Common States
  const [loading, setLoading] = useState(true);
  const [allDonorsLoading, setAllDonorsLoading] = useState(true);
  const [bloodBanksLoading, setBloodBanksLoading] = useState(true);
  const [allBloodBanksLoading, setAllBloodBanksLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // ==============================
  // DONOR MANAGEMENT
  // ==============================

  const fetchPendingDonors = async () => {
    try {
      const response = await api.get("/admin/donors/pending");
      setDonors(response.data.donors);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch pending donors.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDonors = async (status = "all") => {
    try {
      setAllDonorsLoading(true);

      const response = await api.get(`/admin/donors?status=${status}`);
      setAllDonors(response.data.donors);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch donors.");
    } finally {
      setAllDonorsLoading(false);
    }
  };

  const handleDonorVerification = async (donorId, status) => {
    try {
      setUpdatingId(donorId);

      const response = await api.patch(
        `/admin/donors/${donorId}/verification`,
        { status }
      );

      setMessage(response.data.message);

      setDonors((prev) =>
        prev.filter((donor) => donor._id !== donorId)
      );

      await fetchAllDonors(selectedStatus);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update donor verification.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDonorAccountStatus = async (donorId, isActive) => {
    try {
      setUpdatingId(donorId);

      const response = await api.patch(
        `/admin/donors/${donorId}/account-status`,
        { isActive }
      );

      setMessage(response.data.message);

      setAllDonors((prev) =>
        prev.map((donor) =>
          donor._id === donorId
            ? {
                ...donor,
                user: {
                  ...donor.user,
                  isActive: response.data.isActive,
                },
              }
            : donor
        )
      );
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update donor account.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ==============================
  // BLOOD BANK MANAGEMENT
  // ==============================

  const fetchPendingBloodBanks = async () => {
    try {
      const response = await api.get("/admin/blood-banks/pending");
      setBloodBanks(response.data.bloodBanks);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch pending blood banks.");
    } finally {
      setBloodBanksLoading(false);
    }
  };

  const fetchAllBloodBanks = async (status = "all") => {
    try {
      setAllBloodBanksLoading(true);

      const response = await api.get(
        `/admin/blood-banks?status=${status}`
      );

      setAllBloodBanks(response.data.bloodBanks);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch blood banks.");
    } finally {
      setAllBloodBanksLoading(false);
    }
  };

  // Verify or Reject Blood Bank
  const handleBloodBankVerification = async (bloodBankId, status) => {
    try {
      setUpdatingId(bloodBankId);

      const response = await api.patch(
        `/admin/blood-banks/${bloodBankId}/verification`,
        { status }
      );

      setMessage(response.data.message);

      setBloodBanks((prev) =>
        prev.filter((bank) => bank._id !== bloodBankId)
      );

      await fetchAllBloodBanks(selectedBankStatus);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Failed to update blood bank verification."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Activate or Deactivate Blood Bank
  const handleBloodBankAccountStatus = async (bloodBankId, isActive) => {
    try {
      setUpdatingId(bloodBankId);

      const response = await api.patch(
        `/admin/blood-banks/${bloodBankId}/account-status`,
        { isActive }
      );

      setMessage(response.data.message);

      setAllBloodBanks((prev) =>
        prev.map((bank) =>
          bank._id === bloodBankId
            ? {
                ...bank,
                isActive: response.data.isActive,
                user: {
                  ...bank.user,
                  isActive: response.data.isActive,
                },
              }
            : bank
        )
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Failed to update blood bank account."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==============================
  // INITIAL DATA FETCH
  // ==============================

  useEffect(() => {
    fetchPendingDonors();
    fetchAllDonors();

    fetchPendingBloodBanks();
    fetchAllBloodBanks();
  }, []);

  return (
    <div className="admin-dashboard">

      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Manage donors and blood banks on LifeLine.</p>
      </div>

      {message && (
        <div className="admin-message">
          {message}
        </div>
      )}

      {/* ================= DONOR MANAGEMENT ================= */}

      <div className="admin-section">
        <h2>Pending Donor Verifications</h2>

        {loading ? (
          <p>Loading donors...</p>
        ) : donors.length === 0 ? (
          <p>No pending donors found.</p>
        ) : (
          <div className="donor-table-wrapper">
            <table className="donor-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {donors.map((donor) => (
                  <tr key={donor._id}>
                    <td>{donor.user?.name || "N/A"}</td>
                    <td>{donor.user?.email || "N/A"}</td>
                    <td>{donor.user?.phone || "N/A"}</td>
                    <td>{donor.bloodGroup}</td>
                    <td>{donor.address || "N/A"}</td>

                    <td>
                      <div className="admin-actions">
                        <button
                          className="verify-btn"
                          disabled={updatingId === donor._id}
                          onClick={() =>
                            handleDonorVerification(donor._id, "verified")
                          }
                        >
                          Verify
                        </button>

                        <button
                          className="reject-btn"
                          disabled={updatingId === donor._id}
                          onClick={() =>
                            handleDonorVerification(donor._id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-section">
        <h2>All Registered Donors</h2>

        <div className="donor-filter">
          <label>Filter by Status:</label>

          <select
            value={selectedStatus}
            onChange={(e) => {
              const status = e.target.value;
              setSelectedStatus(status);
              fetchAllDonors(status);
            }}
          >
            <option value="all">All Donors</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {allDonorsLoading ? (
          <p>Loading donors...</p>
        ) : allDonors.length === 0 ? (
          <p>No donors found.</p>
        ) : (
          <div className="donor-table-wrapper">
            <table className="donor-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Address</th>
                  <th>Verification</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {allDonors.map((donor) => (
                  <tr key={donor._id}>
                    <td>{donor.user?.name || "N/A"}</td>
                    <td>{donor.user?.email || "N/A"}</td>
                    <td>{donor.user?.phone || "N/A"}</td>
                    <td>{donor.bloodGroup}</td>
                    <td>{donor.address || "N/A"}</td>

                    <td>
                      <span className={`status-badge ${donor.verificationStatus}`}>
                        {donor.verificationStatus}
                      </span>
                    </td>

                    <td>
                      <span className={`status-badge ${donor.user?.isActive ? "active" : "inactive"}`}>
                        {donor.user?.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {donor.verificationStatus === "verified" && donor.user && (
                        <button
                          className={donor.user.isActive ? "deactivate-btn" : "activate-btn"}
                          disabled={updatingId === donor._id}
                          onClick={() =>
                            handleDonorAccountStatus(
                              donor._id,
                              !donor.user.isActive
                            )
                          }
                        >
                          {updatingId === donor._id
                            ? "Updating..."
                            : donor.user.isActive
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= BLOOD BANK MANAGEMENT ================= */}

      <div className="admin-section">
        <h2>Pending Blood Bank Verifications</h2>

        {bloodBanksLoading ? (
          <p>Loading blood banks...</p>
        ) : bloodBanks.length === 0 ? (
          <p>No pending blood banks found.</p>
        ) : (
          <div className="donor-table-wrapper">
            <table className="donor-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Registration Number</th>
                  <th>Email</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {bloodBanks.map((bank) => (
                  <tr key={bank._id}>
                    <td>{bank.name}</td>
                    <td>{bank.registrationNumber}</td>
                    <td>{bank.email}</td>
                    <td>{bank.contactNumber}</td>
                    <td>{bank.address}</td>

                    <td>
                      <div className="admin-actions">
                        <button
                          className="verify-btn"
                          disabled={updatingId === bank._id}
                          onClick={() =>
                            handleBloodBankVerification(bank._id, "verified")
                          }
                        >
                          Verify
                        </button>

                        <button
                          className="reject-btn"
                          disabled={updatingId === bank._id}
                          onClick={() =>
                            handleBloodBankVerification(bank._id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-section">
        <h2>All Registered Blood Banks</h2>

        <div className="donor-filter">
          <label>Filter by Status:</label>

          <select
            value={selectedBankStatus}
            onChange={(e) => {
              const status = e.target.value;
              setSelectedBankStatus(status);
              fetchAllBloodBanks(status);
            }}
          >
            <option value="all">All Blood Banks</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {allBloodBanksLoading ? (
          <p>Loading blood banks...</p>
        ) : allBloodBanks.length === 0 ? (
          <p>No blood banks found.</p>
        ) : (
          <div className="donor-table-wrapper">
            <table className="donor-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Registration Number</th>
                  <th>Email</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Verification</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {allBloodBanks.map((bank) => (
                  <tr key={bank._id}>
                    <td>{bank.name}</td>
                    <td>{bank.registrationNumber}</td>
                    <td>{bank.email}</td>
                    <td>{bank.contactNumber}</td>
                    <td>{bank.address}</td>

                    <td>
                      <span className={`status-badge ${bank.verificationStatus}`}>
                        {bank.verificationStatus}
                      </span>
                    </td>

                    <td>
                      <span className={`status-badge ${bank.isActive ? "active" : "inactive"}`}>
                        {bank.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {bank.verificationStatus === "verified" && (
                        <button
                          className={bank.isActive ? "deactivate-btn" : "activate-btn"}
                          disabled={updatingId === bank._id}
                          onClick={() =>
                            handleBloodBankAccountStatus(
                              bank._id,
                              !bank.isActive
                            )
                          }
                        >
                          {updatingId === bank._id
                            ? "Updating..."
                            : bank.isActive
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminDashboard;