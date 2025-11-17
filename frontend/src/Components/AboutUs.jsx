import React from "react";
import { motion } from "framer-motion";

export default function AboutUs() {
  // Floating animation for Hero-style images
  const floatingVariants1 = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 120, damping: 20 } },
    floating: {
      y: [0, -15, 0, 15, 0],
      x: [0, 10, 0, -10, 0],
      rotateY: [0, 5, -5, 0],
      rotateX: [0, 5, -5, 0],
      transition: {
        y: { repeat: Infinity, repeatType: "mirror", duration: 6, ease: "easeInOut" },
        x: { repeat: Infinity, repeatType: "mirror", duration: 7, ease: "easeInOut" },
        rotateY: { repeat: Infinity, repeatType: "mirror", duration: 8, ease: "easeInOut" },
        rotateX: { repeat: Infinity, repeatType: "mirror", duration: 8, ease: "easeInOut" },
      },
    },
  };

  const floatingVariants2 = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 120, damping: 20 } },
    floating: {
      y: [0, 15, 0, -15, 0],
      x: [0, -10, 0, 10, 0],
      rotateY: [0, -5, 5, 0],
      rotateX: [0, -5, 5, 0],
      transition: {
        y: { repeat: Infinity, repeatType: "mirror", duration: 6, ease: "easeInOut" },
        x: { repeat: Infinity, repeatType: "mirror", duration: 7, ease: "easeInOut" },
        rotateY: { repeat: Infinity, repeatType: "mirror", duration: 8, ease: "easeInOut" },
        rotateX: { repeat: Infinity, repeatType: "mirror", duration: 8, ease: "easeInOut" },
      },
    },
  };

  // Slow fade-in for section
  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 1.5, ease: "easeOut" } },
  };

  return (
    <motion.section
      id="about"
      className="py-5"
      style={{
        background: "#ffffff",
        color: "#141414",
        paddingTop: "100px",
        paddingBottom: "100px",
      }}
      variants={sectionVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="container d-flex flex-column flex-md-row align-items-center gap-5">
        {/* LEFT IMAGES */}
        <div className="col-md-6 d-flex justify-content-center gap-4">
          <motion.div
            className="rounded-4 shadow-lg overflow-hidden"
            style={{ width: "240px", height: "340px" }}
            variants={floatingVariants1}
            initial="hidden"
            animate={["visible", "floating"]}
          >
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c"
              alt="Property"
              className="w-100 h-100 object-fit-cover"
            />
          </motion.div>

          <motion.div
            className="rounded-4 shadow-lg overflow-hidden mt-5"
            style={{ width: "240px", height: "340px" }}
            variants={floatingVariants2}
            initial="hidden"
            animate={["visible", "floating"]}
          >
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"
              alt="Interior"
              className="w-100 h-100 object-fit-cover"
            />
          </motion.div>
        </div>

        {/* RIGHT TEXT CONTENT */}
        <div className="col-md-6">
          <h3 className="fw-bold" style={{ color: "#14143c" }}>About Us</h3>

          <h2 className="fw-bold mt-2" style={{ fontSize: "2.5rem" }}>
            We Help People Find Their <br />
            <span style={{ color: "#2a88edeb" }}>Perfect Home</span>
          </h2>

          <p className="opacity-75 mt-3" style={{ color: "#141428" }}>
            At HomeAnnex, we focus on providing the best real estate experience.
            Whether you're looking for your first home, a family property, or an
            investment opportunity, our platform brings you carefully listed and
            verified options.
          </p>

          <p className="opacity-75" style={{ color: "#141428" }}>
            With our dedicated team and easy-to-use tools, you can explore,
            compare, and choose properties effortlessly. Your dream home is just a
            few clicks away.
          </p>

          <button
            className="btn px-4 py-2 mt-3 fw-semibold"
            style={{ background: "#2a88edeb", color: "#ffffff", borderRadius: "8px" }}
          >
            Learn More
          </button>
        </div>
      </div>
    </motion.section>
  );
}
