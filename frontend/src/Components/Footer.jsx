import React from "react";
import { FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="pt-5 pb-3 position-relative" style={{ backgroundColor: "#f0f0f0", color: "#141414" }}>
      <div className="container position-relative">
        <div className="row text-center text-md-start mb-4">
          <div className="col-md-4 mb-4">
            <h3 className="fw-bold" style={{ color: "#2a88edeb" }}>HomeHub</h3>
            <p className="mt-2" style={{ color: "#141428" }}>
              Your trusted partner in finding the perfect home.
              We bring you verified listings, modern tools, and a smooth browsing experience.
            </p>
          </div>

          <div className="col-md-4 mb-4">
            <h5 className="fw-bold mb-3" style={{ color: "#2a88edeb" }}>Quick Links</h5>
            <ul className="list-unstyled" style={{ lineHeight: "2rem" }}>
              <li><a href="#home" style={{ color: "#141414", textDecoration: "none" }}>Home</a></li>
              <li><a href="#about" style={{ color: "#141414", textDecoration: "none" }}>About Us</a></li>
              <li><a href="#gallery" style={{ color: "#141414", textDecoration: "none" }}>Property Gallery</a></li>
              <li><a href="#contact" style={{ color: "#141414", textDecoration: "none" }}>Contact</a></li>
            </ul>
          </div>

          <div className="col-md-4 mb-4">
            <h5 className="fw-bold mb-3" style={{ color: "#2a88edeb" }}>Follow Us</h5>
            <div className="d-flex justify-content-center justify-content-md-start gap-3">
              {[FaFacebookF, FaInstagram, FaTwitter, FaLinkedinIn].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="d-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: "40px",
                    height: "40px",
                    backgroundColor: "#14143c",
                    color: "#2a88edeb",
                  }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        <hr className="border-secondary" />

        <p className="text-center mt-3 mb-0" style={{ color: "#141428" }}>
          © {new Date().getFullYear()} <span style={{ color: "#2a88edeb" }}>HomeHub</span>. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
