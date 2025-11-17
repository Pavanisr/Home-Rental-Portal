import React from "react";
import { motion } from "framer-motion";
import bgImage from "../assets/bg2.jpeg"; // background image
import hero8 from "../assets/hero8.jpg";
import hero9 from "../assets/hero9.jpg";
import hero10 from "../assets/hero10.jpg";
import hero11 from "../assets/hero11.jpg";
import "./Hero.css"; // contains .bree-serif-regular class

export default function Hero() {
  // Floating animation variants with opposite directions
  const floatingVariants = (index) => {
    const directions = [
      { y: [0, -20, 0], x: [0, 20, 0], rotate: [0, 5, -5] },
      { y: [0, 20, 0], x: [0, -20, 0], rotate: [0, -5, 5] },
      { y: [0, -15, 0], x: [0, -15, 0], rotate: [0, 3, -3] },
      { y: [0, 15, 0], x: [0, 15, 0], rotate: [0, -3, 3] },
    ];
    const d = directions[index % 4];
    return {
      hidden: { opacity: 0, scale: 0.9 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { type: "spring", stiffness: 120, damping: 20, delay: index * 0.2 },
      },
      floating: {
        y: d.y,
        x: d.x,
        rotate: d.rotate,
        transition: {
          y: { repeat: Infinity, repeatType: "mirror", duration: 6, ease: "easeInOut" },
          x: { repeat: Infinity, repeatType: "mirror", duration: 7, ease: "easeInOut" },
          rotate: { repeat: Infinity, repeatType: "mirror", duration: 8, ease: "easeInOut" },
        },
      },
    };
  };

  const heroImages = [hero9, hero8, hero10, hero11];

  return (
    <section
      id="home"
      className="position-relative d-flex align-items-center"
      style={{
        minHeight: "100vh",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        paddingTop: "120px",
        color: "#1f1f1f",
        overflow: "hidden",
      }}
    >
      {/* Static Glass Overlay */}
      <div
        className="position-absolute w-100 h-100"
        style={{
          top: 0,
          left: 0,
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(12px)",
          zIndex: 0,
        }}
      />

      <div className="container position-relative d-flex align-items-center justify-content-between" style={{ zIndex: 2 }}>
        {/* Text content on left */}
        <div className="text-start" style={{ maxWidth: "45%" }}>
          <h1 className="fw-bold display-3 mb-3 bree-serif-regular" style={{ color: "#14143c" }}>
            More growth, <span style={{ color: "#0a0a0a" }}>less work</span>
          </h1>

          <h2 className="opacity-75 mb-4" style={{ color: "#131111ff" }}>
            Get your time back
          </h2>

          <p className="opacity-75 mb-5" style={{ color: "#000000ff", fontSize: "1.3rem" }}>
            Time is money, and our automation solutions help you save both. Automate
            your most repetitive tasks, reduce operational costs, and increase
            your team's productivity.
          </p>
        </div>

        {/* 2x2 Floating Images Grid without background */}
        <div
          className="d-grid"
          style={{
            gridTemplateColumns: "repeat(2, 1fr)",
            gridTemplateRows: "repeat(2, 1fr)",
            gap: "30px",
            maxWidth: "500px",
          }}
        >
          {heroImages.map((img, index) => (
            <motion.img
              key={index}
              src={img}
              alt={`hero ${index}`}
              className="rounded-4 shadow-lg"
              style={{
                width: "230px",
                height: "230px",
                objectFit: "cover",
                cursor: "pointer",
              }}
              variants={floatingVariants(index)}
              initial="hidden"
              animate={["visible", "floating"]}
              whileHover={{ scale: 1.05 }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
