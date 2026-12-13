import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL, getUploadUrl } from "../config/api";

function StaffAdmin() {
  const [staffList, setStaffList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    Firstname: "",
    Lastname: "",
    Email: "",
    Phone: "",
    Skill: "",
    Experience: "",
    image: null,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalServices: 0,
    totalBookings: 0,
  });

  const API_URL = `${API_BASE_URL}/api/staff`;

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const staffPerPage = 5;

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard-stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  // Fetch staff
  const fetchStaff = useCallback(async () => {
    try {
      const res = await axios.get(API_URL);
      setStaffList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching staff:", err);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchStats();
    fetchStaff();
  }, [fetchStaff]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) setFormData({ ...formData, image: files[0] });
    else setFormData({ ...formData, [name]: value });
  };

  const resetForm = () => {
    setFormData({
      Firstname: "",
      Lastname: "",
      Email: "",
      Phone: "",
      Skill: "",
      Experience: "",
      image: null,
    });
    setEditingStaff(null);
  };

  const openModal = (staff = null) => {
    if (staff) {
      setEditingStaff(staff);
      setFormData({
        Firstname: staff.Firstname,
        Lastname: staff.Lastname,
        Email: staff.Email,
        Phone: staff.Phone,
        Skill: staff.Skill,
        Experience: staff.Experience,
        image: null,
      });
    } else resetForm();
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // Validation
    if (!/^[A-Za-z\s]+$/.test(formData.Skill)) {
      setMessage("❌ Skill can only contain letters");
      setLoading(false);
      return;
    }
    if (!/^\d+$/.test(formData.Experience)) {
      setMessage("❌ Experience must be a number");
      setLoading(false);
      return;
    }

    const form = new FormData();
    for (const key in formData) {
      if (formData[key]) form.append(key, formData[key]);
    }

    try {
      if (editingStaff) {
        await axios.put(`${API_URL}/${editingStaff._id}`, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMessage("✅ Staff updated successfully!");
      } else {
        await axios.post(`${API_URL}/register`, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMessage("✅ Staff added successfully!");
      }
      fetchStaff();
      fetchStats();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error("Error saving staff:", err);
      setMessage(`❌ ${err.response?.data?.message || "Error saving staff!"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this staff?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessage("🗑️ Staff deleted successfully!");
      fetchStaff();
      fetchStats();
    } catch (err) {
      console.error("Delete staff error:", err);
      setMessage("❌ Error deleting staff!");
    }
  };

  // Pagination logic
  const filteredStaff = staffList.filter(
    (s) =>
      s.Firstname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.Lastname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.Email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.Phone?.includes(searchQuery) ||
      s.Skill?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const indexOfLast = currentPage * staffPerPage;
  const indexOfFirst = indexOfLast - staffPerPage;
  const currentStaff = filteredStaff.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredStaff.length / staffPerPage);

  return (
    <AdminLayout
      title="Staff Management"
      subtitle="Manage your staff members, skills, and experience."
      stats={stats}
    >
      {message && <div className="alert alert-info">{message}</div>}

      {/* Add Staff + Search Row */}
      <div className="fixzy-admin-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => openModal()}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>
          Add Staff
        </button>

        <div className="fixzy-admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by name, email, phone, or skill..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Staff Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-person-workspace" aria-hidden="true"></i>
            Staff List
          </h5>
          <span className="badge-count">{filteredStaff.length}</span>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Firstname</th>
                <th>Lastname</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Skill</th>
                <th>Experience</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentStaff.length > 0 ? (
                currentStaff.map((s, i) => (
                  <tr key={s._id}>
                    <td>{indexOfFirst + i + 1}</td>
                    <td>
                      {s.image ? (
                        <img
                          src={getUploadUrl(s.image)}
                          width="40"
                          height="40"
                          alt="staff"
                          style={{ borderRadius: "50%" }}
                        />
                      ) : (
                        "No Image"
                      )}
                    </td>
                    <td className="fw-semibold text-dark">{s.Firstname}</td>
                    <td className="fw-semibold text-dark">{s.Lastname}</td>
                    <td>{s.Email}</td>
                    <td>{s.Phone}</td>
                    <td>
                      <span className="fixzy-status-pill is-assigned">{s.Skill}</span>
                    </td>
                    <td>{s.Experience} Years</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openModal(s)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(s._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-4 text-muted">
                    No staff found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="d-flex justify-content-center">
            <nav>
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
            </nav>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h5>{editingStaff ? "Update Staff" : "Add Staff"}</h5>
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="mb-2">
                <label>First Name</label>
                <input
                  type="text"
                  name="Firstname"
                  value={formData.Firstname}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Last Name</label>
                <input
                  type="text"
                  name="Lastname"
                  value={formData.Lastname}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Email</label>
                <input
                  type="email"
                  name="Email"
                  value={formData.Email}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Phone</label>
                <input
                  type="text"
                  name="Phone"
                  value={formData.Phone}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Skill</label>
                <input
                  type="text"
                  name="Skill"
                  value={formData.Skill}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Experience</label>
                <input
                  type="text"
                  name="Experience"
                  value={formData.Experience}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Image</label>
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Saving..." : editingStaff ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default StaffAdmin;
