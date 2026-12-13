import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL, getUploadUrl } from "../config/api";

function Struct() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalServices: 0,
    totalBookings: 0,
  });

  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/dashboard-stats`)
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => console.error("Stats error:", err));

    fetch(`${API_BASE_URL}/api/booking`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setBookings(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        }
      })
      .catch((err) => console.error("Bookings error:", err));

    fetch(`${API_BASE_URL}/api/staff`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setStaff(data);
      })
      .catch((err) => console.error("Staff error:", err));
  }, []);

  const getStatusClass = (status) => {
    const lower = (status || "pending").toLowerCase();
    if (lower === "completed") return "is-completed";
    if (lower === "assigned" || lower === "accepted") return "is-assigned";
    return "is-pending";
  };

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Welcome back! Here's an overview of Fixzy operations today."
      stats={stats}
      headerExtra={
        <button
          type="button"
          className="btn btn-primary btn-sm px-3"
          onClick={() => navigate("/Assign-roles")}
        >
          <i className="bi bi-person-lines-fill me-1" aria-hidden="true"></i>
          Assign Jobs
        </button>
      }
    >
      {/* Latest Bookings Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-calendar-check-fill" aria-hidden="true"></i>
            Latest Bookings
          </h5>
          <div className="d-flex align-items-center gap-2">
            <span className="badge-count">{bookings.length}</span>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => navigate("/admin/bookings")}
            >
              View All
            </button>
          </div>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Service</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.slice(0, 7).map((b, i) => (
                  <tr key={b._id}>
                    <td>{i + 1}</td>
                    <td>
                      <div className="fw-semibold text-dark">{b.fullname || "N/A"}</div>
                      <small className="text-muted">{b.email || ""}</small>
                    </td>
                    <td>{b.phone || "N/A"}</td>
                    <td>
                      <span className="fw-semibold text-primary">{b.service || "N/A"}</span>
                    </td>
                    <td>
                      <div>{b.date || "N/A"}</div>
                      <small className="text-muted">{b.time || ""}</small>
                    </td>
                    <td>
                      <span className={`fixzy-status-pill ${getStatusClass(b.status)}`}>
                        {b.status || "Pending"}
                      </span>
                    </td>
                    <td>{b.address || "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-person-workspace" aria-hidden="true"></i>
            Staff Members
          </h5>
          <div className="d-flex align-items-center gap-2">
            <span className="badge-count">{staff.length}</span>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => navigate("/admin/staff")}
            >
              Manage Staff
            </button>
          </div>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Technician</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Skill</th>
                <th>Experience</th>
              </tr>
            </thead>
            <tbody>
              {staff.length > 0 ? (
                staff.slice(0, 7).map((s, i) => (
                  <tr key={s._id}>
                    <td>{i + 1}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {s.image ? (
                          <img
                            src={getUploadUrl(s.image)}
                            alt={s.Firstname}
                            width="40"
                            height="40"
                            style={{ borderRadius: "50%" }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : null}
                        <span className="fw-semibold text-dark">
                          {`${s.Firstname || ""} ${s.Lastname || ""}`.trim() || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td>{s.Email || "N/A"}</td>
                    <td>{s.Phone || "N/A"}</td>
                    <td>
                      <span className="fixzy-status-pill is-assigned">{s.Skill || "N/A"}</span>
                    </td>
                    <td>{s.Experience ? `${s.Experience} yrs` : "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No staff found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Struct;
