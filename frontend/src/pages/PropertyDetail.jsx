// PropertyDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaMapMarkerAlt,
  FaBed,
  FaBath,
  FaCar,
  FaPlus,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaHeart,
  FaBookmark,
  FaArrowLeft,
  FaStar,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import { motion } from "framer-motion";
import bg3 from "../assets/bg3.jpg";

// Star rating display
const StarRating = ({ rating }) => (
  <span className="text-warning">
    {[1, 2, 3, 4, 5].map((s) => (
      <FaStar key={s} className={s <= rating ? "text-warning" : "text-secondary"} />
    ))}
  </span>
);

export default function PropertyDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLightbox, setShowLightbox] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Reviews
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [modalRating, setModalRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [sortType, setSortType] = useState("newest");

  // Favorite
  const [favorited, setFavorited] = useState(false);

  // Booking Modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  // -----------------------------
  // Helpers
  // -----------------------------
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

  const getImageUrl = (imgName) => {
    if (!imgName) return bg3;
    return `http://localhost:3000/images/${imgName.trim()}`;
  };

  // -----------------------------
  // Fetch property
  // -----------------------------
  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        setAuthHeader();
        const res = await axios.get(`http://localhost:3000/home/property/${id}`);
        if (res.data.Status) setProperty(res.data.Result);
        else setError(res.data.Error || "Property not found.");

        // fetch favorite
        const stored = getStoredUser();
        if (stored?.token && stored?.id) {
          try {
            const favRes = await axios.get(`http://localhost:3000/tenant/favorites/${stored.id}`);
            if (favRes.data?.Result) {
              const favIds = favRes.data.Result.map((f) => f.property_id);
              setFavorited(favIds.includes(Number(id)));
            }
          } catch {}
        }

        // fetch reviews
        if (stored?.token) fetchReviews();
      } catch (err) {
        console.error(err);
        setError("Failed to fetch property.");
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  // -----------------------------
  // Reviews
  // -----------------------------
  const fetchReviews = async () => {
    if (!id) return;
    setReviewLoading(true);
    setAuthHeader();
    try {
      const res = await axios.get(`http://localhost:3000/tenant/reviews/${id}`);
      setReviews(res.data.Reviews || []);
    } catch {
      setReviews([]);
    }
    setReviewLoading(false);
  };

  const openReviewModal = () => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);
    setReviewModalOpen(true);
    setEditingReviewId(null);
    setNewComment("");
    setModalRating(0);
    setHoverRating(0);
  };

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setEditingReviewId(null);
    setNewComment("");
    setModalRating(0);
    setHoverRating(0);
  };

  const submitReview = async () => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);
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
          property_id: property.property_id,
          rating: modalRating,
          comment: newComment,
        });
      }
      await fetchReviews();
      closeReviewModal();
    } catch (err) {
      console.log("Review failed:", err);
    }
  };

  const deleteReview = async (reviewId) => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);
    setAuthHeader();
    try {
      await axios.delete(`http://localhost:3000/tenant/review/${reviewId}`);
      await fetchReviews();
    } catch (err) {
      console.log("Delete review failed", err);
    }
  };

  const startEditReview = (r) => {
    setEditingReviewId(r.review_id);
    setNewComment(r.comment);
    setModalRating(r.rating);
    setReviewModalOpen(true);
  };

  // -----------------------------
  // Favorite
  // -----------------------------
  const toggleFavorite = async () => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);

    setAuthHeader();
    try {
      if (!favorited) {
        await axios.post("http://localhost:3000/tenant/favorite", {
          tenant_id: stored.id,
          property_id: property.property_id,
        });
      } else {
        await axios.delete(
          `http://localhost:3000/tenant/favorite/${stored.id}/${property.property_id}`
        );
      }
      setFavorited(!favorited);
    } catch (err) {
      console.log("Favorite error:", err);
    }
  };

  // -----------------------------
  // Booking
  // -----------------------------
  const openBookingModal = () => {
    const stored = getStoredUser();
    if (!stored?.token) return setShowAuthModal(true);
    setStartDate("");
    setEndDate("");
    setBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setBookingModalOpen(false);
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
          property_id: property.property_id,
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

  // -----------------------------
  // Lightbox
  // -----------------------------
  const openLightbox = (index) => {
    setCurrentImage(index);
    setShowLightbox(true);
  };
  const nextImage = () =>
    setCurrentImage((prev) => (prev + 1) % (property?.images?.length || 1));
  const prevImage = () =>
    setCurrentImage(
      (prev) => (prev - 1 + (property?.images?.length || 1)) % (property?.images?.length || 1)
    );

  if (loading) return <p className="text-center py-5">Loading property...</p>;
  if (error) return <p className="text-center py-5 text-danger">{error}</p>;
  if (!property) return null;

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortType === "newest") return new Date(b.created_at) - new Date(a.created_at);
    if (sortType === "highest") return b.rating - a.rating;
    return 0;
  });

  return (
    <div className="position-relative pt-xl-5">
      <style>{`
        .review-item { opacity:0; transform:translateY(12px); animation:fadeInUp 0.45s ease forwards; }
        @keyframes fadeInUp { to { opacity:1; transform:translateY(0); } }
        .star-hover { transition: transform 0.15s; } .star-hover:hover { transform: scale(1.12); }
      `}</style>

      {/* Hero Section */}
      <div
        className="position-relative w-100"
        style={{
          height: "400px",
          backgroundImage: `url(${getImageUrl(property.images?.[0])})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.6)",
        }}
      >
        <button
          className="btn position-absolute top-0 start-0 m-3 text-white fs-4 pt-lg-5"
          style={{ background: "transparent", border: "none" }}
          onClick={() => navigate(-1)}
        >
          <FaArrowLeft />
        </button>
        <div className="position-absolute top-50 start-0 translate-middle-y text-white ps-4 ps-md-5">
          <h1 className="display-4 fw-bold">{property.title}</h1>
          <p className="fs-5 mt-2">
            <FaMapMarkerAlt /> {property.city}
          </p>
          <p className="fs-4 fw-semibold text-info">${property.price_per_month}</p>
        </div>
      </div>

      {/* Property Content */}
      <div className="container mt-n5 mb-5">
        <motion.div
          className="card shadow-lg rounded-4 p-4 p-md-5"
          style={{ backdropFilter: "blur(10px)", background: "rgba(255,255,255,0.7)" }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          <div className="row g-4">
            {/* Images */}
            <div className="col-md-6">
              <div className="row g-3">
                {property.images?.slice(0, 4).map((img, idx) => {
                  const isLast = idx === 3 && property.images.length > 4;
                  return (
                    <div className="col-6 position-relative" key={idx}>
                      <motion.img
                        src={getImageUrl(img)}
                        alt={`Property ${idx}`}
                        className="img-fluid rounded-3 shadow-sm"
                        style={{ height: "180px", objectFit: "cover", width: "100%", cursor: "pointer" }}
                        whileHover={{ scale: 1.05 }}
                        onClick={() => openLightbox(idx)}
                      />
                      {isLast && (
                        <div
                          className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center rounded-3"
                          style={{ background: "rgba(0,0,0,0.5)", cursor: "pointer" }}
                          onClick={() => openLightbox(idx)}
                        >
                          <FaPlus className="text-white fs-2" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Property Info */}
            <div className="col-md-6 d-flex flex-column justify-content-between">
              <div>
                <h2 className="fw-bold text-dark mb-3">Property Details</h2>
                <p><strong>Description:</strong> {property.description}</p>
                <p><strong>Address:</strong> {property.address}</p>
                <p><strong>Type:</strong> {property.property_type}</p>
                <p><strong>Latitude:</strong> {property.latitude}</p>
                <p><strong>Longitude:</strong> {property.longitude}</p>
              </div>

              <div className="mt-3 d-flex flex-wrap justify-content-between align-items-center">
                <div className="d-flex gap-3 text-muted mb-3 mb-md-0">
                  <span><FaBed /> {property.beds || 3}</span>
                  <span><FaBath /> {property.baths || 2}</span>
                  <span><FaCar /> {property.garage || 1}</span>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                  <button className="btn text-white d-flex align-items-center gap-1" style={{ backgroundColor: "#2a88edeb" }} onClick={openBookingModal}>
                    <FaBookmark /> Book Now
                  </button>
                  <button className="btn text-white d-flex align-items-center gap-1" style={{ backgroundColor: "#f25f5c" }} onClick={toggleFavorite}>
                    <FaHeart /> {favorited ? "Favorited" : "Favorite"}
                  </button>
                  <button className="btn btn-outline-dark" onClick={openReviewModal}>Review</button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Reviews Section */}
        <div className="card shadow-sm p-4 mt-4 rounded-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3>Reviews</h3>
            <div className="d-flex gap-2 align-items-center">
              <select className="form-select" style={{ width: "180px" }} value={sortType} onChange={(e) => setSortType(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rated</option>
              </select>
              <button className="btn btn-primary" onClick={openReviewModal}>Write a Review</button>
            </div>
          </div>

          {reviewLoading && <p>Loading reviews...</p>}
          {!reviewLoading && sortedReviews.length === 0 && <p className="text-muted">No reviews yet. Be the first to write one!</p>}

          {sortedReviews.map((r) => (
            <div key={r.review_id} className="review-item border-bottom pb-3 mb-3 d-flex justify-content-between">
              <div>
                <h6>{r.tenant_name}</h6>
                <StarRating rating={r.rating} />
                <p className="mt-1">{r.comment}</p>
                <small className="text-muted">{new Date(r.created_at).toLocaleDateString()}</small>
              </div>
              {String(r.tenant_id) === String(getStoredUser().id) && (
                <div className="d-flex flex-column gap-2">
                  <button className="btn btn-sm btn-outline-primary" onClick={() => startEditReview(r)}><FaEdit /> Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(r.review_id)}><FaTrash /> Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {showLightbox && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: "rgba(0,0,0,0.85)", zIndex: 1050 }} onClick={() => setShowLightbox(false)}>
          <div className="position-relative" onClick={(e) => e.stopPropagation()}>
            <img src={getImageUrl(property.images[currentImage])} alt={`Property ${currentImage}`} className="img-fluid rounded-3 shadow-lg" style={{ maxHeight: "80vh", maxWidth: "90vw" }} />
            <button className="btn position-absolute top-0 end-0 m-3 text-white fs-4" onClick={() => setShowLightbox(false)} style={{ background: "transparent", border: "none" }}><FaTimes /></button>
            <button className="btn position-absolute top-50 start-0 translate-middle-y fs-3 text-white" style={{ background: "transparent", border: "none" }} onClick={prevImage}><FaChevronLeft /></button>
            <button className="btn position-absolute top-50 end-0 translate-middle-y fs-3 text-white" style={{ background: "transparent", border: "none" }} onClick={nextImage}><FaChevronRight /></button>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: "rgba(0,0,0,0.5)", zIndex: 10000 }}>
          <div className="card p-4 shadow-lg" style={{ width: "350px", borderRadius: "15px" }}>
            <h4 className="mb-3">Please Sign In</h4>
            <p>You need to be logged in to perform this action.</p>
            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={() => setShowAuthModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => navigate("/signin")}>Sign In</button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: "rgba(0,0,0,0.5)", zIndex: 10000 }}>
          <div className="card p-4 shadow-lg" style={{ width: "400px", borderRadius: "15px" }}>
            <h4 className="mb-3">{editingReviewId ? "Edit Review" : "Write Review"}</h4>
            <div className="mb-3">
              <label className="form-label">Rating</label>
              <div>
                {[1, 2, 3, 4, 5].map((s) => (
                  <FaStar
                    key={s}
                    className={`me-1 star-hover ${s <= (hoverRating || modalRating) ? "text-warning" : "text-secondary"}`}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setModalRating(s)}
                  />
                ))}
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">Comment</label>
              <textarea className="form-control" rows="3" value={newComment} onChange={(e) => setNewComment(e.target.value)}></textarea>
            </div>
            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={closeReviewModal}>Cancel</button>
              <button className="btn btn-primary" onClick={submitReview}>{editingReviewId ? "Update" : "Submit"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ background: "rgba(0,0,0,0.5)", zIndex: 10000 }}>
          <div className="card p-4 shadow-lg" style={{ width: "400px", borderRadius: "15px" }}>
            <h4 className="fw-bold mb-3">Book: {property.title}</h4>
            <div className="mb-3">
              <label className="form-label fw-semibold">Start Date</label>
              <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">End Date</label>
              <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={closeBookingModal}>Cancel</button>
              <button className="btn btn-primary" onClick={submitBooking}>{bookingLoading ? "Booking..." : "Book Now"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
