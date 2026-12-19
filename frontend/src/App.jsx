import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import RequestBlood from "./pages/patient/RequestBlood";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import PatientDashboard from "./pages/patient/PatientDashboard";
import DonorDashboard from "./pages/donor/DonorDashboard";
import BloodBankDashboard from "./pages/bloodbank/BloodBankDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient Routes */}
        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/request-blood" element={<RequestBlood />} />
        </Route>

        {/* Donor Routes */}
        <Route element={<ProtectedRoute allowedRoles={["donor"]} />}>
          <Route path="/donor" element={<DonorDashboard />} />
        </Route>

        {/* Blood Bank Routes */}
        <Route element={<ProtectedRoute allowedRoles={["bloodBank"]} />}>
          <Route path="/bloodbank" element={<BloodBankDashboard />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Not Found */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;