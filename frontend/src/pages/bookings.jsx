import React, { useEffect, useState } from "react";
import axios from "axios";
import { Spinner, Card, Badge, Button, Row, Col, Alert } from "react-bootstrap";
import TenantSidebar from "./TenantDashboard/Sidebar";
import noBookingsImg from "../assets/hero4.jpg"; 

export default function Bookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // -----------------------------
  // Fetch bookings for tenant
  // -----------------------------
  useEffect(() => {
    if (!user?.token) return;

    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:3000/tenant/booking_status/${user.id}`,
          { headers: { Authorization: `Bearer ${user.token}` } }
        );

        if (res.data.Status) {
          // Normalize images
          const processed = (res.data.Result || []).map((b) => {
            let images = [];
            if (b.images) {
              if (typeof b.images === "string") {
                images = b.images.replace("{", "").replace("}", "").split(",");
              } else if (Array.isArray(b.images)) {
                images = b.images;
              }
            }
            return { ...b, images };
          });
          setBookings(processed);
        } else {
          setError(res.data.Error || "Failed to fetch bookings");
        }
      } catch (err) {
        setError(err.response?.data?.Error || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  // -----------------------------
  // Cancel booking
  // -----------------------------
  const cancelBooking = async (bookingId) => {
    try {
      await axios.put(
        `http://localhost:3000/tenant/cancel_booking/${bookingId}`,
        {},
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      // Update booking status locally
      setBookings((prev) =>
        prev.map((b) =>
          b.booking_id === bookingId ? { ...b, status: "cancelled" } : b
        )
      );
    } catch (err) {
      console.error("Error cancelling booking:", err);
    }
  };

  if (!user || loading)
    return (
      <div className="d-flex justify-content-center align-items-center pt-5" style={{ height: "70vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );

  return (
    <div className="d-flex pt-5 pt-xxl-5">
      <TenantSidebar user={user} />

      <div className="flex-grow-1 min-vh-100 p-4 bg-light pt-xxl-5">
        <h3 className="mb-4">My Bookings</h3>
        {error && <Alert variant="danger">{error}</Alert>}

        {bookings.length === 0 ? (
          <div className="text-center mt-5">
            <img src={noBookingsImg} alt="No Bookings" style={{ maxWidth: "300px" }} />
            <p className="mt-3">You currently have no bookings.</p>
          </div>
        ) : (
          <Row xs={1} md={2} lg={3} className="g-4">
            {bookings.map((b) => (
              <Col key={b.booking_id}>
                <Card className="h-100 shadow-sm">
                  {b.images && b.images.length > 0 ? (
                    <Card.Img
                      variant="top"
                      src={`http://localhost:3000/images/${b.images[0].replace(/"/g, "")}`}
                      style={{ height: "180px", objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ height: "180px", background: "#e9ecef" }} />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{b.title.replace(/"/g, "")}</Card.Title>
                    <Card.Text className="mb-1">{b.city.replace(/"/g, "")}</Card.Text>
                    <Card.Text className="mb-1">
                      <strong>Start:</strong> {new Date(b.start_date).toLocaleDateString()}
                    </Card.Text>
                    <Card.Text className="mb-1">
                      <strong>End:</strong> {new Date(b.end_date).toLocaleDateString()}
                    </Card.Text>
                    <div className="mt-auto d-flex justify-content-between align-items-center">
                      <Badge
                        bg={
                          b.status === "pending"
                            ? "warning"
                            : b.status === "approved"
                            ? "success"
                            : "secondary"
                        }
                        className="text-capitalize"
                      >
                        {b.status}
                      </Badge>
                      {b.status === "pending" && (
                        <Button size="sm" variant="danger" onClick={() => cancelBooking(b.booking_id)}>
                          Cancel
                        </Button>
                      )}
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
