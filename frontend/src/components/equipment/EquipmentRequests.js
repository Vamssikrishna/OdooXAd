import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Button,
  IconButton
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import api from '../../utils/api';

const EquipmentRequests = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [requests, setRequests] = useState([]);
  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEquipment();
    fetchRequests();
  }, [id]);

  const fetchEquipment = async () => {
    try {
      const response = await api.get(`/equipment/${id}`);
      setEquipment(response.data);
    } catch (error) {
      console.error('Error fetching equipment:', error);
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await api.get(`/equipment/${id}/requests`);
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageColor = (stage) => {
    const colors = {
      'New': 'primary',
      'In Progress': 'warning',
      'Repaired': 'success',
      'Scrap': 'error'
    };
    return colors[stage] || 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate('/equipment')} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">
          Maintenance Requests for {equipment?.name}
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Subject</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Stage</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Scheduled Date</TableCell>
              <TableCell>Hours Spent</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No maintenance requests found for this equipment
                </TableCell>
              </TableRow>
            ) : (
              requests.map((request) => (
                <TableRow key={request._id}>
                  <TableCell>{request.subject}</TableCell>
                  <TableCell>
                    <Chip
                      label={request.requestType}
                      size="small"
                      color={request.requestType === 'Corrective' ? 'error' : 'primary'}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={request.stage}
                      size="small"
                      color={getStageColor(request.stage)}
                    />
                  </TableCell>
                  <TableCell>{request.priority}</TableCell>
                  <TableCell>{request.assignedTo?.name || 'Unassigned'}</TableCell>
                  <TableCell>
                    {request.scheduledDate
                      ? new Date(request.scheduledDate).toLocaleDateString()
                      : '-'}
                  </TableCell>
                  <TableCell>{request.hoursSpent || 0}</TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/requests/edit/${request._id}`)}
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default EquipmentRequests;

