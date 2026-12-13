import React from "react";
import "../componentcss/Howwework.css";
import { useNavigate } from "react-router-dom";

const STEPS = [
  {
    number: "01",
    title: "Choose a Service",
    description:
      "Browse our range of home repair and maintenance services and select exactly what you need.",
    icon: "fa-solid fa-hand-pointer",
  },
  {
    number: "02",
    title: "Book Appointment",
    description:
      "Pick your preferred date and time slot, share your address, and confirm in seconds.",
    icon: "fa-solid fa-calendar-check",
  },
  {
    number: "03",
    title: "Get It Fixed",
    description:
      "A verified Fixzy technician arrives on time and completes the job with guaranteed quality.",
    icon: "fa-solid fa-screwdriver-wrench",
  },
];

function Howwework() {
  const navigate = useNavigate();

  return (
    <section className="fixzy-how-section" id="How-We-Work">
      <div className="fixzy-how-inner">
        <div className="fixzy-section-header">
          <span className="fixzy-eyebrow">Simple Process</span>
          <h2 className="fixzy-section-title">How It Works</h2>
          <p className="fixzy-section-subtitle">
            Getting your home repaired has never been easier. Book a trusted expert in three quick steps.
          </p>
        </div>

        <div className="fixzy-steps-grid">
          {STEPS.map((step) => (
            <article className="fixzy-step-card" key={step.number}>
              <span className="fixzy-step-number">Step {step.number}</span>
              <div className="fixzy-step-icon" aria-hidden="true">
                <i className={step.icon}></i>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>

        <div className="fixzy-how-cta">
          <button
            type="button"
            onClick={() => navigate("/book-service")}
            className="fixzy-view-all-btn"
          >
            <span>Book a Service Now</span>
            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </section>
  );
}

export default Howwework;
