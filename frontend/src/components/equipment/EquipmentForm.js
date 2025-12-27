import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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

const EquipmentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    category: 'Machine',
    purchaseDate: '',
    warrantyExpiry: '',
    warrantyInfo: '',
    location: '',
    department: '',
    assignedTo: '',
    maintenanceTeam: '',
    defaultTechnician: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    fetchDepartments();
    fetchTeams();
    fetchTechnicians();
    if (isEdit) {
      fetchEquipment();
    }
  }, [id]);

  const fetchEquipment = async () => {
    try {
      const response = await api.get(`/equipment/${id}`);
      const eq = response.data;
      setFormData({
        name: eq.name || '',
        serialNumber: eq.serialNumber || '',
        category: eq.category || 'Machine',
        purchaseDate: eq.purchaseDate ? eq.purchaseDate.split('T')[0] : '',
        warrantyExpiry: eq.warrantyExpiry ? eq.warrantyExpiry.split('T')[0] : '',
        warrantyInfo: eq.warrantyInfo || '',
        location: eq.location || '',
        department: eq.department?._id || '',
        assignedTo: eq.assignedTo?._id || '',
        maintenanceTeam: eq.maintenanceTeam?._id || '',
        defaultTechnician: eq.defaultTechnician?._id || '',
        status: eq.status || 'active',
        notes: eq.notes || ''
      });
    } catch (error) {
      setError('Error fetching equipment');
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const response = await api.get('/users/role/technician');
      setTechnicians(response.data);
    } catch (error) {
      console.error('Error fetching technicians:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = {
        ...formData,
        purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate) : null,
        warrantyExpiry: formData.warrantyExpiry ? new Date(formData.warrantyExpiry) : null,
        // Convert empty strings to null for optional ObjectId fields
        assignedTo: formData.assignedTo && formData.assignedTo.trim() !== '' ? formData.assignedTo : null,
        defaultTechnician: formData.defaultTechnician && formData.defaultTechnician.trim() !== '' ? formData.defaultTechnician : null,
        department: formData.department || null,
        maintenanceTeam: formData.maintenanceTeam || null
      };

      if (isEdit) {
        await api.put(`/equipment/${id}`, data);
      } else {
        await api.post('/equipment', data);
      }
      navigate('/equipment');
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving equipment');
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
          {isEdit ? 'Edit Equipment' : 'Add New Equipment'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isEdit ? 'Update equipment information' : 'Register a new asset in the system'}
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
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Equipment Name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Serial Number"
                name="serialNumber"
                required
                value={formData.serialNumber}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Category"
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
              >
                <MenuItem value="Machine">Machine</MenuItem>
                <MenuItem value="Vehicle">Vehicle</MenuItem>
                <MenuItem value="Computer">Computer</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Department"
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
              >
                {departments.map((dept) => (
                  <MenuItem key={dept._id} value={dept._id}>
                    {dept.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Maintenance Team"
                name="maintenanceTeam"
                required
                value={formData.maintenanceTeam}
                onChange={handleChange}
              >
                {teams.map((team) => (
                  <MenuItem key={team._id} value={team._id}>
                    {team.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Purchase Date"
                name="purchaseDate"
                required
                value={formData.purchaseDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="date"
                label="Warranty Expiry"
                name="warrantyExpiry"
                value={formData.warrantyExpiry}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Warranty Information"
                name="warrantyInfo"
                multiline
                rows={2}
                value={formData.warrantyInfo}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Default Technician"
                name="defaultTechnician"
                value={formData.defaultTechnician}
                onChange={handleChange}
              >
                <MenuItem value="">None</MenuItem>
                {technicians.map((tech) => (
                  <MenuItem key={tech._id} value={tech._id}>
                    {tech.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Assigned To"
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
              >
                <MenuItem value="">None</MenuItem>
                {technicians.map((tech) => (
                  <MenuItem key={tech._id} value={tech._id}>
                    {tech.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
                <MenuItem value="scrapped">Scrapped</MenuItem>
                <MenuItem value="retired">Retired</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                name="notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : isEdit ? 'Update' : 'Create'}
            </Button>
            <Button variant="outlined" onClick={() => navigate('/equipment')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default EquipmentForm;

