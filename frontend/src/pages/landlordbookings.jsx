import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Spinner, Modal, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function LandlordBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const landlordId = storedUser?.id;
  const token = storedUser?.token;

  // Fetch bookings
  const fetchBookings = async () => {
    if (!landlordId || !token) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:3000/landlord/booking_requests/${landlordId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.Status) setBookings(res.data.Result);
    } catch (err) {
      console.error("Fetch bookings error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Open modal to change booking status
  const handleEditStatus = (booking) => {
    setSelectedBooking(booking);
    setNewStatus(booking.status);
    setShowStatusModal(true);
  };

  // Update booking status
  const handleUpdateStatus = async () => {
    if (!selectedBooking) return;
    try {
      await axios.put(
        `http://localhost:3000/landlord/update_booking_status/${selectedBooking.booking_id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowStatusModal(false);
      fetchBookings();
    } catch (err) {
      console.error("Update booking status error:", err);
    }
  };

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await axios.put(
        `http://localhost:3000/landlord/update_booking_status/${bookingId}`,
        { status: "cancelled" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchBookings();
    } catch (err) {
      console.error("Cancel booking error:", err);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "70vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );

  return (
    <div className="p-4 pt-xxl-5">
      <div className="d-flex justify-content-between align-items-center mb-4 pt-xxl-5">
        <Button variant="secondary" onClick={() => navigate("/landlord_dashboard")}>
          &larr; Back
        </Button>
        <h3>All Booking Requests</h3>
      </div>

      {bookings.length === 0 ? (
        <p>No booking requests found.</p>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>#</th>
              <th>Property</th>
              <th>Tenant</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b, index) => (
              <tr key={b.booking_id}>
                <td>{index + 1}</td>
                <td>{b.property_title}</td>
                <td>{b.tenant_name}</td>
                <td>{new Date(b.start_date).toLocaleDateString()}</td>
                <td>{new Date(b.end_date).toLocaleDateString()}</td>
                <td>{b.status}</td>
                <td className="d-flex gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleEditStatus(b)}>
                    Edit Status
                  </Button>
                  {b.status !== "cancelled" && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleCancelBooking(b.booking_id)}
                    >
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Modal to edit booking status */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Booking Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Status</Form.Label>
              <Form.Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="approved">Confirmed</option>
                
                <option value="cancelled">Cancelled</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleUpdateStatus}>
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
