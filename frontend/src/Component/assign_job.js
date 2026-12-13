import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout";
import { API_BASE_URL } from "../config/api";

const AssignJobs = () => {
  const [unassigned, setUnassigned] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [selectedStaff, setSelectedStaff] = useState({});
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchStaff = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/staff`);
      setStaffList(res.data);
    } catch (err) {
      console.error("Staff fetch error:", err);
    }
  };

  const fetchUnassigned = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/booking/jobs/unassigned`);
      setUnassigned(res.data);
    } catch (err) {
      console.error("Unassigned fetch error:", err);
    }
  };

  const fetchAssigned = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/booking/jobs/assigned`);
      setAssigned(res.data);
    } catch (err) {
      console.error("Assigned fetch error:", err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchStaff();
      await fetchUnassigned();
      await fetchAssigned();
    };
    loadData();
  }, []);

  const normalizeStaffId = (staffId) => {
    if (!staffId) return null;
    if (typeof staffId === "string") return staffId;
    if (typeof staffId === "object") {
      if (staffId._id) return staffId._id.toString();
      if (staffId.id) return staffId.id.toString();
    }
    return staffId.toString ? staffId.toString() : null;
  };

  const activeStaffIds = assigned.reduce((acc, job) => {
    if (job.status !== "Completed") {
      const normalized = normalizeStaffId(job.staffId);
      if (normalized) acc.add(normalized);
    }
    return acc;
  }, new Set());

  const assignStaff = async (bookingId) => {
    const staffId = selectedStaff[bookingId];
    const normalizedStaffId = normalizeStaffId(staffId);

    if (!normalizedStaffId) {
      setErrors((prev) => ({ ...prev, [bookingId]: "Select a staff member first." }));
      return;
    }

    if (activeStaffIds.has(normalizedStaffId)) {
      setErrors((prev) => ({ ...prev, [bookingId]: "Staff has an active job." }));
      return;
    }

    setLoading(true);
    setErrors((prev) => ({ ...prev, [bookingId]: "" }));

    try {
      await axios.post(`${API_BASE_URL}/api/booking/jobs/${bookingId}/assign`, {
        staffId: normalizedStaffId,
      });
      setMessage("Staff assigned successfully!");
      setMessageType("success");

      setUnassigned((prev) => prev.filter((job) => job._id !== bookingId));
      fetchAssigned();
      setSelectedStaff((prev) => ({ ...prev, [bookingId]: "" }));
    } catch (err) {
      console.error(err);
      setMessage("Failed to assign staff.");
      setMessageType("danger");
    } finally {
      setLoading(false);
    }
  };

  const deleteBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to delete this booking?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/booking/${bookingId}`);
      setMessage("Booking deleted!");
      setMessageType("warning");
      setUnassigned((prev) => prev.filter((job) => job._id !== bookingId));
      setAssigned((prev) => prev.filter((job) => job._id !== bookingId));
    } catch (err) {
      console.error(err);
      setMessage("Delete failed");
      setMessageType("danger");
    }
  };

  const filterJobs = (jobs, includeStaff = false) => {
    if (!searchTerm) return jobs;
    return jobs.filter((job) => {
      const search = searchTerm.toLowerCase();
      const matchesCustomer =
        job.fullname?.toLowerCase().includes(search) ||
        job.phone?.toLowerCase().includes(search) ||
        job.service?.toLowerCase().includes(search);
      const matchesStaff =
        includeStaff &&
        ((job.staffName && job.staffName.toLowerCase().includes(search)) ||
          (job.skill && job.skill.toLowerCase().includes(search)));
      return matchesCustomer || matchesStaff;
    });
  };

  const unassignedRows = filterJobs(unassigned);
  const assignedRows = filterJobs(assigned, true);

  return (
    <AdminLayout
      title="Assign Jobs"
      subtitle="Match pending customer bookings with available Fixzy technicians."
    >
      <div className="fixzy-admin-toolbar">
        <div className="fixzy-admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by customer, phone, service, staff, or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="d-flex gap-2">
          <span className="fixzy-status-pill is-pending">
            Unassigned: {unassignedRows.length}
          </span>
          <span className="fixzy-status-pill is-completed">
            Assigned: {assignedRows.length}
          </span>
        </div>
      </div>

      {message && <div className={`alert alert-${messageType}`}>{message}</div>}

      {/* Unassigned Jobs */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-hourglass-split" aria-hidden="true"></i>
            Unassigned Jobs
          </h5>
          <span className="badge-count">{unassignedRows.length}</span>
        </div>
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Service</th>
                <th>Address</th>
                <th>Date & Time</th>
                <th>Assign Technician</th>
              </tr>
            </thead>
            <tbody>
              {unassignedRows.length > 0 ? (
                unassignedRows.map((job, idx) => (
                  <tr key={job._id}>
                    <td>{idx + 1}</td>
                    <td className="fw-semibold text-dark">{job.fullname}</td>
                    <td>{job.phone}</td>
                    <td>
                      <span className="fw-semibold text-primary">{job.service}</span>
                    </td>
                    <td>{job.address || "N/A"}</td>
                    <td>
                      <div>{job.date}</div>
                      <small className="text-muted">{job.time}</small>
                    </td>
                    <td style={{ minWidth: "240px" }}>
                      <select
                        className={`form-select form-select-sm ${errors[job._id] ? "is-invalid" : ""}`}
                        value={selectedStaff[job._id] || ""}
                        onChange={(e) =>
                          setSelectedStaff((prev) => ({ ...prev, [job._id]: e.target.value }))
                        }
                      >
                        <option value="">-- Select Staff --</option>
                        {staffList.map((s) => {
                          const staffKey = normalizeStaffId(s._id);
                          const isBusy = activeStaffIds.has(staffKey);
                          return (
                            <option key={s._id} value={staffKey || ""} disabled={isBusy}>
                              {s.Firstname} {s.Lastname} ({s.Skill}) {isBusy ? "(Busy)" : ""}
                            </option>
                          );
                        })}
                      </select>
                      {errors[job._id] && (
                        <div className="invalid-feedback d-block">{errors[job._id]}</div>
                      )}

                      <div className="mt-2 d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          disabled={loading}
                          onClick={() => assignStaff(job._id)}
                        >
                          Assign
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => deleteBooking(job._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No unassigned jobs
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assigned Jobs */}
      <div className="admin-card">
        <div className="card-header-modern">
          <h5>
            <i className="bi bi-check2-circle" aria-hidden="true"></i>
            Assigned Jobs
          </h5>
          <span className="badge-count">{assignedRows.length}</span>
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
                <th>Skill</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignedRows.length > 0 ? (
                assignedRows.map((job, idx) => (
                  <tr key={job._id}>
                    <td>{idx + 1}</td>
                    <td className="fw-semibold text-dark">{job.fullname}</td>
                    <td>{job.phone}</td>
                    <td>{job.service}</td>
                    <td>
                      <div>{job.date}</div>
                      <small className="text-muted">{job.time}</small>
                    </td>
                    <td className="fw-semibold">{job.staffName || "N/A"}</td>
                    <td>{job.skill || "N/A"}</td>
                    <td>
                      <span
                        className={`fixzy-status-pill ${
                          job.status === "Completed" ? "is-completed" : "is-assigned"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteBooking(job._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-4 text-muted">
                    No assigned jobs
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AssignJobs;
