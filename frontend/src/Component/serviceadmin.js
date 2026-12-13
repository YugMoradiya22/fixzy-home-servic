import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL, getUploadUrl } from "../config/api";

function ServiceAdmin() {
  // Stats
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalServices: 0,
    totalBookings: 0,
  });

  // Services
  const [services, setServices] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    category: "",
    serviceName: "",
    description: "",
    visitCharge: "",
    offers: "",
    image: null,
  });

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const API_URL = `${API_BASE_URL}/api/service`;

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

  // Fetch services
  const fetchServices = useCallback(async () => {
    try {
      const res = await axios.get(API_URL);
      setServices(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching services:", err);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchStats();
    fetchServices();
  }, [fetchServices]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) setFormData({ ...formData, image: files[0] });
    else setFormData({ ...formData, [name]: value });
  };

  const resetForm = () => {
    setFormData({
      category: "",
      serviceName: "",
      description: "",
      visitCharge: "",
      offers: "",
      image: null,
    });
    setEditingService(null);
  };

  const openModal = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        category: service.category,
        serviceName: service.serviceName,
        description: service.description,
        visitCharge: service.visitCharge,
        offers: service.offers,
        image: null,
      });
    } else resetForm();
    setShowModal(true);
  };

  // --- UPDATED SUBMIT FUNCTION ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData();
    for (const key in formData) {
      if (formData[key]) form.append(key, formData[key]);
    }

    try {
      if (editingService) {
        await axios.put(`${API_URL}/${editingService._id}`, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMessage("✅ Service updated successfully!");
      } else {
        await axios.post(`${API_URL}/create`, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMessage("✅ Service added successfully!");
      }
      fetchServices();
      fetchStats();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error("Error saving service:", err);
      
      // Check if backend sent a specific error message (e.g., Duplicate key)
      if (err.response && err.response.data && err.response.data.message) {
        setMessage(`❌ ${err.response.data.message}`);
      } else {
        setMessage("❌ Error saving service!");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessage("🗑️ Service deleted successfully!");
      fetchServices();
      fetchStats();
    } catch (err) {
      console.error("Delete service error:", err);
      setMessage("❌ Error deleting service!");
    }
  };

  // Search handler
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // Filtered services based on search
  const filteredServices = services.filter((s) => {
    const query = searchQuery.toLowerCase();
    return (
      s.category?.toLowerCase().includes(query) ||
      s.serviceName?.toLowerCase().includes(query) ||
      s.description?.toLowerCase().includes(query) ||
      s.visitCharge?.toString().includes(query)
    );
  });

  // Pagination
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredServices.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(filteredServices.length / rowsPerPage);

  return (
    <AdminLayout
      title="Service Management"
      subtitle="Manage your service catalog, pricing, and offers."
      stats={stats}
    >
      {message && (
        <div className={`alert ${message.includes("❌") ? "alert-danger" : "alert-info"}`}>
          {message}
        </div>
      )}

      {/* Search + Add Button */}
      <div className="fixzy-admin-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => openModal()}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>
          Add Service
        </button>

        <div className="fixzy-admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by name, category, description or price..."
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Services Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-box-seam-fill" aria-hidden="true"></i>
            Service List
          </h5>
          <span className="badge-count">{filteredServices.length}</span>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Service Name</th>
                <th>Category</th>
                <th>Description</th>
                <th>Visit Charge</th>
                <th>Offers</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentRows.length > 0 ? (
                currentRows.map((s, i) => (
                  <tr key={s._id}>
                    <td>{indexOfFirstRow + i + 1}</td>
                    <td>
                      {s.image ? (
                        <img
                          src={getUploadUrl(s.image)}
                          alt={s.serviceName}
                          style={{ width: "48px", height: "48px", borderRadius: "10px" }}
                        />
                      ) : (
                        "No Image"
                      )}
                    </td>
                    <td className="fw-semibold text-dark">{s.serviceName}</td>
                    <td>
                      <span className="fixzy-status-pill is-assigned">{s.category}</span>
                    </td>
                    <td style={{ maxWidth: "240px" }}>{s.description}</td>
                    <td className="fw-bold text-dark">₹{s.visitCharge}</td>
                    <td>
                      {s.offers ? (
                        <span className="fixzy-status-pill is-completed">{s.offers}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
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
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No services found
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
            <h5>{editingService ? "Update Service" : "Add Service"}</h5>
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="mb-2">
                <label>Category</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Service Name</label>
                <input
                  type="text"
                  name="serviceName"
                  value={formData.serviceName}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Visit Charge</label>
                <input
                  type="number"
                  name="visitCharge"
                  value={formData.visitCharge}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="mb-2">
                <label>Offers</label>
                <input
                  type="text"
                  name="offers"
                  value={formData.offers}
                  onChange={handleChange}
                  className="form-control"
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
                  {loading ? "Saving..." : editingService ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default ServiceAdmin;