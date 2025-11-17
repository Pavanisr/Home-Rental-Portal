import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Row,
  Col,
  Card,
  Button,
  Modal,
  Badge,
  Spinner,
  Form,
} from "react-bootstrap";
import { FaEdit, FaTrash, FaStar, FaHeart, FaClipboardList } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function PropertiesLandlord() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showReviews, setShowReviews] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    price_per_month: "",
    property_type: "apartment",
    latitude: "",
    longitude: "",
    images: [],
  });
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const landlordId = storedUser?.id;
  const token = storedUser?.token;

  useEffect(() => {
    if (!landlordId || !token) return;

    const fetchProperties = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:3000/landlord/my_properties/${landlordId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.Status) setProperties(res.data.Result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [landlordId, token]);

  const handleDelete = async (propertyId) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;
    try {
      await axios.delete(
        `http://localhost:3000/landlord/delete_property/${propertyId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProperties((prev) => prev.filter((p) => p.property_id !== propertyId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleShowReviews = async (property) => {
    try {
      const res = await axios.get(
        `http://localhost:3000/landlord/reviews/${landlordId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.Status) {
        const propertyReviews = res.data.Result.filter(
          (r) => r.property_id === property.property_id
        );
        setSelectedProperty({ ...property, reviews: propertyReviews });
        setShowReviews(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "images") {
      setFormData((prev) => ({ ...prev, images: files }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddEditProperty = async (e) => {
    e.preventDefault();
    if (!landlordId || !token) return;

    const data = new FormData();
    data.append("landlord_id", landlordId);
    for (let key of [
      "title",
      "description",
      "address",
      "city",
      "price_per_month",
      "property_type",
      "latitude",
      "longitude",
    ]) {
      data.append(key, formData[key]);
    }

    if (formData.images.length > 0) {
      for (let i = 0; i < formData.images.length; i++) {
        data.append("images", formData.images[i]);
      }
    }

    try {
      let url = "http://localhost:3000/landlord/add_property";
      let method = "post";

      if (selectedProperty) {
        url = `http://localhost:3000/landlord/edit_property/${selectedProperty.property_id}`;
        method = "put";
      }

      const res = await axios({
        method,
        url,
        data,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.Status) {
        setShowForm(false);
        setSelectedProperty(null);
        setFormData({
          title: "",
          description: "",
          address: "",
          city: "",
          price_per_month: "",
          property_type: "apartment",
          latitude: "",
          longitude: "",
          images: [],
        });

        const updatedRes = await axios.get(
          `http://localhost:3000/landlord/my_properties/${landlordId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (updatedRes.data.Status) setProperties(updatedRes.data.Result);
      }
    } catch (err) {
      console.error("Add/Edit property error:", err.response?.data || err.message);
    }
  };

  const openEditForm = (property) => {
    setSelectedProperty(property);
    setFormData({
      title: property.title,
      description: property.description,
      address: property.address,
      city: property.city,
      price_per_month: property.price_per_month,
      property_type: property.property_type,
      latitude: property.latitude,
      longitude: property.longitude,
      images: [],
    });
    setShowForm(true);
  };

  const openImageModal = (property, index) => {
    setSelectedProperty(property);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) =>
      prev + 1 >= selectedProperty.images.length ? 0 : prev + 1
    );
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) =>
      prev - 1 < 0 ? selectedProperty.images.length - 1 : prev - 1
    );
  };

  if (loading)
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "70vh" }}
      >
        <Spinner animation="border" variant="primary" />
      </div>
    );

  return (
    <div className="p-4 pt-xxl-5">
      {/* Top bar */}
      <div className="d-flex justify-content-between align-items-center mb-4 pt-xxl-5">
        <div className="d-flex gap-2 align-items-center">
          <Button
            variant="secondary"
            onClick={() => navigate("/landlord_dashboard")}
          >
            &larr; Back
          </Button>
          <h4 className="mb-0">My Properties</h4>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setSelectedProperty(null);
            setShowForm(true);
          }}
        >
          + Add New Property
        </Button>
      </div>

      {/* Property cards */}
      <Row className="g-4">
        {properties.map((property) => (
          <Col md={4} key={property.property_id}>
            <Card className="shadow-sm">
              {property.images?.length > 0 && (
                <div
                  style={{ cursor: "pointer", position: "relative" }}
                  onClick={() => openImageModal(property, 0)}
                >
                  <Card.Img
                    variant="top"
                    src={`http://localhost:3000/images/${property.images[0]}`}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                  {property.images.length > 1 && (
                    <Badge
                      bg="dark"
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        opacity: 0.8,
                      }}
                    >
                      +{property.images.length - 1}
                    </Badge>
                  )}
                </div>
              )}
              <Card.Body>
                <Card.Title>{property.title}</Card.Title>
                <Card.Text>
                  <small>{property.city}</small>
                  <br />
                  <strong>${property.price_per_month}/month</strong>
                </Card.Text>

                <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
                  <Badge bg="info">
                    <FaClipboardList /> {property.booking_count || 0}
                  </Badge>
                  <Badge bg="success">
                    <FaHeart /> {property.favorites_count || 0}
                  </Badge>
                  <Badge bg="warning">
                    <FaStar /> {property.avg_rating?.toFixed(1) || 0}
                  </Badge>
                </div>

                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleShowReviews(property)}
                  >
                    Reviews
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openEditForm(property)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(property.property_id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Reviews Modal */}
      <Modal show={showReviews} onHide={() => setShowReviews(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Reviews for {selectedProperty?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedProperty?.reviews?.length > 0 ? (
            selectedProperty.reviews.map((r) => (
              <Card key={r.review_id} className="mb-2">
                <Card.Body>
                  <strong>{r.tenant_name}</strong> - <FaStar color="#f1c40f" /> {r.rating}
                  <p>{r.comment}</p>
                </Card.Body>
              </Card>
            ))
          ) : (
            <p>No reviews yet.</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviews(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Add/Edit Property Modal */}
      <Modal show={showForm} onHide={() => setShowForm(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedProperty ? "Edit Property" : "Add New Property"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddEditProperty}>
            <Row className="mb-2">
              <Col>
                <Form.Label>Title</Form.Label>
                <Form.Control
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                />
              </Col>
              <Col>
                <Form.Label>City</Form.Label>
                <Form.Control
                  name="city"
                  value={formData.city}
                  onChange={handleFormChange}
                  required
                />
              </Col>
            </Row>

            <Form.Group className="mb-2">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                required
              />
            </Form.Group>

            <Row className="mb-2">
              <Col>
                <Form.Label>Address</Form.Label>
                <Form.Control
                  name="address"
                  value={formData.address}
                  onChange={handleFormChange}
                  required
                />
              </Col>
              <Col>
                <Form.Label>Price per month</Form.Label>
                <Form.Control
                  type="number"
                  name="price_per_month"
                  value={formData.price_per_month}
                  onChange={handleFormChange}
                  required
                />
              </Col>
            </Row>

            <Row className="mb-2">
              <Col>
                <Form.Label>Property Type</Form.Label>
                <Form.Select
                  name="property_type"
                  value={formData.property_type}
                  onChange={handleFormChange}
                >
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="annex">Annex</option>
                  <option value="room">Room</option>
                </Form.Select>
              </Col>
              <Col>
                <Form.Label>Latitude</Form.Label>
                <Form.Control
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleFormChange}
                />
              </Col>
              <Col>
                <Form.Label>Longitude</Form.Label>
                <Form.Control
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleFormChange}
                />
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Upload Images</Form.Label>
              <Form.Control
                type="file"
                name="images"
                multiple
                onChange={handleFormChange}
              />
              <Form.Text>Max 5 images</Form.Text>
            </Form.Group>

            <Button variant="primary" type="submit">
              {selectedProperty ? "Update Property" : "Add Property"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Image Modal */}
      <Modal show={showImageModal} onHide={() => setShowImageModal(false)} size="lg" centered>
        <Modal.Header closeButton />
        <Modal.Body className="text-center">
          {selectedProperty?.images?.length > 0 && (
            <>
              <img
                src={`http://localhost:3000/images/${selectedProperty.images[currentImageIndex]}`}
                alt="Property"
                style={{ width: "100%", maxHeight: "500px", objectFit: "contain" }}
              />
              {selectedProperty.images.length > 1 && (
                <div className="d-flex justify-content-between mt-2">
                  <Button variant="secondary" onClick={handlePrevImage}>
                    &larr; Prev
                  </Button>
                  <Button variant="secondary" onClick={handleNextImage}>
                    Next &rarr;
                  </Button>
                </div>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
