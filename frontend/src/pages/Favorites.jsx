import React, { useEffect, useState } from "react";
import axios from "axios";
import { Spinner, Alert, Card, Row, Col } from "react-bootstrap";
import TenantSidebar from "./TenantDashboard/Sidebar";
import { FaHeart } from "react-icons/fa";

export default function Favorites({ user }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchFavorites = async () => {
      setLoading(true);
      try {
        const tenantId = user.id;
        const res = await axios.get(
          `http://localhost:3000/tenant/favorites/${tenantId}`,
          { headers: { Authorization: `Bearer ${user.token}` } }
        );
        if (res.data.Status) setFavorites(res.data.Result || []);
        else setError(res.data.Error || "Failed to fetch favorites");
      } catch (err) {
        setError(err.response?.data?.Error || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [user]);

  const toggleFavorite = async (propertyId) => {
    if (!user) return;
    try {
      await axios.delete(
        `http://localhost:3000/tenant/favorite/${user.id}/${propertyId}`,
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setFavorites((prev) => prev.filter((f) => f.property_id !== propertyId));
    } catch (err) {
      console.error("Error removing favorite:", err);
    }
  };

  if (!user || loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "70vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="d-flex pt-xxl-5">
      <TenantSidebar user={user} />

      <div className="flex-grow-1 min-vh-100 p-4 bg-light pt-lg-5">
        <h3 className="mb-4">My Favorites</h3>
        {error && <Alert variant="danger">{error}</Alert>}

        {favorites.length === 0 ? (
          <div className="text-center mt-5">
            <img src="/no-favorites.png" alt="No favorites" style={{ width: 150 }} />
            <p className="mt-3 fs-5">You haven't added any favorite properties yet.</p>
          </div>
        ) : (
          <Row xs={1} sm={2} md={3} lg={4} className="g-4">
            {favorites.map((fav) => (
              <Col key={fav.property_id}>
                <Card className="shadow-sm h-100">
                  {fav.images && fav.images[0] ? (
                    <Card.Img
                      variant="top"
                      src={`http://localhost:3000/images/${fav.images[0]}`}
                      style={{ height: 180, objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ height: 180, background: "#f0f0f0" }} />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="fs-5">{fav.title}</Card.Title>
                    <Card.Text className="text-muted mb-2">{fav.city}</Card.Text>
                    <Card.Text className="fw-bold mb-3">${fav.price_per_month} / month</Card.Text>
                    <div className="mt-auto text-end">
                      <FaHeart
                        style={{
                          color: "red",
                          cursor: "pointer",
                          fontSize: "1.5rem",
                          transition: "transform 0.2s",
                        }}
                        onClick={() => toggleFavorite(fav.property_id)}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.3)")}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                      />
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}
