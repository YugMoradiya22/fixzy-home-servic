import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../componentcss/Header.css";

const SESSION_EVENT = "session-updated";

const getActiveSession = () => {
  if (localStorage.getItem("admin")) {
    return { key: "admin", label: "Admin", dashboardPath: "/admin" };
  }
  if (localStorage.getItem("staff")) {
    return { key: "staff", label: "Staff", dashboardPath: "/staff-dashboard" };
  }
  if (localStorage.getItem("customer")) {
    return { key: "customer", label: "Customer", dashboardPath: "/book-now" };
  }
  return null;
};

function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSession, setActiveSession] = useState(() => getActiveSession());
  const [toastMessage, setToastMessage] = useState("");
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const syncSession = useCallback(() => {
    const session = getActiveSession();
    setActiveSession(session);
    if (session) {
      setShowDropdown(false);
    }
  }, []);

  useEffect(() => {
    syncSession();
    window.addEventListener("storage", syncSession);
    window.addEventListener(SESSION_EVENT, syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener(SESSION_EVENT, syncSession);
    };
  }, [syncSession]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleClick = () => {
    setShowDropdown((prev) => !prev);
  };

  const handleLogout = () => {
    if (!activeSession) return;

    localStorage.removeItem(activeSession.key);
    setActiveSession(null);
    setShowDropdown(false);
    window.dispatchEvent(new Event(SESSION_EVENT));
    setToastMessage("Signed out successfully.");
    navigate("/");
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="fixzy-header">
      <nav className="fixzy-navbar" aria-label="Main navigation">
        <a href="#homepages" className="fixzy-brand">
          <span className="fixzy-brand-mark" aria-hidden="true">
            <i className="fa-solid fa-screwdriver-wrench"></i>
          </span>
          <span>Fixzy</span>
        </a>

        <ul className={`fixzy-nav-links ${mobileMenuOpen ? "is-open" : ""}`}>
          <li>
            <a href="#homepages" onClick={closeMobileMenu}>Home</a>
          </li>
          <li>
            <a href="#cardsection" onClick={closeMobileMenu}>Services</a>
          </li>
          <li>
            <a href="#How-We-Work" onClick={closeMobileMenu}>How It Works</a>
          </li>
          <li>
            <a href="#testimonials" onClick={closeMobileMenu}>Reviews</a>
          </li>
          <li>
            <a href="#footerqw" onClick={closeMobileMenu}>Contact</a>
          </li>
          {activeSession?.key === "customer" && (
            <li>
              <Link to="/my-bookings" onClick={closeMobileMenu}>My Bookings</Link>
            </li>
          )}
        </ul>

        <div className="fixzy-nav-actions" ref={dropdownRef}>
          {activeSession ? (
            <>
              <Link to={activeSession.dashboardPath} className="fixzy-session-pill">
                <i className="fa-solid fa-circle-user" aria-hidden="true"></i>
                {activeSession.label} Portal
              </Link>
              <button type="button" className="fixzy-login-btn is-logout" onClick={handleLogout}>
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="fixzy-login-btn"
                onClick={handleClick}
                aria-expanded={showDropdown}
                aria-haspopup="true"
              >
                <span>Login</span>
                <i className={`fa-solid fa-chevron-${showDropdown ? "up" : "down"}`} aria-hidden="true"></i>
              </button>

              {showDropdown && (
                <div className="fixzy-dropdown" role="menu">
                  <Link to="/customerlogin" onClick={() => setShowDropdown(false)} role="menuitem">
                    <i className="fa-solid fa-user" aria-hidden="true"></i>
                    Customer Login
                  </Link>
                  <Link to="/stafflogin" onClick={() => setShowDropdown(false)} role="menuitem">
                    <i className="fa-solid fa-user-gear" aria-hidden="true"></i>
                    Staff Login
                  </Link>
                  <Link to="/Admincheck" onClick={() => setShowDropdown(false)} role="menuitem">
                    <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                    Admin Portal
                  </Link>
                </div>
              )}
            </>
          )}

          <button
            type="button"
            className="fixzy-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <i className={`fa-solid ${mobileMenuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true"></i>
          </button>
        </div>
      </nav>

      {toastMessage && (
        <div className="fixzy-header-toast" role="status" aria-live="polite">
          <span className="fixzy-header-toast-icon" aria-hidden="true">
            <i className="fa-solid fa-circle-check"></i>
          </span>
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            aria-label="Dismiss notification"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;
