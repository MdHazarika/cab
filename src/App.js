import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Auth Pages
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

// Customer Pages
import LandingPage from './components/Customer/LandingPage';
import CustomerHome from './components/Customer/CustomerHome';
import RideTracking from './components/Customer/RideTracking';
import RideHistory from './components/Customer/RideHistory';
import RideComplete from './components/Customer/RideComplete';
import Profile from './components/Customer/Profile';

// Driver Pages
import DriverDashboard from './components/Driver/DriverDashboard';
import DriverHistory from './components/Driver/DriverHistory';
import DriverProfile from './components/Driver/DriverProfile';

// Admin Pages
import AdminDashboard from './components/Admin/AdminDashboard';

// Managing Team Pages
import ManagingTeamDashboard from './components/ManagingTeam/ManagingTeamDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Customer Routes */}
            <Route
              path="/customer/home"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/tracking"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RideTracking />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/history"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RideHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/ride-complete"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <RideComplete />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Driver Routes */}
            <Route
              path="/driver/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/history"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DriverHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/driver/profile"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DriverProfile />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Managing Team Routes */}
            <Route
              path="/managing-team/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagingTeamDashboard />
                </ProtectedRoute>
              }
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
