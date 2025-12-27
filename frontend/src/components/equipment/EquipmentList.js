import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  TextField,
  MenuItem,
  Grid
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import BuildIcon from '@mui/icons-material/Build';
import api from '../../utils/api';
import { hasPermission } from '../../utils/permissions';

// Get user role from localStorage
const getUserRole = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).role : 'employee';
};

const EquipmentList = () => {
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const userRole = getUserRole();
  const [filters, setFilters] = useState({
    department: '',
    category: '',
    status: ''
  });

  useEffect(() => {
    fetchEquipment();
    fetchDepartments();
  }, [filters]);

  const fetchEquipment = async () => {
    try {
      const params = {};
      if (filters.department) params.department = filters.department;
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;

      const response = await api.get('/equipment', { params });
      // Fetch counts for each equipment in parallel
      const equipmentData = await Promise.all(
        response.data.map(async (eq) => {
          try {
            const countResponse = await api.get(`/equipment/${eq._id}/requests/count`);
            return { ...eq, openRequestsCount: countResponse.data.count || 0 };
          } catch (error) {
            return { ...eq, openRequestsCount: 0 };
          }
        })
      );
      setEquipment(equipmentData);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    } finally {
      setLoading(false);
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

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      maintenance: 'warning',
      scrapped: 'error',
      retired: 'default'
    };
    return colors[status] || 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        animation: 'fadeIn 0.6s ease-out',
        maxWidth: '1400px',
        margin: '0 auto',
        width: '100%',
        px: 3,
        py: 2
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700, 
              mb: 1,
              fontSize: { xs: '1.75rem', md: '2.125rem' },
              color: '#1a1a1a'
            }}
          >
            Equipment Management
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: '1rem' }}
          >
            Track and manage all company assets
          </Typography>
        </Box>
        {hasPermission(userRole, 'canCreateEquipment') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/equipment/new')}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0px 4px 12px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0px 6px 16px rgba(102, 126, 234, 0.5)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Add Equipment
          </Button>
        )}
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          p: 3, 
          mb: 3,
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: 3,
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.06)',
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Department"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <MenuItem value="">All Departments</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept._id} value={dept._id}>
                  {dept.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Category"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <MenuItem value="">All Categories</MenuItem>
              <MenuItem value="Machine">Machine</MenuItem>
              <MenuItem value="Vehicle">Vehicle</MenuItem>
              <MenuItem value="Computer">Computer</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Status"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <MenuItem value="">All Status</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
              <MenuItem value="scrapped">Scrapped</MenuItem>
              <MenuItem value="retired">Retired</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      <TableContainer 
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: 'rgba(102, 126, 234, 0.08)' }}>
              <TableCell sx={{ fontWeight: 700, py: 2.5, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Serial Number</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Department</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Location</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Open Requests</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {equipment.map((eq) => (
              <TableRow 
                key={eq._id}
                sx={{
                  animation: 'fadeIn 0.4s ease-out',
                  '&:hover': {
                    bgcolor: 'rgba(102, 126, 234, 0.06)',
                    transform: 'translateX(4px)',
                    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
                  },
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <TableCell sx={{ fontWeight: 600, py: 2 }}>{eq.name}</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontFamily: 'monospace', py: 2 }}>
                  {eq.serialNumber}
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Chip
                    label={eq.category}
                    size="small"
                    sx={{ fontWeight: 600 }}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell sx={{ py: 2 }}>{eq.department?.name}</TableCell>
                <TableCell sx={{ color: 'text.secondary', py: 2 }}>{eq.location}</TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Chip
                    label={eq.status}
                    color={getStatusColor(eq.status)}
                    size="small"
                    sx={{ fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<BuildIcon />}
                    onClick={() => navigate(`/equipment/${eq._id}/requests`)}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0px 4px 12px rgba(0,0,0,0.15)',
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {eq.openRequestsCount || 0}
                  </Button>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  {hasPermission(userRole, 'canEditEquipment') && (
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/equipment/edit/${eq._id}`)}
                      sx={{
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                          transform: 'scale(1.15) rotate(5deg)',
                          boxShadow: '0px 4px 12px rgba(25, 118, 210, 0.4)',
                        },
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default EquipmentList;

