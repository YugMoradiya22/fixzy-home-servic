import React from "react";
import "../componentcss/ready.css";
import { useNavigate } from "react-router-dom";

function Callaction() {
  const navigate = useNavigate();

  return (
    <section className="fixzy-cta-wrapper">
      <div className="fixzy-cta-banner">
        <h2>Ready to Get Your Home Fixed?</h2>
        <p>
          Book a service today and let our verified professionals take care of your home repair and maintenance needs.
        </p>
        <button
          type="button"
          className="fixzy-cta-btn"
          onClick={() => navigate("/book-service")}
        >
          <span>Book a Service Now</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
    </section>
  );
}

export default Callaction;
