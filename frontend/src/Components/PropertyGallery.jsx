import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaHeart,
  FaBookmark,
  FaMapMarkerAlt,
  FaBed,
  FaBath,
  FaCar,
  FaStar,
  FaPlus,
} from "react-icons/fa";
import bg3 from "../assets/bg2.jpeg";

export default function PropertyGallery({ user }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(8);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Review modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [currentProperty, setCurrentProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [modalRating, setModalRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [sortType, setSortType] = useState("newest");

  // Booking modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingProperty, setBookingProperty] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const navigate = useNavigate();

  const getStoredUser = () => {
    if (user) return user;
    try {
      const raw = localStorage.getItem("user");
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      id: localStorage.getItem("id"),
      role: localStorage.getItem("role"),
      email: localStorage.getItem("email"),
      token: localStorage.getItem("token"),
    };
  };

  const setAuthHeader = () => {
    const stored = getStoredUser();
    if (stored?.token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${stored.token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  };

  // ----------------------------- FETCH PROPERTIES -----------------------------
  useEffect(() => {
    setAuthHeader();
    const stored = getStoredUser();

    const fetchProps = async () => {
      setLoading(true);
      setError("");
      try {
        let res;
        if (!stored?.token) {
          res = await axios.get("http://localhost:3000/home/");
        } else {
          res = await axios.get("http://localhost:3000/tenant/properties");
        }

        let list = [];
        if (res.data?.Result && Array.isArray(res.data.Result)) {
          list = res.data.Result;
        } else if (Array.isArray(res.data)) {
          list = res.data;
        }

        if (!list || list.length === 0) {
          setError("No properties found.");
          return;
        }

        const propsWithFav = list.map((p) => {
          let images = [];
          if (p.images) {
            if (typeof p.images === "string") {
              images = p.images.replace("{", "").replace("}", "").split(",");
            } else if (Array.isArray(p.images)) {
              images = p.images;
            }
          }
          return { ...p, favorited: false, images };
        });

        setProperties(propsWithFav);

        if (stored?.token && stored?.id) {
          const favRes = await axios.get(
            `http://localhost:3000/tenant/favorites/${stored.id}`
          );
          if (favRes.data?.Result) {
            const favIds = favRes.data.Result.map((f) => f.property_id);
            setProperties((prev) =>
              prev.map((p) => ({ ...p, favorited: favIds.includes(p.property_id) }))
            );
          }
        }
      } catch (err) {
        console.log(err);
        setError("Failed to load properties.");
      } finally {
        setLoading(false);
      }
    };

    fetchProps();
  }, [user]);

  // ----------------------------- FAVORITE -----------------------------
  const toggleFavorite = async (property_id, isFav) => {
    const stored = getStoredUser();
    if (!stored?.token || !stored?.id) return setShowAuthModal(true);

    setAuthHeader();
    try {
      if (!isFav) {
        await axios.post("http://localhost:3000/tenant/favorite", {
          tenant_id: stored.id,
          property_id,
        });
      } else {
        await axios.delete(
          `http://localhost:3000/tenant/favorite/${stored.id}/${property_id}`
        );
      }

      setProperties((prev) =>
        prev.map((p) =>
          p.property_id === property_id ? { ...p, favorited: !isFav } : p
        )
      );
    } catch (err) {
      console.log("Fav error:", err);
    }
  };

  // ----------------------------- BOOKING -----------------------------
  const openBookingModal = (property) => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);
    setBookingProperty(property);
    setStartDate("");
    setEndDate("");
    setBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setBookingModalOpen(false);
    setBookingProperty(null);
    setStartDate("");
    setEndDate("");
  };

  const submitBooking = async () => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);

    if (!startDate || !endDate) return alert("Please select start and end dates.");

    setBookingLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:3000/tenant/book_property",
        {
          tenant_id: stored.id,
          property_id: bookingProperty.property_id,
          start_date: startDate,
          end_date: endDate,
        },
        { headers: { Authorization: `Bearer ${stored.token}` } }
      );
      alert(res.data.Message || "Booking requested");
      closeBookingModal();
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.Error || "Booking failed");
    } finally {
      setBookingLoading(false);
    }
  };

  // ----------------------------- REVIEW MODAL -----------------------------
  const openReviewModal = (property) => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);

    setCurrentProperty(property);
    setReviewModalOpen(true);
    setNewComment("");
    setModalRating(0);
    setEditingReviewId(null);
    fetchReviews(property.property_id);
  };

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setEditingReviewId(null);
    setNewComment("");
    setModalRating(0);
  };

  const fetchReviews = async (property_id) => {
    setReviewLoading(true);
    setAuthHeader();
    try {
      const res = await axios.get(
        `http://localhost:3000/tenant/reviews/${property_id}`
      );
      setReviews(res.data.Reviews || []);
    } catch {
      setReviews([]);
    }
    setReviewLoading(false);
  };

  const submitReview = async () => {
    const stored = getStoredUser();
    if (!stored?.token) return;

    setAuthHeader();
    try {
      if (editingReviewId) {
        await axios.put(`http://localhost:3000/tenant/review/${editingReviewId}`, {
          rating: modalRating,
          comment: newComment,
        });
      } else {
        await axios.post("http://localhost:3000/tenant/review", {
          tenant_id: stored.id,
          property_id: currentProperty.property_id,
          rating: modalRating,
          comment: newComment,
        });
      }
      fetchReviews(currentProperty.property_id);
      closeReviewModal();
    } catch (err) {
      console.log("Review error:", err);
    }
  };

  const deleteReview = async (reviewId) => {
    const stored = getStoredUser();
    if (!stored?.token) return;
    setAuthHeader();
    try {
      await axios.delete(`http://localhost:3000/tenant/review/${reviewId}`);
      fetchReviews(currentProperty.property_id);
    } catch {}
  };

  const startEditReview = (r) => {
    setEditingReviewId(r.review_id);
    setNewComment(r.comment);
    setModalRating(r.rating);
    setReviewModalOpen(true);
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortType === "newest") return new Date(b.created_at) - new Date(a.created_at);
    if (sortType === "highest") return b.rating - a.rating;
    return 0;
  });

  const leftFade = { hidden: { opacity: 0, x: -60 }, visible: { opacity: 1, x: 0, transition: { duration: 1.2 } } };
  const rightFade = { hidden: { opacity: 0, x: 60 }, visible: { opacity: 1, x: 0, transition: { duration: 1.2 } } };

  if (loading) return <p className="text-center my-5">Loading...</p>;
  if (error) return <p className="text-center text-danger my-5">{error}</p>;

  return (
    <section
      id="gallery"
      className="py-5 position-relative"
      style={{ paddingTop: "100px", overflow: "hidden" }}
    >
      {/* Background */}
      <div
        className="position-absolute w-100 h-100"
        style={{
          top: 0,
          left: 0,
          backgroundImage: `url(${bg3})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(10px)",
          zIndex: 0,
        }}
      />

      <div className="container position-relative" style={{ zIndex: 2 }}>
        <h2 className="text-center fw-bold mb-4" style={{ color: "#2a88edeb" }}>Property Gallery</h2>

        <div className="row g-4">
          {properties.slice(0, visibleCount).map((p, i) => (
            <motion.div
              key={p.property_id}
              className="col-md-3"
              variants={i % 2 === 0 ? leftFade : rightFade}
              initial="hidden"
              animate="visible"
            >
              <div
                className="card border-0 shadow-lg"
                style={{
                  background: "rgba(255,255,255,0.75)",
                  backdropFilter: "blur(6px)",
                  borderRadius: "18px",
                  overflow: "hidden",
                  cursor: "pointer",
                }}
                onClick={() => navigate(`/property/${p.property_id}`)}
              >
                <div className="position-relative">
                  <img
                    src={p.images && p.images.length > 0 ? `http://localhost:3000/images/${p.images[0]}` : "https://placehold.co/600x400"}
                    className="card-img-top"
                    style={{ height: "180px", objectFit: "cover", borderRadius: "18px" }}
                  />
                  <div className="position-absolute top-0 end-0 m-2 d-flex gap-2">
                    <button
                      className="btn rounded-circle p-2"
                      style={{ background: "rgba(0,0,0,0.25)" }}
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(p.property_id, p.favorited); }}
                    >
                      <FaHeart className={`fs-5 ${p.favorited ? "text-danger" : "text-white"}`} />
                    </button>

                    <button
                      className="btn rounded-circle p-2"
                      style={{ background: "rgba(0,0,0,0.25)" }}
                      onClick={(e) => { e.stopPropagation(); openBookingModal(p); }}
                    >
                      <FaBookmark className="text-info fs-5" />
                    </button>

                    <button
                      className="btn rounded-circle p-2"
                      style={{ background: "rgba(0,0,0,0.25)" }}
                      onClick={(e) => { e.stopPropagation(); openReviewModal(p); }}
                    >
                      <FaStar className="text-warning fs-5" />
                    </button>
                  </div>
                </div>

                <div className="card-body" style={{ color: "#141414" }}>
                  <h5 className="fw-bold">{p.title}</h5>
                  <p className="text-muted mb-2"><FaMapMarkerAlt /> {p.city}</p>

                  <div className="d-flex justify-content-between text-muted my-3">
                    <span><FaBed /> {p.beds || 3}</span>
                    <span><FaBath /> {p.baths || 2}</span>
                    <span><FaCar /> {p.garage || 1}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="fw-bold mb-0" style={{ color: "#2a88edeb" }}>
                      ${p.price || "345,000"}
                    </h5>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {visibleCount < properties.length && (
          <div className="text-center mt-5">
            <button
              className="btn px-5 py-2 fw-semibold"
              style={{ background: "#2a88edeb", color: "#fff", borderRadius: "10px" }}
              onClick={() => setVisibleCount(properties.length)}
            >
              Load More
            </button>
          </div>
        )}
      </div>

      {/* ---------------- AUTH POPUP MODAL ---------------- */}
      {showAuthModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.5)", zIndex: 9999 }}
        >
          <div
            className="card p-4 shadow-lg"
            style={{ width: "350px", borderRadius: "15px" }}
          >
            <h4 className="text-center mb-3">You're not signed in</h4>
            <p className="text-center text-muted mb-4">
              Please login or create an account to continue.
            </p>

            <div className="d-flex flex-column gap-3">
              <button
                className="btn btn-primary w-100"
                onClick={() => { setShowAuthModal(false); navigate("/login"); }}
              >
                Sign In
              </button>

              <button
                className="btn btn-outline-primary w-100"
                onClick={() => { setShowAuthModal(false); navigate("/register"); }}
              >
                Create Account
              </button>

              <button
                className="btn btn-secondary w-100"
                onClick={() => setShowAuthModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- BOOKING MODAL ---------------- */}
      {bookingModalOpen && bookingProperty && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.5)", zIndex: 9998 }}
        >
          <div className="card p-4 shadow-lg" style={{ width: "400px", borderRadius: "15px" }}>
            <h4 className="fw-bold mb-3">Book: {bookingProperty.title}</h4>

            <div className="mb-3">
              <label className="form-label fw-semibold">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">End Date</label>
              <input
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={closeBookingModal}>Cancel</button>
              <button className="btn btn-primary" onClick={submitBooking} disabled={bookingLoading}>
                {bookingLoading ? "Booking..." : "Book Now"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- REVIEW MODAL ---------------- */}
      {reviewModalOpen && currentProperty && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.5)", zIndex: 9998 }}
        >
          <div
            className="card p-4 shadow-lg"
            style={{ width: "450px", borderRadius: "15px" }}
          >
            <h4 className="fw-bold mb-3">
              {editingReviewId ? "Edit Review" : `Review: ${currentProperty.title}`}
            </h4>

            {/* Star Rating */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Rating</label>
              <div>
                {[1,2,3,4,5].map((star) => (
                  <FaStar
                    key={star}
                    size={28}
                    className={(hoverRating || modalRating) >= star ? "text-warning" : "text-secondary"}
                    style={{ cursor: "pointer", transition: "transform 0.2s" }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setModalRating(star)}
                  />
                ))}
              </div>
            </div>

            {/* Comment */}
            <label className="fw-semibold mb-2">Comment</label>
            <textarea
              className="form-control mb-3"
              rows="4"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write your review here..."
            ></textarea>

            {/* Sort Dropdown */}
            <div className="d-flex justify-content-end mb-3">
              <select className="form-select w-auto" value={sortType} onChange={e => setSortType(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rated</option>
              </select>
            </div>

            {/* Review List */}
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              {reviewLoading && <p>Loading reviews...</p>}
              {!reviewLoading && sortedReviews.length === 0 && <p className="text-muted">No reviews yet.</p>}
              {sortedReviews.map(r => (
                <div key={r.review_id} className="review-item border-bottom pb-3 mb-3 d-flex justify-content-between">
                  <div>
                    <h6 className="fw-bold mb-1">{r.tenant_name || "User"}</h6>
                    {[1,2,3,4,5].map(star => (
                      <FaStar key={star} className={star <= r.rating ? "text-warning" : "text-secondary"} />
                    ))}
                    <p className="mt-2 mb-1">{r.comment}</p>
                    <small className="text-muted">{new Date(r.created_at).toLocaleDateString()}</small>
                  </div>
                  {String(r.tenant_id) === String(getStoredUser().id) && (
                    <div className="d-flex flex-column gap-2">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => startEditReview(r)}><FaPlus /> Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(r.review_id)}><FaPlus /> Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={closeReviewModal}>Cancel</button>
              <button className="btn btn-primary" onClick={submitReview}>{editingReviewId ? "Update" : "Submit"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Fade-in animation CSS */}
      <style>{`
        .review-item { opacity: 0; transform: translateY(15px); animation: fadeInUp 0.5s ease forwards; }
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
}
