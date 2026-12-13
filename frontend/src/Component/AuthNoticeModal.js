import React, { useEffect } from "react";

/**
 * Checks whether a valid customer session exists in localStorage.
 */
export function isCustomerLoggedIn() {
  const customerSession = localStorage.getItem("customer");
  if (!customerSession) return false;
  try {
    const customer = JSON.parse(customerSession);
    return Boolean(customer && customer.Email);
  } catch {
    localStorage.removeItem("customer");
    return false;
  }
}

/**
 * Modern Fixzy sign-in notification modal shown instead of browser window.alert().
 */
function AuthNoticeModal({ notice, onClose, onProceed }) {
  useEffect(() => {
    if (!notice) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [notice, onClose]);

  if (!notice) return null;

  return (
    <div
      className="fixzy-notice-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fixzy-auth-notice-title"
    >
      <div className="fixzy-notice-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="fixzy-notice-close"
          onClick={onClose}
          aria-label="Close notification"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>

        <div className="fixzy-notice-icon" aria-hidden="true">
          <i className="fa-solid fa-lock"></i>
        </div>

        <span className="fixzy-notice-badge">Customer Account Required</span>
        <h3 id="fixzy-auth-notice-title">{notice.title || "Sign In to Continue"}</h3>
        <p>{notice.message}</p>

        <div className="fixzy-notice-actions">
          <button type="button" className="fixzy-notice-cancel" onClick={onClose}>
            Maybe Later
          </button>
          <button type="button" className="fixzy-notice-confirm" onClick={onProceed}>
            <span>Sign In Now</span>
            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthNoticeModal;
