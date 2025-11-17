import React, { useEffect, useState } from "react";
import axios from "axios";
import { Spinner, Card, ListGroup, Badge, Row, Col } from "react-bootstrap";

export default function Profile({ user }) {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        let url = "";
        if (user.role === "tenant") {
          url = `http://localhost:3000/tenant/profile/${user.id}`;
        } else if (user.role === "landlord") {
          url = `http://localhost:3000/landlord/profile/${user.id}`;
        }

        const res = await axios.get(url, { withCredentials: true });

        if (res.data.Status) {
          setProfileData(res.data);
        } else {
          setError(res.data.Error || "Failed to fetch profile");
        }
      } catch (err) {
        setError(err.response?.data?.Error || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "70vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error)
    return <div className="alert alert-danger text-center mt-3">{error}</div>;

  const isTenant = user.role === "tenant";
  // Fallback if backend does not wrap landlord inside 'Landlord'
  const person = isTenant ? profileData.User : (profileData.Landlord || profileData);

  return (
    <div className="container mt-4" style={{ paddingTop: "80px" }}>
      {/* Profile Card */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          <h4 className="mb-0">{isTenant ? "Tenant Profile" : "Landlord Profile"}</h4>
        </Card.Header>
        <Card.Body>
          <ListGroup variant="flush">
            <ListGroup.Item>
              <strong>Name:</strong> {person?.full_name || "N/A"}
            </ListGroup.Item>
            <ListGroup.Item>
              <strong>Email:</strong> {person?.email || "N/A"}
            </ListGroup.Item>
            <ListGroup.Item>
              <strong>Phone:</strong> {person?.phone || "N/A"}
            </ListGroup.Item>
          </ListGroup>
        </Card.Body>
      </Card>

      {/* Statistics Card */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-secondary text-white">
          <h5 className="mb-0">Statistics</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3} sm={6} xs={12} className="mb-3">
              <Card className="text-center border-0 shadow-sm">
                <Card.Body>
                  <h6>Total Bookings</h6>
                  <Badge bg="info" className="fs-5">{profileData.TotalBookings || 0}</Badge>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} sm={6} xs={12} className="mb-3">
              <Card className="text-center border-0 shadow-sm">
                <Card.Body>
                  <h6>Total Favorites</h6>
                  <Badge bg="success" className="fs-5">{profileData.TotalFavorites || 0}</Badge>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} sm={6} xs={12} className="mb-3">
              <Card className="text-center border-0 shadow-sm">
                <Card.Body>
                  <h6>Total Reviews</h6>
                  <Badge bg="warning" className="fs-5">{profileData.TotalReviews || 0}</Badge>
                </Card.Body>
              </Card>
            </Col>
            {!isTenant && (
              <Col md={3} sm={6} xs={12} className="mb-3">
                <Card className="text-center border-0 shadow-sm">
                  <Card.Body>
                    <h6>Average Rating</h6>
                    <Badge bg="danger" className="fs-5">{profileData.AvgRating?.toFixed(1) || 0}</Badge>
                  </Card.Body>
                </Card>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      {/* Tenant Reviews */}
      {isTenant && profileData.Reviews?.length > 0 && (
        <Card className="mb-4 shadow-sm">
          <Card.Header className="bg-dark text-white">
            <h5 className="mb-0">Your Reviews</h5>
          </Card.Header>
          <Card.Body>
            {profileData.Reviews.map((rev) => (
              <Card key={rev.review_id} className="mb-3 shadow-sm">
                <Card.Body>
                  <h6>{rev.property_title}</h6>
                  <p className="mb-1">Rating: <Badge bg="warning">{rev.rating} ⭐</Badge></p>
                  <p>{rev.comment}</p>
                </Card.Body>
              </Card>
            ))}
          </Card.Body>
        </Card>
      )}

      {/* Landlord Properties Stats */}
      {!isTenant && (
        <Card className="mb-4 shadow-sm">
          <Card.Header className="bg-dark text-white">
            <h5 className="mb-0">Properties Stats</h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={3} sm={6} xs={12} className="mb-2">
                <strong>Total Bookings:</strong> {profileData.TotalBookings || 0}
              </Col>
              <Col md={3} sm={6} xs={12} className="mb-2">
                <strong>Total Favorites:</strong> {profileData.TotalFavorites || 0}
              </Col>
              <Col md={3} sm={6} xs={12} className="mb-2">
                <strong>Total Reviews:</strong> {profileData.TotalReviews || 0}
              </Col>
              <Col md={3} sm={6} xs={12} className="mb-2">
                <strong>Average Rating:</strong> {profileData.AvgRating?.toFixed(1) || 0}
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}
