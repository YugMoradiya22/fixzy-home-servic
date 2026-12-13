import React, { useState } from "react";
import "../componentcss/Servicecard.css";
import { useNavigate } from "react-router-dom";
import AuthNoticeModal, { isCustomerLoggedIn } from "./AuthNoticeModal";

const SERVICE_ITEMS = [
  {
    id: "plumbing",
    title: "Plumbing Services",
    tag: "Most Popular",
    image: "/images/services/plumbing.jpg",
    icon: "fa-solid fa-faucet-drip",
    tone: "tone-blue",
    description:
      "Leaking pipes, clogged drains, fixture installations, and all your everyday plumbing needs.",
    highlights: [
      "Leak detection and pipe repair",
      "Tap, sink, and bathroom fitting installation",
      "Drain unclogging and motor servicing",
    ],
  },
  {
    id: "cleaning",
    title: "Home Cleaning",
    tag: "Deep Clean",
    image: "/images/services/cleaning.jpg",
    icon: "fa-solid fa-broom",
    tone: "tone-teal",
    description:
      "Thorough cleaning services for every room in your home, including deep kitchen and sofa care.",
    highlights: [
      "Full home and bathroom sanitization",
      "Kitchen degreasing and appliance wipe-down",
      "Eco-safe cleaning supplies used",
    ],
  },
  {
    id: "electrical",
    title: "Electrical Repair",
    tag: "Certified Pros",
    image: "/images/services/electrical.jpg",
    icon: "fa-solid fa-bolt",
    tone: "tone-amber",
    description:
      "Wiring problems, outlet repairs, lighting installation, and safe electrical maintenance.",
    highlights: [
      "Switchboard, MCB, and short-circuit fixes",
      "Fan, chandelier, and LED fixture mounting",
      "Inverter and home wiring inspection",
    ],
  },
  {
    id: "ac",
    title: "AC Maintenance",
    tag: "Seasonal Care",
    image: "/images/services/ac.jpg",
    icon: "fa-solid fa-snowflake",
    tone: "tone-sky",
    description:
      "Installation, repairs, gas refilling, and foam-jet cleaning of AC units for peak cooling.",
    highlights: [
      "Split & window AC deep jet servicing",
      "Cooling check and refrigerant refill",
      "Uninstallation & bracket mounting",
    ],
  },
  {
    id: "automation",
    title: "Home Automation Solution",
    tag: "Smart Home",
    image: "/images/services/automation.jpg",
    icon: "fa-solid fa-house-signal",
    tone: "tone-indigo",
    description:
      "Smart switches, security cameras, and connected automation solutions right at your fingertips.",
    highlights: [
      "Smart Wi-Fi switch & lighting setup",
      "CCTV & smart doorbell configuration",
      "Voice assistant & mobile app pairing",
    ],
  },
];

function Services() {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState(null);
  const [authNotice, setAuthNotice] = useState(null);

  const navigateOrPromptLogin = (targetPath, message) => {
    setSelectedService(null);
    if (isCustomerLoggedIn()) {
      navigate(targetPath);
      return;
    }
    setAuthNotice({
      path: targetPath,
      title: "Sign In to View Services",
      message,
    });
  };

  const handleBookService = () => {
    navigateOrPromptLogin(
      "/book-service",
      "Please sign in to your Fixzy customer account to view and book services."
    );
  };

  const handleProceedToLogin = () => {
    if (!authNotice) return;
    const { path, message } = authNotice;
    setAuthNotice(null);
    navigate("/customerlogin", { state: { from: path, notice: message } });
  };

  return (
    <section className="fixzy-services-section" id="cardsection">
      <div className="fixzy-section-inner">
        <div className="fixzy-section-header">
          <span className="fixzy-eyebrow">Our Expertise</span>
          <h2 className="fixzy-section-title">Our Services</h2>
          <p className="fixzy-section-subtitle">
            We provide a wide range of professional home repair and maintenance services
            to keep your home safe, spotless, and running smoothly.
          </p>
        </div>

        <div className="fixzy-services-grid">
          {SERVICE_ITEMS.map((service) => (
            <article className="fixzy-service-card" key={service.id}>
              <div className="fixzy-service-media">
                <img
                  src={service.image}
                  alt={service.title}
                  loading="lazy"
                  decoding="async"
                />
                <span className="fixzy-service-tag">{service.tag}</span>
              </div>

              <div className="fixzy-service-body">
                <div className={`fixzy-service-icon ${service.tone}`} aria-hidden="true">
                  <i className={service.icon}></i>
                </div>

                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <button
                  type="button"
                  className="fixzy-service-link"
                  onClick={() => setSelectedService(service)}
                >
                  <span>Learn more</span>
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="fixzy-services-cta">
          <button
            type="button"
            className="fixzy-view-all-btn"
            onClick={() =>
              navigateOrPromptLogin(
                "/book-service",
                "Please sign in to browse all Fixzy services and schedule a booking."
              )
            }
          >
            <span>View All Services</span>
            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {selectedService && (
        <div
          className="fixzy-modal-backdrop"
          onClick={() => setSelectedService(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="fixzy-service-modal-title"
        >
          <div
            className="fixzy-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="fixzy-modal-close"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>

            <div className="fixzy-modal-banner">
              <img src={selectedService.image} alt={selectedService.title} />
            </div>

            <h3 id="fixzy-service-modal-title">{selectedService.title}</h3>
            <p>{selectedService.description}</p>

            <ul className="fixzy-modal-list">
              {selectedService.highlights.map((item) => (
                <li key={item}>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="fixzy-modal-actions">
              <button
                type="button"
                className="fixzy-service-link"
                onClick={() => setSelectedService(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="fixzy-view-all-btn"
                onClick={handleBookService}
              >
                <span>Book This Service</span>
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      )}
      <AuthNoticeModal
        notice={authNotice}
        onClose={() => setAuthNotice(null)}
        onProceed={handleProceedToLogin}
      />
    </section>
  );
}

export default Services;
