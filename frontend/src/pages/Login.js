import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Button, TextField, Typography, Paper,
  Alert, CircularProgress, Chip
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'volunteer' ? '/volunteer' : '/hq');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'hq') setForm({ email: 'hq@resqnet.com', password: 'password123' });
    else setForm({ email: 'volunteer@resqnet.com', password: 'password123' });
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #b71c1c 0%, #1a237e 100%)'
    }}>
      <Paper elevation={8} sx={{ p: 4, width: '100%', maxWidth: 400, borderRadius: 3 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight="bold" color="primary">ResQNet</Typography>
          <Typography variant="body2" color="text.secondary">
            Real-Time Disaster Coordination
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth label="Email" type="email" sx={{ mb: 2 }}
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <TextField
            fullWidth label="Password" type="password" sx={{ mb: 3 }}
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          <Button
            type="submit" fullWidth variant="contained" size="large"
            disabled={loading} sx={{ mb: 2 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
          </Button>
        </form>

        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="caption" color="text.secondary">Demo Quick Login:</Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 1 }}>
            <Chip label="HQ Login" size="small" color="primary" onClick={() => fillDemo('hq')} />
            <Chip label="Volunteer Login" size="small" color="secondary" onClick={() => fillDemo('volunteer')} />
          </Box>
        </Box>

        <Typography variant="body2" align="center">
          No account? <Link to="/register" style={{ color: '#d32f2f' }}>Register</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
