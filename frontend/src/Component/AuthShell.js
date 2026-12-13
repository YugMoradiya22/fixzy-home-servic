import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../componentcss/AuthLayout.css";

const PORTAL_LINKS = [
  { key: "customer", to: "/customerlogin", label: "Customer", icon: "fa-solid fa-user" },
  { key: "staff", to: "/stafflogin", label: "Staff", icon: "fa-solid fa-user-gear" },
  { key: "admin", to: "/Admincheck", label: "Admin", icon: "fa-solid fa-shield-halved" },
];

/**
 * Shared split-card authentication shell used across Customer, Staff, and Admin portals.
 */
export function AuthShell({
  roleKey,
  roleLabel,
  roleIcon,
  asideTitle,
  asideDescription,
  perks,
  compact = false,
  children,
}) {
  const variantClass = roleKey === "staff" ? "is-staff" : roleKey === "admin" ? "is-admin" : "";

  return (
    <div className="fixzy-auth-page">
      <div className={`fixzy-auth-card ${compact ? "is-compact" : ""}`}>
        <aside className={`fixzy-auth-aside ${variantClass}`}>
          <div>
            <div className="fixzy-auth-top-row">
              <Link to="/" className="fixzy-auth-brand">
                <span className="fixzy-auth-brand-mark" aria-hidden="true">
                  <i className="fa-solid fa-screwdriver-wrench"></i>
                </span>
                <span>Fixzy</span>
              </Link>

              <Link to="/" className="fixzy-auth-home-link">
                <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                <span>Home</span>
              </Link>
            </div>

            <div className="fixzy-auth-role-badge">
              <i className={roleIcon} aria-hidden="true"></i>
              <span>{roleLabel}</span>
            </div>

            <h2>{asideTitle}</h2>
            <p className="fixzy-auth-aside-copy">{asideDescription}</p>

            <ul className="fixzy-auth-perks">
              {perks.map((perk) => (
                <li key={perk.text}>
                  <i className={perk.icon} aria-hidden="true"></i>
                  <span>{perk.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="fixzy-auth-switcher">
            <span className="fixzy-auth-switcher-label">Switch Portal</span>
            <div className="fixzy-auth-portal-links">
              {PORTAL_LINKS.map((portal) => (
                <Link
                  key={portal.key}
                  to={portal.to}
                  className={portal.key === roleKey ? "is-active" : ""}
                >
                  <i className={portal.icon} aria-hidden="true"></i>
                  <span>{portal.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <main className="fixzy-auth-main">
          <div className="fixzy-auth-mobile-bar">
            <Link to="/">
              <i className="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to Fixzy Home
            </Link>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748b" }}>
              {roleLabel}
            </span>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}

/**
 * Password input with built-in lock icon and show/hide visibility toggle.
 */
export function PasswordInput({ id, label, placeholder, value, onChange, required = true }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="fixzy-field">
      <label htmlFor={id}>{label}</label>
      <div className="fixzy-input-wrap">
        <i className="fa-solid fa-lock fixzy-input-icon" aria-hidden="true"></i>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className="has-toggle"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
        />
        <button
          type="button"
          className="fixzy-eye-btn"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        >
          <i className={`fa-solid ${visible ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
        </button>
      </div>
    </div>
  );
}
