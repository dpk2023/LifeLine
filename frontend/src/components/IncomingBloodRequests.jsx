import { useEffect, useState } from "react";
import api from "../services/api";

const IncomingBloodRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = async () => {
    try {
      const response = await api.get("/donors/requests");
      setRequests(response.data.requests);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to fetch blood requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleResponse = async (requestId, action) => {
    try {
      setProcessingId(requestId);
      setMessage("");

      const response = await api.patch(
        `/donors/requests/${requestId}/respond`,
        { action }
      );

      setRequests((prev) =>
        prev.filter((request) => request._id !== requestId)
      );

      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to respond to request."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <p>Loading incoming requests...</p>;
  }

  return (
    <section className="incoming-requests">
      <h2>Incoming Blood Requests</h2>

      {message && <p>{message}</p>}

      {requests.length === 0 ? (
        <p>No matching blood requests found nearby.</p>
      ) : (
        <div className="requests-list">
          {requests.map((request) => (
            <div className="request-card" key={request._id}>
              <h3>
                {request.bloodGroup} Blood Required
              </h3>

              <p>
                <strong>Patient:</strong>{" "}
                {request.requester?.name || "Unknown"}
              </p>

              <p>
                <strong>Hospital:</strong> {request.hospitalName}
              </p>

              <p>
                <strong>Address:</strong> {request.address}
              </p>

              <p>
                <strong>Units Required:</strong>{" "}
                {request.unitsRequired}
              </p>

              <p>
                <strong>Urgency:</strong> {request.urgency}
              </p>

              <p>
                <strong>Required By:</strong>{" "}
                {new Date(request.requiredBy).toLocaleString()}
              </p>

              <div className="request-actions">
                <button
                  onClick={() =>
                    handleResponse(request._id, "accepted")
                  }
                  disabled={processingId === request._id}
                >
                  Accept
                </button>

                <button
                  onClick={() =>
                    handleResponse(request._id, "rejected")
                  }
                  disabled={processingId === request._id}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default IncomingBloodRequests;