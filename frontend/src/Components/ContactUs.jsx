import React from "react";
import bg2 from "../assets/bg2.jpeg";
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from "react-icons/fa";

export default function ContactUs() {
  return (
    <section
      id="contact"
      className="py-5 position-relative"
      style={{
        backgroundImage: `url(${bg2})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: "#141414",
        minHeight: "100vh",
      }}
    >
      <div
        className="container position-relative"
        style={{ zIndex: 2, position: "relative" }}
      >
        <h2 className="text-center fw-bold mb-3" style={{ color: "#2a88edeb" }}>
          Get in Touch
        </h2>

        <p
          className="text-center mx-auto mb-5"
          style={{ maxWidth: "600px", color: "#ffffffcc" }}
        >
          Have questions or need help? Our team is always ready to assist you.
        </p>

        <div
          className="mx-auto p-4 p-md-5 rounded-4 shadow-lg"
          style={{
            maxWidth: "800px",
            background: "rgba(255, 255, 255, 0.1)", // glass effect
            backdropFilter: "blur(15px)",
            border: "1px solid rgba(255,255,255,0.3)",
          }}
        >
          <form className="row g-4">
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#ffffff" }}>
                Your Name
              </label>
              <input
                type="text"
                className="form-control rounded-3 bg-transparent text-white border-white"
                placeholder="Enter your name"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: "#ffffff" }}>
                Email Address
              </label>
              <input
                type="email"
                className="form-control rounded-3 bg-transparent text-white border-white"
                placeholder="Enter your email"
              />
            </div>
            <div className="col-12">
              <label className="form-label" style={{ color: "#ffffff" }}>
                Message
              </label>
              <textarea
                className="form-control rounded-3 bg-transparent text-white border-white"
                rows="5"
                placeholder="Write your message here..."
              ></textarea>
            </div>
            <div className="col-12 text-center">
              <button
                type="submit"
                className="btn px-5 py-2 rounded-pill"
                style={{ backgroundColor: "#2a88edeb", color: "#ffffff" }}
              >
                Send Message
              </button>
            </div>
          </form>

          <div className="text-center mt-5" style={{ color: "#ffffffcc" }}>
            <p>
              <FaMapMarkerAlt className="me-2" />
              Colombo, Sri Lanka
            </p>
            <p>
              <FaPhoneAlt className="me-2" />
              +94 76 123 4567
            </p>
            <p>
              <FaEnvelope className="me-2" />
              support@realestate.com
            </p>
          </div>
        </div>
      </div>

      {/* Optional overlay for darker background */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 1,
        }}
      ></div>
    </section>
  );
}
