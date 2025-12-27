import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  MenuItem,
  CircularProgress,
  Alert
} from '@mui/material';
import api from '../../utils/api';
import { hasPermission } from '../../utils/permissions';

const getUserRole = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).role : 'employee';
};

const getUserId = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).id : null;
};

const RequestForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  const userRole = getUserRole();
  const userId = getUserId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [equipment, setEquipment] = useState([]);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    requestType: 'Corrective',
    equipment: '',
    scheduledDate: '',
    priority: 'Medium',
    assignedTo: '',
    hoursSpent: 0,
    stage: 'New'
  });

  useEffect(() => {
    // Handle URL parameters from calendar
    const typeParam = searchParams.get('type');
    const dateParam = searchParams.get('date');
    if (typeParam || dateParam) {
      setFormData(prev => ({
        ...prev,
        requestType: typeParam || prev.requestType,
        scheduledDate: dateParam || prev.scheduledDate
      }));
    }
  }, [searchParams]);

  useEffect(() => {
    fetchEquipment();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (isEdit && id) {
      fetchRequest();
    }
  }, [id, isEdit]);

  const fetchRequest = async () => {
    try {
      const response = await api.get(`/requests/${id}`);
      const req = response.data;
      setFormData({
        subject: req.subject || '',
        description: req.description || '',
        requestType: req.requestType || 'Corrective',
        equipment: req.equipment?._id || '',
        scheduledDate: req.scheduledDate ? req.scheduledDate.split('T')[0] : '',
        priority: req.priority || 'Medium',
        assignedTo: req.assignedTo?._id || '',
        hoursSpent: req.hoursSpent || 0,
        stage: req.stage || 'New'
      });
    } catch (error) {
      setError('Error fetching request');
    }
  };

  const fetchEquipment = async () => {
    try {
      const response = await api.get('/equipment');
      setEquipment(response.data);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.filter(u => u.role === 'technician' || u.role === 'manager'));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });

    // Auto-fill logic: When equipment is selected, fetch its details
    if (e.target.name === 'equipment' && value) {
      const selectedEquipment = equipment.find(eq => eq._id === value);
      if (selectedEquipment && !isEdit) {
        // Auto-fill maintenance team (will be handled by backend)
        // The backend will handle the auto-fill based on equipment selection
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = {
        ...formData,
        scheduledDate: formData.scheduledDate ? new Date(formData.scheduledDate) : null,
        hoursSpent: parseFloat(formData.hoursSpent) || 0,
        // Convert empty strings to null for optional ObjectId fields
        assignedTo: formData.assignedTo && formData.assignedTo.trim() !== '' ? formData.assignedTo : null,
        equipment: formData.equipment || null
        // Stage is included via ...formData spread (only shown to users with permission)
      };

      if (isEdit) {
        await api.put(`/requests/${id}`, data);
      } else {
        await api.post('/requests', data);
      }
      navigate('/requests');
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        animation: 'fadeIn 0.6s ease-out',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}
    >
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          {isEdit ? 'Edit Maintenance Request' : 'Create Maintenance Request'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEdit ? 'Update request details and status' : 'Submit a new maintenance request'}
        </Typography>
      </Box>
      <Paper 
        elevation={0}
        sx={{ 
          p: 4, 
          mt: 2,
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: 3,
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(248, 249, 250, 1) 100%)',
        }}
      >
        <form onSubmit={handleSubmit}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Subject"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g., Leaking Oil"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                multiline
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Request Type"
                name="requestType"
                required
                value={formData.requestType}
                onChange={handleChange}
                disabled={!hasPermission(userRole, 'canCreatePreventive') && formData.requestType === 'Preventive'}
              >
                <MenuItem value="Corrective">Corrective (Breakdown)</MenuItem>
                {hasPermission(userRole, 'canCreatePreventive') && (
                  <MenuItem value="Preventive">Preventive (Routine Checkup)</MenuItem>
                )}
              </TextField>
              {!hasPermission(userRole, 'canCreatePreventive') && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Only managers and admins can create preventive maintenance requests
                </Typography>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Equipment"
                name="equipment"
                required
                value={formData.equipment}
                onChange={handleChange}
              >
                {equipment.map((eq) => (
                  <MenuItem key={eq._id} value={eq._id}>
                    {eq.name} - {eq.serialNumber}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {formData.requestType === 'Preventive' && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Scheduled Date"
                  name="scheduledDate"
                  value={formData.scheduledDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            )}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Critical">Critical</MenuItem>
              </TextField>
            </Grid>
            {isEdit && hasPermission(userRole, 'canAssignTechnician') && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  select
                  label="Assigned To"
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleChange}
                >
                  <MenuItem value="">Unassigned</MenuItem>
                  {userRole === 'technician' ? (
                    // Technicians can only assign to themselves
                    users.filter(u => u._id === userId).map((user) => (
                      <MenuItem key={user._id} value={user._id}>
                        {user.name} (You)
                      </MenuItem>
                    ))
                  ) : (
                    users.map((user) => (
                      <MenuItem key={user._id} value={user._id}>
                        {user.name}
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>
            )}
            {isEdit && !hasPermission(userRole, 'canAssignTechnician') && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Assigned To"
                  value={formData.assignedTo ? users.find(u => u._id === formData.assignedTo)?.name || 'Unassigned' : 'Unassigned'}
                  disabled
                  helperText="You do not have permission to assign technicians"
                />
              </Grid>
            )}
            {isEdit && hasPermission(userRole, 'canEnterHours') && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Hours Spent"
                  name="hoursSpent"
                  value={formData.hoursSpent}
                  onChange={handleChange}
                  inputProps={{ min: 0, step: 0.5 }}
                />
              </Grid>
            )}
            {isEdit && hasPermission(userRole, 'canUpdateRequestStatus') && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  name="stage"
                  value={formData.stage}
                  onChange={handleChange}
                >
                  <MenuItem value="New">New</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Repaired">Repaired</MenuItem>
                  {hasPermission(userRole, 'canScrapEquipment') && (
                    <MenuItem value="Scrap">Scrap</MenuItem>
                  )}
                </TextField>
              </Grid>
            )}
          </Grid>
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : isEdit ? 'Update' : 'Create'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/requests')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default RequestForm;

