import React from "react";
import "../componentcss/footer.css";

function Footer() {
  return (
    <footer className="fixzy-footer" id="footerqw">
      <div className="fixzy-footer-grid">
        <div>
          <div className="fixzy-footer-brand">
            <span className="fixzy-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy</span>
          </div>
          <p className="fixzy-footer-desc">
            Your trusted partner for professional home repair services. Quality workmanship, verified experts, and upfront pricing.
          </p>
        </div>

        <div>
          <h6 className="fixzy-footer-heading">Quick Links</h6>
          <ul className="fixzy-footer-links">
            <li><a href="#homepages">Home</a></li>
            <li><a href="#cardsection">Services</a></li>
            <li><a href="#How-We-Work">How It Works</a></li>
            <li><a href="#testimonials">Reviews</a></li>
          </ul>
        </div>

        <div>
          <h6 className="fixzy-footer-heading">Our Services</h6>
          <ul className="fixzy-footer-links">
            <li><a href="#cardsection">Plumbing Services</a></li>
            <li><a href="#cardsection">Electrical Repair</a></li>
            <li><a href="#cardsection">AC Maintenance</a></li>
            <li><a href="#cardsection">Home Cleaning</a></li>
            <li><a href="#cardsection">Home Automation</a></li>
          </ul>
        </div>

        <div>
          <h6 className="fixzy-footer-heading">Contact</h6>
          <ul className="fixzy-footer-contact">
            <li>
              <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
              <span>Surat, Gujarat, India</span>
            </li>
            <li>
              <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              <span>support@Fixzy.com</span>
            </li>
            <li>
              <i className="fa-solid fa-phone" aria-hidden="true"></i>
              <span>+91 9876543210</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="fixzy-footer-bottom">
        © {new Date().getFullYear()} Fixzy. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
