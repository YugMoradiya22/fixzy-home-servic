import React from "react";
import "../componentcss/Customerhome.css";

const REVIEWS = [
  {
    initials: "SG",
    name: "Shubman Gill",
    service: "Plumbing Service",
    tone: "tone-blue",
    quote:
      "The plumber arrived on time and fixed our leaking sink quickly. Very professional and clean work. Would definitely recommend!",
  },
  {
    initials: "JS",
    name: "Jay Sharma",
    service: "Electrical Repair",
    tone: "tone-indigo",
    quote:
      "Amazing service! The electrician was knowledgeable and fixed our wiring issues efficiently. Great communication throughout.",
  },
  {
    initials: "RJ",
    name: "Rakesh Jain",
    service: "Home Cleaning",
    tone: "tone-teal",
    quote:
      "The home cleaning service was exceptional. My house has never looked better. The team was friendly and thorough. 10/10 service!",
  },
];

function Testimonials() {
  return (
    <section className="fixzy-testimonials-section" id="testimonials">
      <div className="fixzy-testimonials-inner">
        <div className="fixzy-section-header">
          <span className="fixzy-eyebrow">Customer Stories</span>
          <h2 className="fixzy-section-title">What Our Customers Say</h2>
          <p className="fixzy-section-subtitle">
            Hear from homeowners across Surat about their experiences with Fixzy professionals.
          </p>
        </div>

        <div className="fixzy-testimonials-grid">
          {REVIEWS.map((item) => (
            <article className="fixzy-testimonial-card" key={item.name}>
              <div className="fixzy-review-top">
                <div className="fixzy-stars" aria-label="5 out of 5 stars">
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                </div>
                <span className="fixzy-verified-tag">
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  Verified
                </span>
              </div>

              <p className="fixzy-review-text">“{item.quote}”</p>

              <div className="fixzy-reviewer">
                <div className={`fixzy-avatar ${item.tone}`}>{item.initials}</div>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.service}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
