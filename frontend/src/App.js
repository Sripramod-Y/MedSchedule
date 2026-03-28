import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/common/Navbar';

// Patient pages
import PatientDashboard from './pages/patient/Dashboard';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';

// Doctor pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorProfile from './pages/doctor/Profile';
import DoctorAppointments from './pages/doctor/Appointments';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminAppointments from './pages/admin/Appointments';

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'doctor') return <Navigate to="/doctor" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/patient" replace />;
};

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main style={{ minHeight: 'calc(100vh - 64px)', padding: '32px 20px', maxWidth: 1100, margin: '0 auto' }}>
      {children}
    </main>
  </>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<HomeRedirect />} />

          {/* Patient */}
          <Route path="/patient" element={<PrivateRoute roles={['patient']}><Layout><PatientDashboard /></Layout></PrivateRoute>} />
          <Route path="/patient/book" element={<PrivateRoute roles={['patient']}><Layout><BookAppointment /></Layout></PrivateRoute>} />
          <Route path="/patient/appointments" element={<PrivateRoute roles={['patient']}><Layout><MyAppointments /></Layout></PrivateRoute>} />

          {/* Doctor */}
          <Route path="/doctor" element={<PrivateRoute roles={['doctor']}><Layout><DoctorDashboard /></Layout></PrivateRoute>} />
          <Route path="/doctor/profile" element={<PrivateRoute roles={['doctor']}><Layout><DoctorProfile /></Layout></PrivateRoute>} />
          <Route path="/doctor/appointments" element={<PrivateRoute roles={['doctor']}><Layout><DoctorAppointments /></Layout></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute roles={['admin']}><Layout><AdminDashboard /></Layout></PrivateRoute>} />
          <Route path="/admin/users" element={<PrivateRoute roles={['admin']}><Layout><AdminUsers /></Layout></PrivateRoute>} />
          <Route path="/admin/appointments" element={<PrivateRoute roles={['admin']}><Layout><AdminAppointments /></Layout></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
