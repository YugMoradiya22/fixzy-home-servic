import { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../componentcss/staffpage.css";
import { API_BASE_URL, getUploadUrl } from "../config/api";

function StaffPage() {
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [allStaff, setAllStaff] = useState([]);
  const [unassignedJobs, setUnassignedJobs] = useState([]);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [activeTab, setActiveTab] = useState("assigned");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState(null);

  // =================== CHECK LOGIN ===================
  useEffect(() => {
    const loggedStaff = localStorage.getItem("staff");
    if (!loggedStaff) {
      navigate("/stafflogin");
      return;
    }
    try {
      const staffObj = JSON.parse(loggedStaff);
      if (!staffObj._id && staffObj.id) staffObj._id = staffObj.id;
      setStaff(staffObj);
    } catch {
      localStorage.removeItem("staff");
      navigate("/stafflogin");
    }
  }, [navigate]);

  // =================== FETCH ALL STAFF ===================
  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/staff/`)
      .then((res) => setAllStaff(res.data || []))
      .catch((err) => console.error("Fetch staff error:", err));
  }, []);

  // =================== FETCH JOBS ===================
  const fetchJobs = useCallback(async () => {
    if (!staff) return;
    try {
      setLoadingJobs(true);

      const [unassignedRes, assignedRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/staff/jobs/unassigned`),
        axios.get(`${API_BASE_URL}/api/staff/jobs/assigned`),
      ]);

      setUnassignedJobs(unassignedRes.data || []);

      const assignedArray = assignedRes.data || [];
      const filtered = assignedArray.filter((job) => {
        if (!job.staffId || !staff._id) return false;
        const jobStaffId =
          typeof job.staffId === "object" ? job.staffId._id : job.staffId;
        return jobStaffId?.toString() === staff._id.toString();
      });

      setAssignedJobs(filtered);
    } catch (err) {
      console.error("Fetch jobs error:", err);
      setFeedback({
        type: "error",
        text: "Could not load jobs. Please verify the backend server is running.",
      });
    } finally {
      setLoadingJobs(false);
    }
  }, [staff]);

  useEffect(() => {
    if (staff) fetchJobs();
  }, [staff, fetchJobs]);

  // =================== COMPLETE JOB ===================
  const completeJob = async (jobId) => {
    setFeedback(null);
    try {
      setActionLoadingId(jobId);
      const res = await axios.post(
        `${API_BASE_URL}/api/staff/jobs/${jobId}/complete`
      );
      setFeedback({
        type: "success",
        text: res.data.message || "Job marked as completed!",
      });
      fetchJobs();
    } catch (err) {
      console.error("Complete job error:", err);
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Error completing job.",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // =================== LOGOUT ===================
  const handleLogout = () => {
    localStorage.removeItem("staff");
    window.dispatchEvent(new Event("session-updated"));
    navigate("/");
  };

  const staffName = staff
    ? [staff.Firstname || staff.firstname, staff.Lastname || staff.lastname]
        .filter(Boolean)
        .join(" ")
    : "Team Member";

  const staffInitials = staffName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  const staffSkill = staff?.Skill || staff?.skill || "Multi-skilled Specialist";
  const pendingQueue = useMemo(
    () => unassignedJobs.filter((j) => j.status === "Pending"),
    [unassignedJobs]
  );

  const activeJobsCount = assignedJobs.filter(
    (j) => j.status === "Accepted" || j.status === "Pending" || j.status === "Assigned"
  ).length;
  const completedJobsCount = assignedJobs.filter(
    (j) => j.status === "Completed"
  ).length;
  const totalJobsCount = unassignedJobs.length + assignedJobs.length;

  const displayedJobs = useMemo(() => {
    const base = activeTab === "assigned" ? assignedJobs : pendingQueue;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;

    return base.filter(
      (job) =>
        job.fullname?.toLowerCase().includes(q) ||
        job.service?.toLowerCase().includes(q) ||
        job.phone?.toLowerCase().includes(q) ||
        job.address?.toLowerCase().includes(q) ||
        job.date?.toLowerCase().includes(q)
    );
  }, [activeTab, assignedJobs, pendingQueue, searchQuery]);

  const getStatusClass = (status) => {
    const lower = (status || "pending").toLowerCase();
    if (lower === "completed") return "is-completed";
    if (lower === "assigned" || lower === "accepted") return "is-assigned";
    return "is-pending";
  };

  const statCards = [
    {
      key: "total",
      tone: "is-blue",
      title: "Total Jobs",
      value: totalJobsCount,
      icon: "fa-solid fa-clipboard-list",
      helper: "Assigned + queue requests",
    },
    {
      key: "pending",
      tone: "is-amber",
      title: "Unassigned Queue",
      value: pendingQueue.length,
      icon: "fa-solid fa-hourglass-half",
      helper: pendingQueue.length > 0 ? "Awaiting dispatch" : "Queue is clear",
    },
    {
      key: "completed",
      tone: "is-green",
      title: "Completed Jobs",
      value: completedJobsCount,
      icon: "fa-solid fa-circle-check",
      helper: completedJobsCount > 0 ? "Great work!" : "Finish a job to track it here",
    },
    {
      key: "staff",
      tone: "is-sky",
      title: "Total Staff",
      value: allStaff.length,
      icon: "fa-solid fa-users",
      helper: "Registered Fixzy pros",
    },
  ];

  return (
    <div className="fixzy-staff-page">
      {/* Header + Hero */}
      <header className="fixzy-staff-hero">
        <nav className="fixzy-staff-nav" aria-label="Staff navigation">
          <Link to="/" className="fixzy-staff-brand">
            <span className="fixzy-staff-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy Staff</span>
          </Link>

          <div className="fixzy-staff-nav-actions">
            <Link to="/" className="fixzy-staff-nav-link">
              <i className="fa-solid fa-house" aria-hidden="true"></i>
              <span>Home</span>
            </Link>
            <button type="button" className="fixzy-staff-logout" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="fixzy-staff-hero-inner">
          <div className="fixzy-staff-profile">
            <div className="fixzy-staff-avatar">
              {staff?.image ? (
                <img
                  src={getUploadUrl(staff.image)}
                  alt={staffName}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                staffInitials || "FX"
              )}
            </div>

            <div>
              <div className="fixzy-staff-badge">
                <i className="fa-solid fa-user-gear" aria-hidden="true"></i>
                <span>Technician Portal</span>
              </div>
              <h1>Hi, {staffName || "Team Member"}</h1>
              <p>
                Review your assigned service visits, check customer addresses, and mark jobs
                completed once finished.
              </p>
            </div>
          </div>

          <div className="fixzy-staff-meta-pills">
            <div className="fixzy-staff-meta-box">
              <span>Primary Skill</span>
              <strong>{staffSkill}</strong>
            </div>
            <div className="fixzy-staff-meta-box">
              <span>Active Jobs</span>
              <strong>{activeJobsCount}</strong>
            </div>
            <div className="fixzy-staff-meta-box">
              <span>Completed</span>
              <strong>{completedJobsCount}</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="fixzy-staff-main">
        {/* Stat Cards */}
        <section className="fixzy-staff-stats" aria-label="Staff statistics">
          {statCards.map((card) => (
            <div key={card.key} className={`fixzy-staff-stat-card ${card.tone}`}>
              <div className="fixzy-staff-stat-icon" aria-hidden="true">
                <i className={card.icon}></i>
              </div>
              <div>
                <strong>{card.value}</strong>
                <span>{card.title}</span>
                <small>{card.helper}</small>
              </div>
            </div>
          ))}
        </section>

        {feedback && (
          <div
            className={`fixzy-staff-alert ${
              feedback.type === "error" ? "is-error" : "is-success"
            }`}
            role="alert"
          >
            <span>{feedback.text}</span>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss message">
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
        )}

        {/* Jobs Panel */}
        <section className="fixzy-staff-panel" aria-label="Service jobs workspace">
          <div className="fixzy-staff-toolbar">
            <div className="fixzy-staff-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "assigned"}
                className={`fixzy-staff-tab ${activeTab === "assigned" ? "is-active" : ""}`}
                onClick={() => setActiveTab("assigned")}
              >
                <span>My Assigned Jobs</span>
                <span className="fixzy-staff-tab-count">{assignedJobs.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "unassigned"}
                className={`fixzy-staff-tab ${activeTab === "unassigned" ? "is-active" : ""}`}
                onClick={() => setActiveTab("unassigned")}
              >
                <span>Unassigned Queue</span>
                <span className="fixzy-staff-tab-count">{pendingQueue.length}</span>
              </button>
            </div>

            <div className="fixzy-staff-controls">
              <div className="fixzy-staff-search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input
                  type="text"
                  placeholder="Search customer, service, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search jobs"
                />
              </div>

              <button type="button" className="fixzy-staff-refresh" onClick={fetchJobs}>
                <i className="fa-solid fa-rotate" aria-hidden="true"></i>
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {loadingJobs ? (
            <div className="fixzy-staff-empty">
              <i className="fa-solid fa-spinner fa-spin me-2" aria-hidden="true"></i>
              Fetching the latest jobs...
            </div>
          ) : displayedJobs.length === 0 ? (
            <div className="fixzy-staff-empty">
              {activeTab === "assigned"
                ? "No assigned jobs match your current view."
                : "No unassigned pending jobs right now."}
            </div>
          ) : (
            <div className="fixzy-staff-table-wrap">
              <table className="fixzy-staff-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Service</th>
                    <th>Address</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    {activeTab === "assigned" && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {displayedJobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <div className="fixzy-staff-customer">
                          <strong>{job.fullname}</strong>
                          <span>{job.email}</span>
                        </div>
                      </td>
                      <td>{job.phone}</td>
                      <td className="fw-semibold text-primary">{job.service}</td>
                      <td style={{ maxWidth: "240px" }}>{job.address || "—"}</td>
                      <td>
                        <div>{job.date || "-"}</div>
                        <small className="text-muted">{job.time || "-"}</small>
                      </td>
                      <td>
                        <span className={`fixzy-staff-status ${getStatusClass(job.status)}`}>
                          {job.status || "Pending"}
                        </span>
                      </td>
                      {activeTab === "assigned" && (
                        <td>
                          {job.status !== "Completed" ? (
                            <button
                              type="button"
                              className="fixzy-complete-btn"
                              onClick={() => completeJob(job._id)}
                              disabled={actionLoadingId === job._id}
                            >
                              <i className="fa-solid fa-check" aria-hidden="true"></i>
                              <span>
                                {actionLoadingId === job._id ? "Updating..." : "Complete Job"}
                              </span>
                            </button>
                          ) : (
                            <span className="fixzy-done-pill">
                              <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                              <span>Done</span>
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default StaffPage;
