import React, { useEffect, useState } from "react";
import axios from "axios";
import { Row, Col, Card, Badge, Spinner, ToggleButtonGroup, ToggleButton } from "react-bootstrap";
import { FaHeart, FaClipboardList, FaStar, FaBuilding } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend, ResponsiveContainer } from "recharts";

export default function DashboardHome({ user }) {
  const [stats, setStats] = useState({
    TotalProperties: 0,
    TotalBookings: 0,
    TotalFavorites: 0,
    TotalReviews: 0,
    AvgRating: 0,
  });
  const [fullTrend, setFullTrend] = useState({ bookings: {}, favorites: {} });
  const [bookingsTrend, setBookingsTrend] = useState([]);
  const [favoritesTrend, setFavoritesTrend] = useState([]);
  const [reviewRatingDist, setReviewRatingDist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("daily");
  const [userName, setUserName] = useState("Landlord");

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#FF6666"];

  const normalizeTrend = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(r => ({
      date: r.date ?? r.month ?? r.week ?? "",
      total: Number(r.total ?? r.count ?? 0),
    }));
  };

  const normalizeRatingDist = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(r => ({
      rating: String(r.rating ?? ""),
      count: Number(r.count ?? r.total ?? 0),
    }));
  };

  useEffect(() => {
    if (!user || !user.id || !user.token) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3000/landlord/dashboard/${user.id}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });

        if (res.data.Status) {
          const landlord = res.data.Landlord;
          setUserName(landlord.full_name || "Landlord");

          setStats({
            TotalProperties: Number(res.data.TotalProperties ?? 0),
            TotalBookings: Number(res.data.TotalBookings ?? 0),
            TotalFavorites: Number(res.data.TotalFavorites ?? 0),
            TotalReviews: Number(res.data.TotalReviews ?? 0),
            AvgRating: Number(res.data.AvgRating ?? 0),
          });

          setFullTrend({
            bookings: {
              daily: normalizeTrend(res.data.BookingsTrend.daily),
              weekly: normalizeTrend(res.data.BookingsTrend.weekly),
              monthly: normalizeTrend(res.data.BookingsTrend.monthly),
            },
            favorites: {
              daily: normalizeTrend(res.data.FavoritesTrend.daily),
              weekly: normalizeTrend(res.data.FavoritesTrend.weekly),
              monthly: normalizeTrend(res.data.FavoritesTrend.monthly),
            },
          });

          setBookingsTrend(normalizeTrend(res.data.BookingsTrend.daily));
          setFavoritesTrend(normalizeTrend(res.data.FavoritesTrend.daily));
          setReviewRatingDist(normalizeRatingDist(res.data.ReviewRatingDist));
        }
      } catch (err) {
        console.error("DashboardHome fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  useEffect(() => {
    setBookingsTrend(fullTrend.bookings[timeRange] || []);
    setFavoritesTrend(fullTrend.favorites[timeRange] || []);
  }, [timeRange, fullTrend]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "70vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );

  return (
    <div className="p-4">
      <h4 className="mb-4">Welcome, {userName}!</h4>

      {/* Stats Cards */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaBuilding size={28} color="#6f42c1" />
              <h5 className="mt-2">Properties</h5>
              <Badge bg="secondary" className="fs-5">{stats.TotalProperties}</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaHeart size={28} color="#ff6b6b" />
              <h5 className="mt-2">Favorites</h5>
              <Badge bg="success" className="fs-5">{stats.TotalFavorites}</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaClipboardList size={28} color="#2a88ed" />
              <h5 className="mt-2">Bookings</h5>
              <Badge bg="info" className="fs-5">{stats.TotalBookings}</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <FaStar size={28} color="#f1c40f" />
              <h5 className="mt-2">Avg Rating</h5>
              <Badge bg="warning" className="fs-5">{stats.AvgRating}</Badge>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Time Range Toggle */}
      <ToggleButtonGroup type="radio" name="timeRange" value={timeRange} onChange={setTimeRange} className="mb-4">
        <ToggleButton id="tbg-1" value="daily">Daily</ToggleButton>
        <ToggleButton id="tbg-2" value="weekly">Weekly</ToggleButton>
        <ToggleButton id="tbg-3" value="monthly">Monthly</ToggleButton>
      </ToggleButtonGroup>

      {/* Charts */}
      <Row>
        <Col md={6} xs={12} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>Bookings Trend</Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={bookingsTrend}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
                  <Tooltip />
                  <Line type="monotone" dataKey="total" stroke="#2a88ed" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} xs={12} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>Favorites Trend</Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={favoritesTrend}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
                  <Tooltip />
                  <Bar dataKey="total" fill="#ff6b6b" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={6} xs={12}>
          <Card className="shadow-sm">
            <Card.Header>Review Ratings Distribution</Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={reviewRatingDist} dataKey="count" nameKey="rating" cx="50%" cy="50%" outerRadius={100} label>
                    {reviewRatingDist.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
