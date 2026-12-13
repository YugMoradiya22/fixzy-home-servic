import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL } from "../config/api";

function StructCustomer() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalStaff: 0,
    totalServices: 0,
    totalBookings: 0,
  });

  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    Firstname: "",
    Lastname: "",
    Email: "",
    Phone: "",
    password: "",
  });
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchCustomers();
  }, []);

  // Fetch Dashboard Stats
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard-stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Stats fetch error:", err);
    }
  };

  // Fetch All Customers
  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/customers`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error("Customer fetch error:", err);
    }
  };

  // Open Modal (Add / Update)
  const openForm = (customer = null) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({ ...customer, password: "" });
    } else {
      setEditingCustomer(null);
      setFormData({
        Firstname: "",
        Lastname: "",
        Email: "",
        Phone: "",
        password: "",
      });
    }
    setShowModal(true);
  };

  // Handle Form Input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Save (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      if (editingCustomer) {
        const res = await fetch(
          `${API_BASE_URL}/api/customers/${editingCustomer._id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              Firstname: formData.Firstname,
              Lastname: formData.Lastname,
              Email: formData.Email,
              Phone: formData.Phone,
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to update customer");
        setMessage({ type: "success", text: "Customer updated successfully." });
      } else {
        const res = await fetch(
          `${API_BASE_URL}/api/customers/register`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to add customer");
        setMessage({ type: "success", text: "Customer added successfully." });
      }
      fetchCustomers();
      fetchStats();
      setShowModal(false);
    } catch (err) {
      console.error("Save error:", err);
      setMessage({ type: "danger", text: err.message || "Failed to save customer." });
    }
  };

  // Delete Customer
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this customer?")) return;
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customers/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete customer");
      setMessage({ type: "success", text: "Customer deleted successfully." });
      fetchCustomers();
      fetchStats();
    } catch (err) {
      console.error("Delete error:", err);
      setMessage({ type: "danger", text: err.message || "Failed to delete customer." });
    }
  };

  // Handle Search Input
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  // Filtered Customers
  const filteredCustomers = customers.filter((c) => {
    const query = searchQuery.toLowerCase();
    return (
      c.Firstname?.toLowerCase().includes(query) ||
      c.Lastname?.toLowerCase().includes(query) ||
      c.Email?.toLowerCase().includes(query) ||
      c.Phone?.toLowerCase().includes(query)
    );
  });

  return (
    <AdminLayout
      title="Customer Management"
      subtitle="Manage customer accounts and contact information."
      stats={stats}
    >
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Add Customer + Search */}
      <div className="fixzy-admin-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => openForm()}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>
          Add Customer
        </button>

        <div className="fixzy-admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>

      {/* Customer Table */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-people-fill" aria-hidden="true"></i>
            Customers
          </h5>
          <span className="badge-count">{filteredCustomers.length}</span>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Firstname</th>
                <th>Lastname</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((c, i) => (
                  <tr key={c._id}>
                    <td>{i + 1}</td>
                    <td className="fw-semibold text-dark">{c.Firstname}</td>
                    <td className="fw-semibold text-dark">{c.Lastname}</td>
                    <td>{c.Email}</td>
                    <td>{c.Phone}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openForm(c)}
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(c._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No customers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h5>{editingCustomer ? "Update Customer" : "Add Customer"}</h5>
            <form onSubmit={handleSubmit}>
              {["Firstname", "Lastname", "Email", "Phone", "password"].map((f) => (
                <div key={f} className="mb-2">
                  <label>{f}:</label>
                  <input
                    name={f}
                    type={f === "password" ? "password" : "text"}
                    value={formData[f]}
                    onChange={handleChange}
                    className="form-control"
                    required={!editingCustomer || f !== "password"}
                  />
                </div>
              ))}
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

export default StructCustomer;
