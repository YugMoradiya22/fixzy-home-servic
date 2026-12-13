import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL } from "../config/api";

function BookingAdmin() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalServices: 0,
    totalBookings: 0,
  });

  const [bookings, setBookings] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [formData, setFormData] = useState({
    staffId: "",
    status: "Pending",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 8;

  useEffect(() => {
    fetchStats();
    fetchBookings();
    fetchStaff();
  }, []);

  // ===== Fetch Stats =====
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard-stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Stats fetch error:", err);
    }
  };

  // ===== Fetch Bookings =====
  const fetchBookings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/booking`);
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error("Bookings fetch error:", err);
    }
  };

  // ===== Fetch Staff =====
  const fetchStaff = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/staff`);
      const data = await res.json();
      setStaffList(data);
    } catch (err) {
      console.error("Staff fetch error:", err);
    }
  };

  // ===== Open Update Modal =====
  const openForm = (booking = null) => {
    if (booking) {
      setEditingBooking(booking);
      setFormData({
        staffId: booking.staffId?._id || "",
        status: booking.status,
      });
    } else {
      setEditingBooking(null);
      setFormData({ staffId: "", status: "Pending" });
    }
    setShowModal(true);
  };

  // ===== Handle Change =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ===== Handle Search =====
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  // ===== Filtered Bookings =====
  const filteredBookings = bookings.filter((b) => {
    const query = searchQuery.toLowerCase();
    return (
      b.fullname?.toLowerCase().includes(query) ||
      b.email?.toLowerCase().includes(query) ||
      b.phone?.toLowerCase().includes(query) ||
      b.service?.toLowerCase().includes(query)
    );
  });

  // ===== Update Booking =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingBooking) return;
    setMessage(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/booking/${editingBooking._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update booking");

      setMessage({ type: "success", text: "Booking updated successfully." });
      fetchBookings();
      fetchStats();
      setShowModal(false);
    } catch (err) {
      console.error("Update error:", err);
      setMessage({ type: "danger", text: err.message || "Failed to update booking." });
    }
  };

  // ===== Delete Booking =====
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this booking?")) return;
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/booking/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete booking");

      setMessage({ type: "success", text: "Booking deleted successfully." });
      fetchBookings();
      fetchStats();
    } catch (err) {
      console.error("Delete error:", err);
      setMessage({ type: "danger", text: err.message || "Failed to delete booking." });
    }
  };

  // ===== Pagination =====
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredBookings.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(filteredBookings.length / rowsPerPage);

  const getStatusClass = (status) => {
    const lower = (status || "pending").toLowerCase();
    if (lower === "completed") return "is-completed";
    if (lower === "assigned" || lower === "accepted") return "is-assigned";
    return "is-pending";
  };

  return (
    <AdminLayout
      title="Booking Management"
      subtitle="View and manage all customer bookings and technician assignments."
      stats={stats}
    >
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Search Bar */}
      <div className="fixzy-admin-toolbar">
        <div className="fixzy-admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by name, email, phone, or service..."
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Booking Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-calendar-check-fill" aria-hidden="true"></i>
            Bookings
          </h5>
          <span className="badge-count">{filteredBookings.length}</span>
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
                <th>Staff</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentRows.length > 0 ? (
                currentRows.map((b, i) => (
                  <tr key={b._id}>
                    <td>{indexOfFirstRow + i + 1}</td>
                    <td>
                      <div className="fw-semibold text-dark">{b.fullname}</div>
                      <small className="text-muted">{b.email}</small>
                    </td>
                    <td>{b.phone}</td>
                    <td className="fw-semibold text-primary">{b.service}</td>
                    <td>
                      <div>{b.date}</div>
                      <small className="text-muted">{b.time}</small>
                    </td>
                    <td>
                      {b.staffId
                        ? `${b.staffId.Firstname} ${b.staffId.Lastname}`
                        : "Not Assigned"}
                    </td>
                    <td>
                      <span className={`fixzy-status-pill ${getStatusClass(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openForm(b)}
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(b._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center">
            <ul className="pagination">
              {[...Array(totalPages)].map((_, i) => (
                <li
                  key={i}
                  className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
                >
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h5>Update Booking</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-2">
                <label>Assign Staff:</label>
                <select
                  name="staffId"
                  className="form-select"
                  value={formData.staffId}
                  onChange={handleChange}
                >
                  <option value="">Select Staff</option>
                  {staffList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.Firstname} {s.Lastname}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-2">
                <label>Status:</label>
                <select
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleChange}
                >
                  {["Pending", "Assigned", "Accepted", "Completed"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default BookingAdmin;
