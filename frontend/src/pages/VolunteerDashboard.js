import { useState, useEffect, useCallback } from 'react';
import {
  Box, Paper, Typography, Button, Chip, Alert,
  Card, CardContent, CardActions, AppBar, Toolbar,
  IconButton, Snackbar, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, BottomNavigation,
  BottomNavigationAction, Badge, LinearProgress,
  Avatar, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import {
  Assignment, Map as MapIcon,
  Logout, CameraAlt, CheckCircle,
  PlayArrow, Chat, Inventory, Send, Group
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { taskAPI, sosAPI, userAPI, reportAPI, resourceRequestAPI } from '../utils/api';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function VolunteerDashboard() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [tab, setTab] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [myLocation, setMyLocation] = useState(null);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'info' });
  const [broadcasts, setBroadcasts] = useState([]);
  const [directMessages, setDirectMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [sosDialog, setSosDialog] = useState(false);
  const [sosMsg, setSosMsg] = useState('');
  const [reportDialog, setReportDialog] = useState(false);
  const [report, setReport] = useState({ description: '', disasterType: 'other', casualties: 0 });
  const [reportPhotos, setReportPhotos] = useState([]);
  const [resourceDialog, setResourceDialog] = useState(false);
  const [resourceReq, setResourceReq] = useState({ resourceName: '', category: 'other', quantity: 1, unit: 'units', urgency: 'medium', reason: '' });
  const [myRequests, setMyRequests] = useState([]);
  const [sending, setSending] = useState(false);
  const [teamMessages, setTeamMessages] = useState([]);
  const [teamInput, setTeamInput] = useState('');
  const [unreadTeam, setUnreadTeam] = useState(0);
  const [volunteers, setVolunteers] = useState([]);

  const notify = (msg, severity = 'info') => setSnack({ open: true, msg, severity });

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await taskAPI.getAll();
      setTasks(data);
    } catch { notify('Failed to load tasks', 'error'); }
  }, []);

  const loadVolunteers = useCallback(async () => {
    try {
      const { data } = await userAPI.getVolunteers();
      setVolunteers(data.filter(v => v._id !== user._id));
    } catch {}
  }, [user._id]);

  useEffect(() => {
    loadTasks();
    loadVolunteers();

    if (navigator.geolocation) {
      const id = navigator.geolocation.watchPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          setMyLocation({ lat, lng });
          try {
            await userAPI.updateLocation(lat, lng);
            socket?.emit('update_location', { userId: user._id, lat, lng });
          } catch {}
        },
        () => notify('GPS unavailable — location features limited', 'warning'),
        { enableHighAccuracy: true, maximumAge: 10000 }
      );
      return () => navigator.geolocation.clearWatch(id);
    }
  }, [loadTasks, loadVolunteers, socket, user._id]);

  useEffect(() => {
    if (!socket) return;

    socket.on('task_assigned', (task) => {
      setTasks(prev => {
        const exists = prev.find(t => t._id === task._id);
        return exists ? prev.map(t => t._id === task._id ? task : t) : [task, ...prev];
      });
      notify(`New task: ${task.title}`, 'info');
    });

    socket.on('task_updated', (task) => {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    });

    socket.on('broadcast_received', ({ message, senderName }) => {
      setBroadcasts(prev => [{ message, senderName, time: new Date(), type: 'broadcast' }, ...prev]);
      if (tab !== 2) setUnreadMessages(n => n + 1);
      notify(`HQ Broadcast: ${message}`, 'warning');
    });

    socket.on('direct_message_received', ({ fromName, message, sentAt }) => {
      setDirectMessages(prev => [{ fromName, message, sentAt, mine: false }, ...prev]);
      if (tab !== 2) setUnreadMessages(n => n + 1);
      notify(`HQ: ${message}`, 'info');
    });

    socket.on('direct_message_sent', ({ message, sentAt }) => {
      setDirectMessages(prev => [{ fromName: 'You', message, sentAt, mine: true }, ...prev]);
    });

    socket.on('resource_request_update', (req) => {
      setMyRequests(prev => prev.map(r => r._id === req._id ? req : r));
      notify(`Resource request ${req.status}: ${req.resourceName}`, req.status === 'approved' ? 'success' : 'warning');
    });

    socket.on('team_message_received', (msg) => {
      setTeamMessages(prev => [...prev, msg]);
      if (tab !== 3) setUnreadTeam(n => n + 1);
    });

    socket.on('team_sos_received', ({ fromName, message, lat, lng }) => {
      setTeamMessages(prev => [...prev, {
        fromName,
        message: `🆘 SOS: ${message || 'Needs immediate help!'} (${lat?.toFixed(4)}, ${lng?.toFixed(4)})`,
        sentAt: new Date(),
        isSos: true
      }]);
      if (tab !== 3) setUnreadTeam(n => n + 1);
      notify(`🆘 ${fromName} sent SOS!`, 'error');
    });

    return () => {
      socket.off('task_assigned');
      socket.off('task_updated');
      socket.off('broadcast_received');
      socket.off('direct_message_received');
      socket.off('direct_message_sent');
      socket.off('resource_request_update');
      socket.off('team_message_received');
      socket.off('team_sos_received');
    };
  }, [socket, tab]);

  const handleUpdateStatus = async (taskId, status) => {
    try {
      await taskAPI.updateStatus(taskId, status);
      loadTasks();
      notify(`Task marked as ${status}`, 'success');
    } catch { notify('Failed to update task', 'error'); }
  };

  const handleSendSOS = async () => {
    if (!myLocation) { notify('Getting your location...', 'warning'); return; }
    setSending(true);
    try {
      await sosAPI.send({ ...myLocation, message: sosMsg || 'Volunteer needs immediate help!' });
      await userAPI.updateStatus('in_danger');
      // Alert all other volunteers in the team too
      socket?.emit('team_sos_alert', {
        fromUserId: user._id,
        fromName: user.name,
        lat: myLocation.lat,
        lng: myLocation.lng,
        message: sosMsg || 'Volunteer needs immediate help!'
      });
      setSosDialog(false);
      setSosMsg('');
      notify('SOS sent to HQ + all volunteers!', 'error');
    } catch { notify('Failed to send SOS', 'error'); }
    setSending(false);
  };

  const handleSubmitReport = async () => {
    if (!report.description.trim()) { notify('Please describe what you observed', 'error'); return; }
    setSending(true);
    try {
      const formData = new FormData();
      formData.append('description', report.description);
      formData.append('disasterType', report.disasterType);
      formData.append('casualties', report.casualties);
      if (myLocation) {
        formData.append('location[lat]', myLocation.lat);
        formData.append('location[lng]', myLocation.lng);
      }
      reportPhotos.forEach(photo => formData.append('photos', photo));
      await reportAPI.submit(formData);
      setReportDialog(false);
      setReport({ description: '', disasterType: 'other', casualties: 0 });
      setReportPhotos([]);
      notify('Report submitted with AI analysis', 'success');
    } catch { notify('Failed to submit report', 'error'); }
    setSending(false);
  };

  const handleSendResourceRequest = async () => {
    if (!resourceReq.resourceName.trim()) { notify('Resource name required', 'error'); return; }
    setSending(true);
    try {
      const { data } = await resourceRequestAPI.create(resourceReq);
      setMyRequests(prev => [data, ...prev]);
      setResourceDialog(false);
      setResourceReq({ resourceName: '', category: 'other', quantity: 1, unit: 'units', urgency: 'medium', reason: '' });
      notify('Resource request sent to HQ', 'success');
    } catch { notify('Failed to send request', 'error'); }
    setSending(false);
  };

  const handleSendDirectMessage = () => {
    if (!chatInput.trim()) return;
    socket?.emit('direct_message', {
      toUserId: 'hq',
      fromUserId: user._id,
      fromName: user.name + ' (Volunteer)',
      message: chatInput.trim()
    });
    setChatInput('');
  };

  const handleSendTeamMessage = () => {
    if (!teamInput.trim()) return;
    socket?.emit('team_message', {
      fromUserId: user._id,
      fromName: user.name,
      message: teamInput.trim()
    });
    setTeamInput('');
  };

  const priorityColor = { critical: 'error', high: 'warning', medium: 'info', low: 'default' };
  const myTasks = tasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Top Bar */}
      <AppBar position="static" sx={{ bgcolor: '#1565c0' }}>
        <Toolbar>
          <Avatar sx={{ bgcolor: '#fff', color: '#1565c0', mr: 1, width: 32, height: 32 }}>
            {user?.name[0]}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" fontWeight="bold">{user?.name}</Typography>
            <Typography variant="caption">Field Volunteer</Typography>
          </Box>
          <IconButton color="inherit" onClick={logout}><Logout /></IconButton>
        </Toolbar>
      </AppBar>

      {/* SOS Banner */}
      <Button fullWidth variant="contained" size="large" onClick={() => setSosDialog(true)}
        sx={{
          bgcolor: '#d32f2f', borderRadius: 0, py: 1.5,
          fontSize: '1.1rem', fontWeight: 'bold',
          '&:hover': { bgcolor: '#b71c1c' },
          animation: 'pulse 2s infinite',
          '@keyframes pulse': { '0%': { opacity: 1 }, '50%': { opacity: 0.85 }, '100%': { opacity: 1 } }
        }}>
        🆘 PRESS FOR EMERGENCY SOS
      </Button>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', pb: 8 }}>

        {/* TASKS TAB */}
        {tab === 0 && (
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight="bold" mb={1}>My Tasks ({myTasks.length})</Typography>
            {myTasks.length === 0 && <Alert severity="info">No active tasks. Waiting for HQ assignment.</Alert>}
            {myTasks.map(task => (
              <Card key={task._id} elevation={2} sx={{ mb: 2, borderLeft: `4px solid ${task.priority === 'critical' ? '#d32f2f' : task.priority === 'high' ? '#f57c00' : '#1565c0'}` }}>
                <CardContent sx={{ pb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Chip label={task.priority} size="small" color={priorityColor[task.priority]} />
                    <Chip label={task.status} size="small" variant="outlined" />
                  </Box>
                  <Typography variant="subtitle1" fontWeight="bold">{task.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{task.description}</Typography>
                  <Typography variant="caption" color="primary">
                    📍 {task.location?.address || `${task.location?.lat?.toFixed(4)}, ${task.location?.lng?.toFixed(4)}`}
                  </Typography>
                </CardContent>
                <CardActions sx={{ pt: 0 }}>
                  {task.status === 'assigned' && (
                    <Button size="small" startIcon={<PlayArrow />} color="primary"
                      onClick={() => handleUpdateStatus(task._id, 'in_progress')}>Start</Button>
                  )}
                  {task.status === 'in_progress' && (
                    <Button size="small" startIcon={<CheckCircle />} color="success"
                      onClick={() => handleUpdateStatus(task._id, 'completed')}>Mark Done</Button>
                  )}
                  <Button size="small" startIcon={<CameraAlt />} onClick={() => setReportDialog(true)}>Report</Button>
                </CardActions>
              </Card>
            ))}
            {completedTasks.length > 0 && (
              <Box mt={2}>
                <Typography variant="subtitle2" color="success.main" mb={1}>Completed ({completedTasks.length})</Typography>
                {completedTasks.map(task => (
                  <Card key={task._id} elevation={1} sx={{ mb: 1, opacity: 0.7 }}>
                    <CardContent sx={{ py: 1 }}>
                      <Typography variant="body2">✅ {task.title}</Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}

            {/* Resource Request button */}
            <Box mt={2}>
              <Button fullWidth variant="outlined" color="secondary" startIcon={<Inventory />}
                onClick={() => setResourceDialog(true)}>
                Request Resources from HQ
              </Button>
            </Box>

            {/* My resource requests */}
            {myRequests.length > 0 && (
              <Box mt={2}>
                <Typography variant="subtitle2" fontWeight="bold" mb={1}>My Resource Requests</Typography>
                {myRequests.map(r => (
                  <Paper key={r._id} elevation={1} sx={{ p: 1.5, mb: 1,
                    borderLeft: `4px solid ${r.status === 'approved' ? '#2e7d32' : r.status === 'rejected' ? '#999' : '#f57c00'}` }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" fontWeight="bold">{r.resourceName}</Typography>
                      <Chip label={r.status} size="small"
                        color={r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'default' : 'warning'} />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {r.quantity} {r.unit} · {r.urgency} urgency
                    </Typography>
                  </Paper>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* MAP TAB */}
        {tab === 1 && (
          <Box sx={{ height: 'calc(100vh - 200px)' }}>
            {myLocation ? (
              <MapContainer center={[myLocation.lat, myLocation.lng]} zoom={13}
                style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[myLocation.lat, myLocation.lng]}>
                  <Popup>Your Location</Popup>
                </Marker>
                {tasks.filter(t => t.location?.lat).map(task => (
                  <Marker key={task._id} position={[task.location.lat, task.location.lng]}>
                    <Popup>
                      <strong>{task.title}</strong><br />
                      Priority: {task.priority}<br />
                      Status: {task.status}
                    </Popup>
                  </Marker>
                ))}
                {volunteers.filter(v => v.location?.lat).map(v => (
                  <Marker key={v._id} position={[v.location.lat, v.location.lng]}>
                    <Popup>
                      <strong>👤 {v.name}</strong><br />
                      Status: {v.status}<br />
                      {v.status === 'in_danger' && <span style={{ color: 'red' }}>⚠ NEEDS HELP</span>}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            ) : (
              <Box sx={{ p: 2 }}>
                <Alert severity="info">Getting your GPS location...</Alert>
                <LinearProgress sx={{ mt: 1 }} />
              </Box>
            )}
          </Box>
        )}

        {/* TEAM CHAT TAB */}
        {tab === 3 && (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
            <Typography variant="h6" fontWeight="bold" mb={0.5}>Team Channel</Typography>
            <Typography variant="caption" color="text.secondary" mb={1}>
              Talk to all volunteers in real-time · {volunteers.length + 1} members
            </Typography>

            {/* Online volunteers list */}
            {volunteers.length > 0 && (
              <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                {volunteers.map(v => (
                  <Chip
                    key={v._id}
                    avatar={<Avatar sx={{ width: 20, height: 20, fontSize: 11 }}>{v.name[0]}</Avatar>}
                    label={v.name}
                    size="small"
                    color={v.status === 'in_danger' ? 'error' : v.status === 'available' ? 'success' : 'default'}
                    variant="outlined"
                  />
                ))}
              </Box>
            )}

            {/* Messages list */}
            <Box sx={{ flex: 1, overflow: 'auto', mb: 1 }}>
              {teamMessages.length === 0 ? (
                <Alert severity="info">
                  No team messages yet. Use this channel to coordinate with other volunteers.
                </Alert>
              ) : (
                teamMessages.map((msg, i) => (
                  <Box key={i} sx={{ mb: 1.5, display: 'flex', flexDirection: 'column',
                    alignItems: msg.fromUserId === user._id ? 'flex-end' : 'flex-start' }}>
                    <Paper elevation={1} sx={{
                      p: 1, px: 1.5, maxWidth: '85%',
                      bgcolor: msg.isSos ? '#ffebee' : msg.fromUserId === user._id ? '#1565c0' : '#e8f5e9',
                      color: msg.fromUserId === user._id && !msg.isSos ? '#fff' : 'inherit',
                      borderLeft: msg.isSos ? '4px solid #d32f2f' : 'none',
                      borderRadius: 2
                    }}>
                      {msg.fromUserId !== user._id && (
                        <Typography variant="caption" fontWeight="bold" color={msg.isSos ? 'error' : 'primary'} display="block">
                          {msg.fromName}
                        </Typography>
                      )}
                      <Typography variant="body2">{msg.message}</Typography>
                    </Paper>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3 }}>
                      {new Date(msg.sentAt).toLocaleTimeString()}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>

            {/* Input */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField fullWidth size="small" placeholder="Message the team..."
                value={teamInput} onChange={e => setTeamInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendTeamMessage()} />
              <Button variant="contained" onClick={handleSendTeamMessage}
                sx={{ minWidth: 'auto', px: 2, bgcolor: '#2e7d32' }}>
                <Send fontSize="small" />
              </Button>
            </Box>
          </Box>
        )}

        {/* MESSAGES TAB */}
        {tab === 2 && (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
            <Typography variant="h6" fontWeight="bold" mb={1}>HQ Messages</Typography>

            {/* Direct message input */}
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField fullWidth size="small" placeholder="Send message to HQ..."
                value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendDirectMessage()} />
              <Button variant="contained" onClick={handleSendDirectMessage} sx={{ minWidth: 'auto', px: 2 }}>
                <Send fontSize="small" />
              </Button>
            </Box>

            {/* Messages list */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              {directMessages.length === 0 && broadcasts.length === 0 ? (
                <Alert severity="info">No messages yet.</Alert>
              ) : (
                <>
                  {directMessages.map((msg, i) => (
                    <Box key={`dm-${i}`} sx={{ mb: 1.5, display: 'flex', flexDirection: 'column',
                      alignItems: msg.mine ? 'flex-end' : 'flex-start' }}>
                      <Paper elevation={1} sx={{
                        p: 1, px: 1.5, maxWidth: '80%',
                        bgcolor: msg.mine ? '#1565c0' : '#f5f5f5',
                        color: msg.mine ? '#fff' : 'inherit',
                        borderRadius: msg.mine ? '12px 12px 0 12px' : '12px 12px 12px 0'
                      }}>
                        <Typography variant="body2">{msg.message}</Typography>
                      </Paper>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3 }}>
                        {msg.fromName} · {new Date(msg.sentAt).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  ))}

                  {broadcasts.length > 0 && (
                    <>
                      <Typography variant="caption" color="text.secondary" fontWeight="bold">
                        — BROADCASTS —
                      </Typography>
                      {broadcasts.map((b, i) => (
                        <Paper key={`bc-${i}`} elevation={1} sx={{ p: 1.5, mb: 1, borderLeft: '4px solid #f57c00' }}>
                          <Typography variant="body2">{b.message}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {b.senderName} · {new Date(b.time).toLocaleTimeString()}
                          </Typography>
                        </Paper>
                      ))}
                    </>
                  )}
                </>
              )}
            </Box>
          </Box>
        )}
      </Box>

      {/* Bottom Navigation */}
      <BottomNavigation value={tab} onChange={(_, v) => {
        setTab(v);
        if (v === 2) setUnreadMessages(0);
        if (v === 3) { setUnreadTeam(0); loadVolunteers(); }
      }} sx={{ position: 'fixed', bottom: 0, width: '100%', boxShadow: '0 -2px 8px rgba(0,0,0,0.1)' }}>
        <BottomNavigationAction label="Tasks" icon={
          <Badge badgeContent={myTasks.length} color="primary"><Assignment /></Badge>
        } />
        <BottomNavigationAction label="Map" icon={<MapIcon />} />
        <BottomNavigationAction label="HQ" icon={
          <Badge badgeContent={unreadMessages} color="warning"><Chat /></Badge>
        } />
        <BottomNavigationAction label="Team" icon={
          <Badge badgeContent={unreadTeam} color="error"><Group /></Badge>
        } />
      </BottomNavigation>

      {/* SOS Dialog */}
      <Dialog open={sosDialog} onClose={() => setSosDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ bgcolor: '#d32f2f', color: '#fff' }}>🆘 Emergency SOS</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            This will alert HQ with your exact GPS location immediately.
          </Alert>
          <TextField fullWidth multiline rows={2} label="What's happening? (optional)"
            value={sosMsg} onChange={e => setSosMsg(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSosDialog(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSendSOS}
            disabled={sending || !myLocation}>
            {sending ? 'Sending...' : 'SEND SOS NOW'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={reportDialog} onClose={() => setReportDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Submit Damage Report</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={3} label="What did you observe? *" sx={{ mt: 1, mb: 2 }}
            value={report.description}
            onChange={e => setReport({ ...report, description: e.target.value })} />
          <TextField fullWidth select label="Disaster Type" sx={{ mb: 2 }}
            value={report.disasterType}
            onChange={e => setReport({ ...report, disasterType: e.target.value })}
            SelectProps={{ native: true }}>
            {['flood', 'earthquake', 'cyclone', 'landslide', 'drought', 'tsunami', 'other'].map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </TextField>
          <TextField fullWidth type="number" label="Estimated Casualties" sx={{ mb: 2 }}
            value={report.casualties}
            onChange={e => setReport({ ...report, casualties: e.target.value })} />
          <Button variant="outlined" component="label" startIcon={<CameraAlt />} fullWidth>
            Attach Photos
            <input type="file" multiple accept="image/*" hidden
              onChange={e => setReportPhotos(Array.from(e.target.files))} />
          </Button>
          {reportPhotos.length > 0 && (
            <Typography variant="caption" color="success.main" display="block" mt={1}>
              {reportPhotos.length} photo(s) attached
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitReport} disabled={sending}>
            {sending ? 'Submitting...' : 'Submit + AI Analyze'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Resource Request Dialog */}
      <Dialog open={resourceDialog} onClose={() => setResourceDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Request Resources from HQ</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Resource Name *" sx={{ mt: 1, mb: 2 }}
            value={resourceReq.resourceName}
            onChange={e => setResourceReq({ ...resourceReq, resourceName: e.target.value })} />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select value={resourceReq.category} label="Category"
              onChange={e => setResourceReq({ ...resourceReq, category: e.target.value })}>
              {['medical', 'food', 'water', 'shelter', 'rescue_equipment', 'transport', 'other'].map(c => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField fullWidth label="Quantity" type="number"
              value={resourceReq.quantity}
              onChange={e => setResourceReq({ ...resourceReq, quantity: e.target.value })} />
            <TextField fullWidth label="Unit"
              value={resourceReq.unit}
              onChange={e => setResourceReq({ ...resourceReq, unit: e.target.value })} />
          </Box>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Urgency</InputLabel>
            <Select value={resourceReq.urgency} label="Urgency"
              onChange={e => setResourceReq({ ...resourceReq, urgency: e.target.value })}>
              {['critical', 'high', 'medium', 'low'].map(u => (
                <MenuItem key={u} value={u}>{u}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField fullWidth multiline rows={2} label="Reason (optional)"
            value={resourceReq.reason}
            onChange={e => setResourceReq({ ...resourceReq, reason: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResourceDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSendResourceRequest} disabled={sending}>
            {sending ? 'Sending...' : 'Send Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snack.open} autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
