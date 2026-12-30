import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import HQDashboard from './pages/HQDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';

const theme = createTheme({
  palette: {
    primary: { main: '#d32f2f' },
    secondary: { main: '#1565c0' },
    background: { default: '#f5f5f5' }
  },
  typography: { fontFamily: 'Roboto, sans-serif' }
});

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

export default function App() {
  const { user } = useAuth();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/hq" element={
            <PrivateRoute roles={['hq', 'admin']}>
              <HQDashboard />
            </PrivateRoute>
          } />
          <Route path="/volunteer" element={
            <PrivateRoute roles={['volunteer']}>
              <VolunteerDashboard />
            </PrivateRoute>
          } />
          <Route path="/" element={
            user
              ? user.role === 'volunteer'
                ? <Navigate to="/volunteer" />
                : <Navigate to="/hq" />
              : <Navigate to="/login" />
          } />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
