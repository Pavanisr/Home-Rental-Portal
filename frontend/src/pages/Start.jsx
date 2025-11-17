import React, { useState, useEffect } from "react";
import Navbar from "../Components/Navbar";
import Hero from "../Components/Hero";
import AboutUs from "../Components/AboutUs";
import PropertyGallery from "../Components/PropertyGallery";
import ContactUs from "../Components/ContactUs";
import Footer from "../Components/Footer";

export default function Start() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Try to get the stored 'user' object first
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const parsed = JSON.parse(raw);
        setUser(parsed);
        return;
      }
    } catch {}

    // Fallback to older separate keys
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("userId") || localStorage.getItem("tenant_id");
    const email = localStorage.getItem("email");

    if (token && role && userId) {
      setUser({ token, role, id: userId, email });
    }
  }, []);

  return (
    <div className="bg-[#FFF9F6] min-h-screen flex flex-col">
      <Navbar user={user} setUser={setUser} />
      <Hero />
      <AboutUs />
      <PropertyGallery user={user} />
      <ContactUs />
      <Footer />
    </div>
  );
}
