import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Button, TextField, Typography, Paper, Alert,
  CircularProgress, Select, MenuItem, FormControl, InputLabel,
  Chip, OutlinedInput
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

const SKILLS = ['Medical', 'Rescue', 'Driving', 'Communication', 'Swimming', 'First Aid', 'Engineering'];

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'volunteer', phone: '', skills: []
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'volunteer' ? '/volunteer' : '/hq');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #b71c1c 0%, #1a237e 100%)',
      py: 4
    }}>
      <Paper elevation={8} sx={{ p: 4, width: '100%', maxWidth: 450, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight="bold" color="primary" align="center" mb={3}>
          Join ResQNet
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Full Name" sx={{ mb: 2 }}
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />

          <TextField fullWidth label="Email" type="email" sx={{ mb: 2 }}
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />

          <TextField fullWidth label="Phone" sx={{ mb: 2 }}
            value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />

          <TextField fullWidth label="Password" type="password" sx={{ mb: 2 }}
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Role</InputLabel>
            <Select value={form.role} label="Role"
              onChange={e => setForm({ ...form, role: e.target.value })}>
              <MenuItem value="volunteer">Field Volunteer</MenuItem>
              <MenuItem value="hq">HQ Coordinator</MenuItem>
            </Select>
          </FormControl>

          {form.role === 'volunteer' && (
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Skills</InputLabel>
              <Select multiple value={form.skills} label="Skills"
                input={<OutlinedInput label="Skills" />}
                onChange={e => setForm({ ...form, skills: e.target.value })}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map(v => <Chip key={v} label={v} size="small" />)}
                  </Box>
                )}>
                {SKILLS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          )}

          <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
          </Button>
        </form>

        <Typography variant="body2" align="center" mt={2}>
          Already registered? <Link to="/login" style={{ color: '#d32f2f' }}>Login</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
