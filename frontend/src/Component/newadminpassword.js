import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { AuthShell, PasswordInput } from "./AuthShell";
import { API_BASE_URL } from "../config/api";

const ADMIN_PERKS = [
  { icon: "fa-solid fa-chart-line", text: "Monitor bookings, customers & revenue metrics" },
  { icon: "fa-solid fa-users-gear", text: "Assign technicians and manage staff accounts" },
  { icon: "fa-solid fa-screwdriver-wrench", text: "Add, update, and organize service listings" },
];

function Admincheck() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { email, password } = formData;

    // Hardcoded admin fallback
    if (email === "admin@gmail.com" && password === "admin123") {
      localStorage.setItem("admin", JSON.stringify({ email }));
      window.dispatchEvent(new Event("session-updated"));
      const redirectPath = location.state?.from || "/admin";
      navigate(redirectPath);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/login`, formData);

      if (res.data.success) {
        localStorage.setItem("admin", JSON.stringify(res.data.admin || { email }));
        window.dispatchEvent(new Event("session-updated"));
        const redirectPath = location.state?.from || "/admin";
        navigate(redirectPath);
      } else {
        setError(res.data.message || "Invalid email or password");
      }
    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Invalid credentials");
      } else {
        setError("Server not reachable. Please verify the backend is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      roleKey="admin"
      roleLabel="Admin Console"
      roleIcon="fa-solid fa-shield-halved"
      asideTitle="Fixzy Operations Control Center."
      asideDescription="Authorized administrators can manage service catalogs, assign jobs, and oversee platform activity."
      perks={ADMIN_PERKS}
      compact
    >
      <div className="fixzy-auth-heading">
        <h1>Admin Login</h1>
        <p>Sign in with your administrator credentials to continue.</p>
      </div>

      {error && (
        <div className="fixzy-auth-alert is-error">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
          <span>{error}</span>
        </div>
      )}

      <form className="fixzy-auth-form" onSubmit={handleSubmit}>
        <div className="fixzy-field">
          <label htmlFor="email">Admin Email</label>
          <div className="fixzy-input-wrap">
            <i className="fa-solid fa-envelope fixzy-input-icon" aria-hidden="true"></i>
            <input
              type="email"
              id="email"
              placeholder="admin@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <PasswordInput
          id="password"
          label="Password"
          placeholder="Enter admin password"
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit" className="fixzy-auth-submit is-admin" disabled={loading}>
          <span>{loading ? "Authenticating..." : "Sign In to Admin Panel"}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </form>
    </AuthShell>
  );
}

export default Admincheck;
