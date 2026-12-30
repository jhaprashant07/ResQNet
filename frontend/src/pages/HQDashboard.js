import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Grid, Paper, Typography, Button, Chip, Alert,
  List, ListItem, ListItemText, ListItemAvatar, Avatar,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  IconButton, Badge, AppBar, Toolbar, Snackbar,
  Card, CardContent
} from '@mui/material';
import {
  Warning, Logout, Send, Add, Chat
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { taskAPI, sosAPI, userAPI, resourceAPI, reportAPI, resourceRequestAPI } from '../utils/api';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const sosIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const volunteerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const TABS = ['Map', 'Tasks', 'SOS', 'Volunteers', 'Resources', 'Reports', 'Chat', 'Requests'];
const DISASTER_TYPES = ['flood', 'earthquake', 'cyclone', 'landslide', 'drought', 'tsunami', 'other'];

export default function HQDashboard() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [tab, setTab] = useState('Map');
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'info' });

  const [volunteers, setVolunteers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sosList, setSosList] = useState([]);
  const [resources, setResources] = useState([]);
  const [reports, setReports] = useState([]);
  const [resourceRequests, setResourceRequests] = useState([]);

  // Chat state
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [chatMessages, setChatMessages] = useState({}); // { volunteerId: [{fromName, message, sentAt, mine}] }
  const [chatInput, setChatInput] = useState('');
  const [unreadChats, setUnreadChats] = useState({});

  // Task creation
  const [taskDialog, setTaskDialog] = useState(false);
  const [assignDialog, setAssignDialog] = useState({ open: false, taskId: null });
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [newTask, setNewTask] = useState({
    title: '', description: '', disasterType: 'other',
    priority: 'medium', location: { lat: 22.5726, lng: 88.3639, address: '' }
  });

  // Resource add dialog
  const [resourceDialog, setResourceDialog] = useState(false);
  const [newResource, setNewResource] = useState({ name: '', category: 'other', quantity: 1, unit: 'units', location: { address: '' } });

  const notify = (msg, severity = 'info') => setSnack({ open: true, msg, severity });

  const loadData = useCallback(async () => {
    try {
      const [v, t, s, r, rep, rr] = await Promise.all([
        userAPI.getVolunteers(),
        taskAPI.getAll(),
        sosAPI.getAll(),
        resourceAPI.getAll(),
        reportAPI.getAll(),
        resourceRequestAPI.getAll()
      ]);
      setVolunteers(v.data);
      setTasks(t.data);
      setSosList(s.data);
      setResources(r.data);
      setReports(rep.data.reports || rep.data);
      setResourceRequests(rr.data);
    } catch {
      notify('Failed to load data', 'error');
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!socket) return;

    socket.on('volunteer_location_update', ({ userId, lat, lng }) => {
      setVolunteers(prev => prev.map(v =>
        v._id === userId ? { ...v, location: { lat, lng } } : v
      ));
    });

    socket.on('volunteer_status_update', ({ userId, status }) => {
      setVolunteers(prev => prev.map(v =>
        v._id === userId ? { ...v, status } : v
      ));
    });

    socket.on('sos_alert', (sos) => {
      setSosList(prev => [sos, ...prev]);
      notify(`🆘 SOS from ${sos.volunteer?.name}!`, 'error');
    });

    socket.on('task_created', (task) => setTasks(prev => [task, ...prev]));
    socket.on('task_updated', (task) => setTasks(prev => prev.map(t => t._id === task._id ? task : t)));
    socket.on('task_deleted', ({ taskId }) => setTasks(prev => prev.filter(t => t._id !== taskId)));
    socket.on('new_report', (report) => setReports(prev => [report, ...prev]));

    socket.on('resource_request', (req) => {
      setResourceRequests(prev => [req, ...prev]);
      notify(`📦 Resource request from ${req.requestedBy?.name}`, 'warning');
    });

    socket.on('direct_message_received', ({ fromUserId, fromName, message, sentAt }) => {
      setChatMessages(prev => ({
        ...prev,
        [fromUserId]: [...(prev[fromUserId] || []), { fromName, message, sentAt, mine: false }]
      }));
      setUnreadChats(prev => ({ ...prev, [fromUserId]: (prev[fromUserId] || 0) + 1 }));
      notify(`💬 ${fromName}: ${message}`, 'info');
    });

    socket.on('direct_message_sent', ({ toUserId, message, sentAt }) => {
      setChatMessages(prev => ({
        ...prev,
        [toUserId]: [...(prev[toUserId] || []), { fromName: 'You (HQ)', message, sentAt, mine: true }]
      }));
    });

    return () => {
      socket.off('volunteer_location_update');
      socket.off('volunteer_status_update');
      socket.off('sos_alert');
      socket.off('task_created');
      socket.off('task_updated');
      socket.off('task_deleted');
      socket.off('new_report');
      socket.off('resource_request');
      socket.off('direct_message_received');
      socket.off('direct_message_sent');
    };
  }, [socket]);

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return notify('Task title is required', 'error');
    try {
      await taskAPI.create(newTask);
      setTaskDialog(false);
      setNewTask({ title: '', description: '', disasterType: 'other', priority: 'medium', location: { lat: 22.5726, lng: 88.3639, address: '' } });
      notify('Task created', 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to create task', 'error');
    }
  };

  const handleAssign = async (volunteerId) => {
    try {
      await taskAPI.assign(assignDialog.taskId, volunteerId);
      setAssignDialog({ open: false, taskId: null });
      notify('Task assigned', 'success');
    } catch { notify('Failed to assign task', 'error'); }
  };

  const handleRespondSOS = async (id) => {
    try {
      await sosAPI.respond(id);
      setSosList(prev => prev.map(s => s._id === id ? { ...s, status: 'responded' } : s));
      notify('SOS responded', 'success');
    } catch { notify('Failed', 'error'); }
  };

  const handleResolveSOS = async (id) => {
    try {
      await sosAPI.resolve(id);
      setSosList(prev => prev.filter(s => s._id !== id));
      notify('SOS resolved', 'success');
    } catch { notify('Failed', 'error'); }
  };

  const handleBroadcast = () => {
    if (!broadcastMsg.trim()) return;
    socket?.emit('broadcast_message', { message: broadcastMsg, senderId: user._id, senderName: user.name });
    setBroadcastMsg('');
    notify('Broadcast sent to all volunteers', 'success');
  };

  const handleAddResource = async () => {
    if (!newResource.name.trim()) return notify('Resource name required', 'error');
    try {
      await resourceAPI.create(newResource);
      setResourceDialog(false);
      setNewResource({ name: '', category: 'other', quantity: 1, unit: 'units', location: { address: '' } });
      const { data } = await resourceAPI.getAll();
      setResources(data);
      notify('Resource added', 'success');
    } catch { notify('Failed to add resource', 'error'); }
  };

  const handleApproveRequest = async (id) => {
    try {
      await resourceRequestAPI.approve(id);
      setResourceRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'approved' } : r));
      notify('Request approved', 'success');
    } catch { notify('Failed', 'error'); }
  };

  const handleRejectRequest = async (id) => {
    try {
      await resourceRequestAPI.reject(id);
      setResourceRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'rejected' } : r));
      notify('Request rejected', 'warning');
    } catch { notify('Failed', 'error'); }
  };

  const handleSendDirectMessage = () => {
    if (!chatInput.trim() || !selectedVolunteer) return;
    socket?.emit('direct_message', {
      toUserId: selectedVolunteer._id,
      fromUserId: user._id,
      fromName: user.name + ' (HQ)',
      message: chatInput.trim()
    });
    setChatInput('');
  };

  const openChat = (volunteer) => {
    setSelectedVolunteer(volunteer);
    setUnreadChats(prev => ({ ...prev, [volunteer._id]: 0 }));
    setTab('Chat');
  };

  const statusColor = { available: 'success', busy: 'warning', in_danger: 'error', offline: 'default' };
  const priorityColor = { critical: 'error', high: 'warning', medium: 'info', low: 'default' };
  const totalUnread = Object.values(unreadChats).reduce((a, b) => a + b, 0);
  const pendingRequests = resourceRequests.filter(r => r.status === 'pending').length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Top Bar */}
      <AppBar position="static" sx={{ bgcolor: '#b71c1c' }}>
        <Toolbar>
          <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1 }}>
            ResQNet — HQ Dashboard
          </Typography>
          <Badge badgeContent={sosList.filter(s => s.status === 'active').length} color="error" sx={{ mr: 2 }}>
            <Warning />
          </Badge>
          <Typography variant="body2" sx={{ mr: 2 }}>{user?.name}</Typography>
          <IconButton color="inherit" onClick={logout}><Logout /></IconButton>
        </Toolbar>
      </AppBar>

      {/* Nav Tabs */}
      <Box sx={{ display: 'flex', bgcolor: '#fff', borderBottom: 1, borderColor: 'divider', overflowX: 'auto' }}>
        {TABS.map(t => (
          <Button key={t} onClick={() => setTab(t)}
            sx={{ px: 2, py: 1.5, borderRadius: 0, minWidth: 'auto',
              borderBottom: tab === t ? '3px solid #d32f2f' : 'none',
              color: tab === t ? '#d32f2f' : 'text.secondary',
              fontWeight: tab === t ? 'bold' : 'normal' }}>
            {t}
            {t === 'SOS' && sosList.filter(s => s.status === 'active').length > 0 && (
              <Chip label={sosList.filter(s => s.status === 'active').length} size="small" color="error" sx={{ ml: 0.5 }} />
            )}
            {t === 'Chat' && totalUnread > 0 && (
              <Chip label={totalUnread} size="small" color="primary" sx={{ ml: 0.5 }} />
            )}
            {t === 'Requests' && pendingRequests > 0 && (
              <Chip label={pendingRequests} size="small" color="warning" sx={{ ml: 0.5 }} />
            )}
          </Button>
        ))}
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>

        {/* MAP TAB */}
        {tab === 'Map' && (
          <Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              {[
                { label: 'Active Volunteers', value: volunteers.filter(v => v.status !== 'offline').length, color: '#1565c0' },
                { label: 'Active Tasks', value: tasks.filter(t => t.status !== 'completed').length, color: '#f57c00' },
                { label: 'SOS Alerts', value: sosList.filter(s => s.status === 'active').length, color: '#d32f2f' },
                { label: 'In Danger', value: volunteers.filter(v => v.status === 'in_danger').length, color: '#6a1b9a' }
              ].map(stat => (
                <Grid item xs={6} sm={3} key={stat.label}>
                  <Card elevation={2}>
                    <CardContent sx={{ textAlign: 'center', py: 1.5 }}>
                      <Typography variant="h4" fontWeight="bold" sx={{ color: stat.color }}>{stat.value}</Typography>
                      <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Paper elevation={3} sx={{ height: 420, borderRadius: 2, overflow: 'hidden', mb: 2 }}>
              <MapContainer center={[22.5726, 88.3639]} zoom={10} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors" />
                {volunteers.map(v => v.location?.lat && (
                  <Marker key={v._id} position={[v.location.lat, v.location.lng]}
                    icon={v.status === 'in_danger' ? sosIcon : volunteerIcon}>
                    <Popup>
                      <strong>{v.name}</strong><br />
                      Status: {v.status}<br />
                      Skills: {v.skills?.join(', ') || 'N/A'}
                    </Popup>
                  </Marker>
                ))}
                {sosList.filter(s => s.status === 'active').map(s => (
                  <React.Fragment key={s._id}>
                    <Marker position={[s.location.lat, s.location.lng]} icon={sosIcon}>
                      <Popup><strong>SOS: {s.volunteer?.name}</strong><br />{s.message}</Popup>
                    </Marker>
                    <Circle center={[s.location.lat, s.location.lng]} radius={500}
                      pathOptions={{ color: 'red', fillOpacity: 0.1 }} />
                  </React.Fragment>
                ))}
              </MapContainer>
            </Paper>

            <Paper elevation={2} sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight="bold" mb={1}>Broadcast to All Volunteers</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField fullWidth size="small" placeholder="Type broadcast message..."
                  value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleBroadcast()} />
                <Button variant="contained" onClick={handleBroadcast} startIcon={<Send />}>Send</Button>
              </Box>
            </Paper>
          </Box>
        )}

        {/* TASKS TAB */}
        {tab === 'Tasks' && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Task Management</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => setTaskDialog(true)}>New Task</Button>
            </Box>
            {tasks.length === 0 ? (
              <Alert severity="info">No tasks yet. Create one to assign to volunteers.</Alert>
            ) : (
              <Grid container spacing={2}>
                {tasks.map(task => (
                  <Grid item xs={12} sm={6} md={4} key={task._id}>
                    <Card elevation={2}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Chip label={task.priority} size="small" color={priorityColor[task.priority]} />
                          <Chip label={task.status} size="small" variant="outlined" />
                        </Box>
                        <Typography variant="subtitle1" fontWeight="bold">{task.title}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{task.description}</Typography>
                        <Chip label={task.disasterType} size="small" sx={{ mb: 1 }} />
                        {task.assignedTo ? (
                          <Typography variant="caption" display="block" color="success.main">
                            Assigned to: {task.assignedTo.name}
                          </Typography>
                        ) : (
                          <Button size="small" variant="outlined" fullWidth
                            onClick={() => setAssignDialog({ open: true, taskId: task._id })}>
                            Assign Volunteer
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* SOS TAB */}
        {tab === 'SOS' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>SOS Alerts</Typography>
            {sosList.length === 0 ? (
              <Alert severity="success">No active SOS alerts.</Alert>
            ) : (
              sosList.map(sos => (
                <Paper key={sos._id} elevation={2} sx={{ p: 2, mb: 2,
                  borderLeft: `5px solid ${sos.status === 'active' ? '#d32f2f' : '#f57c00'}` }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold" color="error">
                        SOS — {sos.volunteer?.name}
                      </Typography>
                      <Typography variant="body2">{sos.message}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        GPS: {sos.location?.lat?.toFixed(4)}, {sos.location?.lng?.toFixed(4)} | Phone: {sos.volunteer?.phone || 'N/A'}
                      </Typography>
                    </Box>
                    <Chip label={sos.status} color={sos.status === 'active' ? 'error' : 'warning'} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    {sos.status === 'active' && (
                      <Button size="small" variant="outlined" color="warning"
                        onClick={() => handleRespondSOS(sos._id)}>Respond</Button>
                    )}
                    <Button size="small" variant="contained" color="success"
                      onClick={() => handleResolveSOS(sos._id)}>Resolve</Button>
                    {sos.volunteer && (
                      <Button size="small" variant="outlined" startIcon={<Chat />}
                        onClick={() => openChat(sos.volunteer)}>Chat</Button>
                    )}
                  </Box>
                </Paper>
              ))
            )}
          </Box>
        )}

        {/* VOLUNTEERS TAB */}
        {tab === 'Volunteers' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>All Volunteers ({volunteers.length})</Typography>
            <Grid container spacing={2}>
              {volunteers.map(v => (
                <Grid item xs={12} sm={6} md={4} key={v._id}>
                  <Card elevation={2}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Avatar sx={{ bgcolor: '#d32f2f' }}>{v.name[0]}</Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography fontWeight="bold">{v.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{v.email}</Typography>
                        </Box>
                        <IconButton size="small" color="primary" onClick={() => openChat(v)}>
                          <Badge badgeContent={unreadChats[v._id] || 0} color="error">
                            <Chat fontSize="small" />
                          </Badge>
                        </IconButton>
                      </Box>
                      <Chip label={v.status} size="small" color={statusColor[v.status]} sx={{ mb: 1 }} />
                      <Typography variant="caption" display="block">Skills: {v.skills?.join(', ') || 'None'}</Typography>
                      <Typography variant="caption" display="block">Phone: {v.phone || 'N/A'}</Typography>
                      {v.location?.lat && (
                        <Typography variant="caption" display="block" color="primary">
                          GPS: {v.location.lat.toFixed(4)}, {v.location.lng.toFixed(4)}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* RESOURCES TAB */}
        {tab === 'Resources' && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight="bold">Resource Tracker</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => setResourceDialog(true)}>Add Resource</Button>
            </Box>
            {resources.length === 0 ? (
              <Alert severity="info">No resources tracked yet.</Alert>
            ) : (
              <Grid container spacing={2}>
                {resources.map(r => (
                  <Grid item xs={12} sm={6} md={4} key={r._id}>
                    <Card elevation={2}>
                      <CardContent>
                        <Typography fontWeight="bold">{r.name}</Typography>
                        <Chip label={r.category} size="small" sx={{ mb: 1 }} />
                        <Typography variant="body2">Qty: <strong>{r.quantity} {r.unit}</strong></Typography>
                        <Chip label={r.status} size="small"
                          color={r.status === 'available' ? 'success' : r.status === 'critical' ? 'error' : 'warning'} />
                        {r.location?.address && (
                          <Typography variant="caption" display="block" mt={0.5}>{r.location.address}</Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        )}

        {/* REPORTS TAB */}
        {tab === 'Reports' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>Damage Reports & AI Analysis</Typography>
            {(!reports || reports.length === 0) ? (
              <Alert severity="info">No reports submitted yet.</Alert>
            ) : (
              reports.map(r => (
                <Paper key={r._id} elevation={2} sx={{ p: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography fontWeight="bold">{r.disasterType?.toUpperCase()} Report</Typography>
                    <Chip label={r.aiAnalysis?.severity || 'unknown'}
                      color={r.aiAnalysis?.severity === 'critical' ? 'error' : r.aiAnalysis?.severity === 'high' ? 'warning' : 'info'} />
                  </Box>
                  <Typography variant="body2" mt={1}>{r.description}</Typography>
                  <Typography variant="body2" color="primary" mt={1}>AI: {r.aiAnalysis?.summary}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    By: {r.submittedBy?.name} | {new Date(r.createdAt).toLocaleString()}
                  </Typography>
                  {r.aiAnalysis?.recommendations?.length > 0 && (
                    <Box mt={1}>
                      <Typography variant="caption" fontWeight="bold">Recommendations:</Typography>
                      {r.aiAnalysis.recommendations.map((rec, i) => (
                        <Typography key={i} variant="caption" display="block">• {rec}</Typography>
                      ))}
                    </Box>
                  )}
                  {r.photos?.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                      {r.photos.map((photo, i) => (
                        <img key={i} src={photo} alt="report"
                          style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }} />
                      ))}
                    </Box>
                  )}
                </Paper>
              ))
            )}
          </Box>
        )}

        {/* CHAT TAB */}
        {tab === 'Chat' && (
          <Box sx={{ display: 'flex', gap: 2, height: 'calc(100vh - 160px)' }}>
            {/* Volunteer list */}
            <Paper elevation={2} sx={{ width: 220, overflow: 'auto', flexShrink: 0 }}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                Volunteers
              </Typography>
              <List dense>
                {volunteers.map(v => (
                  <ListItem key={v._id} onClick={() => { setSelectedVolunteer(v); setUnreadChats(prev => ({ ...prev, [v._id]: 0 })); }} sx={{ cursor: 'pointer' }}
                    selected={selectedVolunteer?._id === v._id}
                    sx={{ '&.Mui-selected': { bgcolor: '#fce4e4' } }}>
                    <ListItemAvatar>
                      <Badge badgeContent={unreadChats[v._id] || 0} color="error">
                        <Avatar sx={{ width: 32, height: 32, bgcolor: '#d32f2f', fontSize: 14 }}>{v.name[0]}</Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText primary={v.name} secondary={v.status}
                      primaryTypographyProps={{ variant: 'body2', fontWeight: 'bold' }}
                      secondaryTypographyProps={{ variant: 'caption' }} />
                  </ListItem>
                ))}
              </List>
            </Paper>

            {/* Chat window */}
            <Paper elevation={2} sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {selectedVolunteer ? (
                <>
                  <Box sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: '#f5f5f5' }}>
                    <Typography fontWeight="bold">{selectedVolunteer.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{selectedVolunteer.email}</Typography>
                  </Box>
                  <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                    {(chatMessages[selectedVolunteer._id] || []).length === 0 ? (
                      <Typography variant="body2" color="text.secondary" textAlign="center" mt={4}>
                        No messages yet. Start the conversation.
                      </Typography>
                    ) : (
                      (chatMessages[selectedVolunteer._id] || []).map((msg, i) => (
                        <Box key={i} sx={{ mb: 1.5, display: 'flex', flexDirection: 'column',
                          alignItems: msg.mine ? 'flex-end' : 'flex-start' }}>
                          <Paper elevation={1} sx={{
                            p: 1, px: 1.5, maxWidth: '75%',
                            bgcolor: msg.mine ? '#d32f2f' : '#f5f5f5',
                            color: msg.mine ? '#fff' : 'inherit',
                            borderRadius: msg.mine ? '12px 12px 0 12px' : '12px 12px 12px 0'
                          }}>
                            <Typography variant="body2">{msg.message}</Typography>
                          </Paper>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3 }}>
                            {msg.fromName} · {new Date(msg.sentAt).toLocaleTimeString()}
                          </Typography>
                        </Box>
                      ))
                    )}
                  </Box>
                  <Box sx={{ p: 1.5, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
                    <TextField fullWidth size="small" placeholder="Type a message..."
                      value={chatInput} onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendDirectMessage()} />
                    <Button variant="contained" onClick={handleSendDirectMessage} sx={{ minWidth: 'auto', px: 2 }}>
                      <Send fontSize="small" />
                    </Button>
                  </Box>
                </>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                  <Typography color="text.secondary">Select a volunteer to chat</Typography>
                </Box>
              )}
            </Paper>
          </Box>
        )}

        {/* RESOURCE REQUESTS TAB */}
        {tab === 'Requests' && (
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Resource Requests ({pendingRequests} pending)
            </Typography>
            {resourceRequests.length === 0 ? (
              <Alert severity="info">No resource requests yet.</Alert>
            ) : (
              resourceRequests.map(r => (
                <Paper key={r._id} elevation={2} sx={{ p: 2, mb: 2,
                  borderLeft: `5px solid ${r.status === 'pending' ? '#f57c00' : r.status === 'approved' ? '#2e7d32' : '#999'}` }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography fontWeight="bold">{r.resourceName}</Typography>
                      <Typography variant="body2">
                        {r.quantity} {r.unit} · {r.category} · Urgency: <strong>{r.urgency}</strong>
                      </Typography>
                      {r.reason && <Typography variant="body2" color="text.secondary">Reason: {r.reason}</Typography>}
                      <Typography variant="caption" color="text.secondary">
                        By: {r.requestedBy?.name} | {new Date(r.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                    <Chip label={r.status}
                      color={r.status === 'pending' ? 'warning' : r.status === 'approved' ? 'success' : 'default'} />
                  </Box>
                  {r.status === 'pending' && (
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      <Button size="small" variant="contained" color="success"
                        onClick={() => handleApproveRequest(r._id)}>Approve</Button>
                      <Button size="small" variant="outlined" color="error"
                        onClick={() => handleRejectRequest(r._id)}>Reject</Button>
                      <Button size="small" variant="outlined" startIcon={<Chat />}
                        onClick={() => openChat(r.requestedBy)}>Chat</Button>
                    </Box>
                  )}
                </Paper>
              ))
            )}
          </Box>
        )}
      </Box>

      {/* Create Task Dialog */}
      <Dialog open={taskDialog} onClose={() => setTaskDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Task</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Task Title *" sx={{ mt: 1, mb: 2 }}
            value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
          <TextField fullWidth multiline rows={2} label="Description" sx={{ mb: 2 }}
            value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Disaster Type</InputLabel>
                <Select value={newTask.disasterType} label="Disaster Type"
                  onChange={e => setNewTask({ ...newTask, disasterType: e.target.value })}>
                  {DISASTER_TYPES.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select value={newTask.priority} label="Priority"
                  onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                  {['critical', 'high', 'medium', 'low'].map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Latitude *" type="number"
                value={newTask.location.lat}
                onChange={e => setNewTask({ ...newTask, location: { ...newTask.location, lat: parseFloat(e.target.value) } })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Longitude *" type="number"
                value={newTask.location.lng}
                onChange={e => setNewTask({ ...newTask, location: { ...newTask.location, lng: parseFloat(e.target.value) } })} />
            </Grid>
          </Grid>
          <TextField fullWidth label="Address" sx={{ mt: 2 }}
            value={newTask.location.address}
            onChange={e => setNewTask({ ...newTask, location: { ...newTask.location, address: e.target.value } })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTaskDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateTask}>Create Task</Button>
        </DialogActions>
      </Dialog>

      {/* Assign Volunteer Dialog */}
      <Dialog open={assignDialog.open} onClose={() => setAssignDialog({ open: false, taskId: null })} maxWidth="xs" fullWidth>
        <DialogTitle>Assign Volunteer</DialogTitle>
        <DialogContent>
          <List>
            {volunteers.filter(v => v.status === 'available').map(v => (
              <ListItem key={v._id} onClick={() => handleAssign(v._id)} sx={{ cursor: 'pointer' }}
                sx={{ borderRadius: 1, '&:hover': { bgcolor: '#f5f5f5' } }}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#d32f2f' }}>{v.name[0]}</Avatar>
                </ListItemAvatar>
                <ListItemText primary={v.name} secondary={`Skills: ${v.skills?.join(', ') || 'None'}`} />
                <Chip label="available" size="small" color="success" />
              </ListItem>
            ))}
            {volunteers.filter(v => v.status === 'available').length === 0 && (
              <Alert severity="warning">No available volunteers right now.</Alert>
            )}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialog({ open: false, taskId: null })}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Add Resource Dialog */}
      <Dialog open={resourceDialog} onClose={() => setResourceDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Resource</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Resource Name *" sx={{ mt: 1, mb: 2 }}
            value={newResource.name} onChange={e => setNewResource({ ...newResource, name: e.target.value })} />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select value={newResource.category} label="Category"
              onChange={e => setNewResource({ ...newResource, category: e.target.value })}>
              {['medical', 'food', 'water', 'shelter', 'rescue_equipment', 'transport', 'other'].map(c => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Quantity" type="number"
                value={newResource.quantity} onChange={e => setNewResource({ ...newResource, quantity: e.target.value })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Unit"
                value={newResource.unit} onChange={e => setNewResource({ ...newResource, unit: e.target.value })} />
            </Grid>
          </Grid>
          <TextField fullWidth label="Location / Address"
            value={newResource.location.address}
            onChange={e => setNewResource({ ...newResource, location: { address: e.target.value } })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResourceDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddResource}>Add</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
