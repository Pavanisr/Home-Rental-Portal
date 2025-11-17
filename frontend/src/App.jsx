import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Pages
import Start from './pages/start.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import Register from './pages/register.jsx';
import Login from './pages/Login.jsx';
import TenantDashboard from './pages/TenantDashboard/Dashboard.jsx';
import LandlordDashboard from './pages/LandlordDashboard/Dashboard.jsx';
import Profile from './pages/profile.jsx';
import Favorites from './pages/Favorites.jsx';
import Navbar from './Components/Navbar.jsx';
import Bookings from './pages/bookings.jsx';
import PropertiesLandlord from "./pages/propertieslandlord";
import LandlordBookings from "./pages/landlordbookings.jsx";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) setUser(JSON.parse(storedUser));
    } catch (err) {
      console.error("Failed to load user from localStorage:", err);
    }
  }, []);

  return (
    <BrowserRouter>
      <Navbar user={user} setUser={setUser} />

      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/property/:id" element={<PropertyDetail user={user} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login setUser={setUser} />} />

        {/* Tenant */}
        <Route 
          path="/tenant_dashboard" 
          element={user?.role === 'tenant' ? <TenantDashboard user={user} /> : <Navigate to="/login" />} 
        />

        {/* Landlord */}
        <Route 
          path="/landlord_dashboard" 
          element={user?.role === 'landlord' ? <LandlordDashboard user={user} /> : <Navigate to="/login" />} 
        />
         <Route path="/landlord/properties" element={<PropertiesLandlord />} />
         <Route path="/landlord/bookings" element={<LandlordBookings />} />

        {/* Profile */}
        <Route 
          path="/profile" 
          element={user ? <Profile user={user} /> : <Navigate to="/login" />} 
        />
         {/* Favorites */}
        <Route 
  path="/tenant/favorites" 
  element={user?.role === "tenant" ? <Favorites user={user} /> : <Navigate to="/login" />} 
/>
   <Route
  path="/tenant/bookings/:tenantId?"
  element={user?.role === "tenant" ? <Bookings user={user} /> : <Navigate to="/login" />}
/>



      </Routes>
    </BrowserRouter>
  );
}

export default App;
