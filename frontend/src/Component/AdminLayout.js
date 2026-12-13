import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../componentcss/adminstruc.css";

const NAV_ITEMS = [
  { path: "/admin", label: "Dashboard", icon: "bi bi-grid-1x2-fill" },
  { path: "/admin/staff", label: "Manage Staff", icon: "bi bi-person-workspace" },
  { path: "/admin/service", label: "Manage Services", icon: "bi bi-box-seam-fill" },
  { path: "/admin/bookings", label: "Manage Bookings", icon: "bi bi-calendar-check-fill" },
  { path: "/admin/customer", label: "Manage Customers", icon: "bi bi-people-fill" },
  { path: "/Assign-roles", label: "Assign Jobs", icon: "bi bi-person-lines-fill" },
];

/**
 * Shared Fixzy Admin Console layout with responsive dark-navy sidebar, top bar, and optional stats grid.
 */
function AdminLayout({ title, subtitle, stats, headerExtra, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const normalizedPath =
    location.pathname.length > 1 && location.pathname.endsWith("/")
      ? location.pathname.slice(0, -1)
      : location.pathname;

  const handleNavigate = (path) => {
    setSidebarOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin");
    window.dispatchEvent(new Event("session-updated"));
    navigate("/");
  };

  return (
    <div className="fixzy-admin-shell">
      {sidebarOpen && (
        <div
          className="fixzy-admin-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`fixzy-admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="fixzy-admin-brand">
          <Link to="/admin" className="fixzy-admin-brand-link" onClick={() => setSidebarOpen(false)}>
            <span className="fixzy-admin-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy</span>
          </Link>
          <span className="fixzy-admin-badge">Admin</span>
        </div>

        <ul className="fixzy-admin-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = normalizedPath === item.path;
            return (
              <li key={item.path}>
                <button
                  type="button"
                  className={`fixzy-admin-nav-item ${isActive ? "is-active" : ""}`}
                  onClick={() => handleNavigate(item.path)}
                >
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="fixzy-admin-sidebar-footer">
          <Link to="/" className="fixzy-admin-site-link">
            <i className="bi bi-globe2" aria-hidden="true"></i>
            <span>View Public Site</span>
          </Link>
          <button type="button" className="fixzy-admin-logout" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="fixzy-admin-main">
        <header className="fixzy-admin-header">
          <div className="fixzy-admin-header-left">
            <button
              type="button"
              className="fixzy-admin-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin sidebar"
            >
              <i className="bi bi-list" aria-hidden="true"></i>
            </button>
            <div>
              <h2>{title}</h2>
              {subtitle && <p className="fixzy-admin-subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="fixzy-admin-header-right">
            {headerExtra}
            <span className="fixzy-admin-pill">
              <i className="bi bi-shield-check" aria-hidden="true"></i>
              <span>Administrator</span>
            </span>
          </div>
        </header>

        <main className="fixzy-admin-content">
          {stats && (
            <div className="stats-grid">
              <div className="card-stats bg-blue" onClick={() => handleNavigate("/admin/customer")}>
                <div className="stat-icon">
                  <i className="bi bi-people-fill" aria-hidden="true"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.totalCustomers ?? 0}</h3>
                  <p>Total Customers</p>
                </div>
              </div>

              <div className="card-stats bg-green" onClick={() => handleNavigate("/admin/staff")}>
                <div className="stat-icon">
                  <i className="bi bi-person-workspace" aria-hidden="true"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.totalStaff ?? 0}</h3>
                  <p>Total Staff</p>
                </div>
              </div>

              <div className="card-stats bg-orange" onClick={() => handleNavigate("/admin/service")}>
                <div className="stat-icon">
                  <i className="bi bi-box-seam-fill" aria-hidden="true"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.totalServices ?? 0}</h3>
                  <p>Total Services</p>
                </div>
              </div>

              <div className="card-stats bg-red" onClick={() => handleNavigate("/admin/bookings")}>
                <div className="stat-icon">
                  <i className="bi bi-calendar-check-fill" aria-hidden="true"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.totalBookings ?? 0}</h3>
                  <p>Total Bookings</p>
                </div>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
