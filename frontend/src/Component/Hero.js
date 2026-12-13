import React, { useState } from "react";
import "../componentcss/Hero.css";
import { useNavigate } from "react-router-dom";
import AuthNoticeModal, { isCustomerLoggedIn } from "./AuthNoticeModal";

function Hero() {
  const navigate = useNavigate();
  const [authNotice, setAuthNotice] = useState(null);

  const handleProtectedNavigation = (
    protectedPath,
    title = "Sign In to Continue",
    notLoggedInMessage = "Please sign in to your customer account to continue."
  ) => {
    if (isCustomerLoggedIn()) {
      navigate(protectedPath);
      return;
    }

    setAuthNotice({
      path: protectedPath,
      title,
      message: notLoggedInMessage,
    });
  };

  const handleProceedToLogin = () => {
    if (!authNotice) return;
    const { path, message } = authNotice;
    setAuthNotice(null);
    navigate("/customerlogin", { state: { from: path, notice: message } });
  };

  return (
    <section className="fixzy-hero" id="homepages">
      <div className="fixzy-hero-grid">
        <div className="fixzy-hero-copy">
          <div className="fixzy-hero-badge">
            <i className="fa-solid fa-shield-check" aria-hidden="true"></i>
            <span>Verified Home Experts • Fast Doorstep Service</span>
          </div>

          <h1>
            Professional Home Repair Services{" "}
            <span className="fixzy-hero-highlight">at Your Fingertips</span>
          </h1>

          <p className="fixzy-hero-tagline">
            <strong>
              Repairwala dhoondhne ki tension kyu? Jab apke paas hai apna Repairwala!
            </strong>{" "}
            Book skilled plumbers, electricians, cleaners, and AC technicians in minutes.
          </p>

          <div className="fixzy-hero-actions">
            <button
              type="button"
              className="fixzy-btn-primary"
              onClick={() =>
                handleProtectedNavigation(
                  "/book-now",
                  "Sign In to Book a Service",
                  "Please sign in to your Fixzy customer account to schedule an appointment."
                )
              }
            >
              <span>Book Now</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>

            <button
              type="button"
              className="fixzy-btn-secondary"
              onClick={() =>
                handleProtectedNavigation(
                  "/book-service",
                  "Sign In to Explore Services",
                  "Please sign in to view all available services, pricing, and book online."
                )
              }
            >
              <i className="fa-solid fa-grid-2" aria-hidden="true"></i>
              <span>Our Services</span>
            </button>
          </div>

          <div className="fixzy-hero-stats">
            <div className="fixzy-stat-item">
              <strong>500+</strong>
              <span>Verified Technicians</span>
            </div>
            <div className="fixzy-stat-item">
              <strong>4.9 ★</strong>
              <span>Customer Rating</span>
            </div>
            <div className="fixzy-stat-item">
              <strong>Same Day</strong>
              <span>Doorstep Arrival</span>
            </div>
          </div>
        </div>

        <div className="fixzy-hero-visual">
          <div className="fixzy-floating-card fixzy-floating-card--top">
            <div className="fixzy-floating-icon is-amber">
              <i className="fa-solid fa-star" aria-hidden="true"></i>
            </div>
            <div>
              <strong>Top-Rated Quality</strong>
              <span>10,000+ repairs completed</span>
            </div>
          </div>

          <div className="fixzy-visual-frame">
            <img
              src="/images/img1.jpg"
              alt="Fixzy professional home service technicians"
            />
          </div>

          <div className="fixzy-floating-card fixzy-floating-card--bottom">
            <div className="fixzy-floating-icon is-blue">
              <i className="fa-solid fa-clock" aria-hidden="true"></i>
            </div>
            <div>
              <strong>Quick Booking</strong>
              <span>Transparent upfront pricing</span>
            </div>
          </div>
        </div>
      </div>
      <AuthNoticeModal
        notice={authNotice}
        onClose={() => setAuthNotice(null)}
        onProceed={handleProceedToLogin}
      />
    </section>
  );
}

export default Hero;
