import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  Box,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
  Grid,
  IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import WarningIcon from '@mui/icons-material/Warning';
import api from '../../utils/api';
import { hasPermission } from '../../utils/permissions';

const getUserRole = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).role : 'employee';
};

const RequestKanban = () => {
  const navigate = useNavigate();
  const userRole = getUserRole();
  const [requests, setRequests] = useState({
    'New': [],
    'In Progress': [],
    'Repaired': [],
    'Scrap': []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/requests/kanban');
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    // Check permission to update status - Only managers and admins
    if (!hasPermission(userRole, 'canUpdateRequestStatus')) {
      alert('Only managers and admins can update request status');
      return;
    }

    const newRequests = { ...requests };
    const sourceRequests = [...newRequests[source.droppableId]];
    const destRequests = [...newRequests[destination.droppableId]];
    const [removed] = sourceRequests.splice(source.index, 1);
    
    const updatedRequest = { ...removed, stage: destination.droppableId };
    destRequests.splice(destination.index, 0, updatedRequest);

    newRequests[source.droppableId] = sourceRequests;
    newRequests[destination.droppableId] = destRequests;

    setRequests(newRequests);

    // Update in backend
    try {
      await api.patch(`/requests/${draggableId}/stage`, {
        stage: destination.droppableId
      });
      // Refresh to get updated data
      fetchRequests();
    } catch (error) {
      console.error('Error updating request stage:', error);
      fetchRequests(); // Revert on error
    }
  };

  const getStageColor = (stage) => {
    const colors = {
      'New': '#1976d2',
      'In Progress': '#ed6c02',
      'Repaired': '#2e7d32',
      'Scrap': '#d32f2f'
    };
    return colors[stage] || '#757575';
  };

  const RequestCard = ({ request }) => (
    <Card
      sx={{
        mb: 2,
        borderLeft: request.isOverdue ? '4px solid #d32f2f' : `4px solid ${getStageColor(request.stage)}`,
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        animation: 'scaleIn 0.3s ease-out',
        '&:hover': {
          transform: 'translateY(-4px) scale(1.01)',
          boxShadow: '0px 12px 24px rgba(0,0,0,0.2)',
        },
        '&:active': {
          transform: 'translateY(-1px) scale(0.99)',
        },
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="start" mb={1.5}>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              fontSize: '0.95rem', 
              fontWeight: 600,
              color: '#1a1a1a',
              lineHeight: 1.3
            }}
          >
            {request.subject}
          </Typography>
          {request.isOverdue && (
            <Box
              sx={{
                bgcolor: 'error.light',
                borderRadius: '50%',
                p: 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WarningIcon sx={{ color: 'white', fontSize: 16 }} />
            </Box>
          )}
        </Box>
        <Typography 
          variant="body2" 
          color="text.secondary" 
          gutterBottom
          sx={{ 
            fontSize: '0.85rem',
            mb: 1.5,
            fontWeight: 500
          }}
        >
          {request.equipment?.name}
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap" mb={1.5}>
          <Chip
            label={request.requestType}
            size="small"
            sx={{ 
              fontWeight: 500,
              fontSize: '0.7rem',
              height: 24
            }}
            color={request.requestType === 'Corrective' ? 'error' : 'primary'}
          />
          <Chip
            label={request.priority}
            size="small"
            sx={{ 
              fontWeight: 500,
              fontSize: '0.7rem',
              height: 24
            }}
            color={
              request.priority === 'Critical' ? 'error' :
              request.priority === 'High' ? 'warning' : 'default'
            }
          />
        </Box>
        {request.assignedTo && (
          <Box 
            display="flex" 
            alignItems="center" 
            mt={1.5}
            sx={{
              p: 1,
              borderRadius: 1,
              bgcolor: 'rgba(25, 118, 210, 0.08)',
            }}
          >
            <Avatar sx={{ width: 28, height: 28, mr: 1, bgcolor: 'primary.main', fontSize: '0.75rem' }}>
              {request.assignedTo.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
              {request.assignedTo.name}
            </Typography>
          </Box>
        )}
        <Box mt={1.5} display="flex" flexDirection="column" gap={0.5}>
          {request.scheduledDate && (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              📅 {new Date(request.scheduledDate).toLocaleDateString()}
            </Typography>
          )}
          {request.hoursSpent > 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              ⏱️ {request.hoursSpent}h
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const StageColumn = ({ stage, requests, userRole }) => {
    const canUpdate = hasPermission(userRole, 'canUpdateRequestStatus');
    return (
      <Grid item xs={12} md={3}>
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            backgroundColor: '#ffffff',
            minHeight: '75vh',
            maxHeight: '75vh',
            overflowY: 'auto',
            border: '1px solid rgba(0, 0, 0, 0.08)',
            borderRadius: 3,
            boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
            opacity: (!canUpdate && stage !== 'New') ? 0.6 : 1,
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '10px',
            '&:hover': {
              background: '#555',
            },
          },
        }}
      >
        <Box
          sx={{
            background: `linear-gradient(135deg, ${getStageColor(stage)} 0%, ${getStageColor(stage)}dd 100%)`,
            color: 'white',
            p: 2,
            mb: 3,
            borderRadius: 2.5,
            textAlign: 'center',
            boxShadow: `0px 6px 20px ${getStageColor(stage)}50`,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem', mb: 0.5 }}>
            {stage}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.95, fontSize: '0.875rem', fontWeight: 500 }}>
            {requests.length} {requests.length === 1 ? 'request' : 'requests'}
          </Typography>
        </Box>
        <Droppable 
          droppableId={stage}
          isDropDisabled={!canUpdate}
        >
          {(provided, snapshot) => (
            <Box
              ref={provided.innerRef}
              {...provided.droppableProps}
              sx={{
                backgroundColor: snapshot.isDraggingOver ? '#e3f2fd' : 'transparent',
                minHeight: '50px'
              }}
            >
              {requests.map((request, index) => (
                <Draggable
                  key={request._id}
                  draggableId={request._id}
                  index={index}
                  isDragDisabled={!canUpdate}
                >
                  {(provided, snapshot) => (
                    <Box
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      sx={{
                        opacity: snapshot.isDragging ? 0.5 : (!canUpdate ? 0.6 : 1),
                        cursor: canUpdate ? 'grab' : 'not-allowed'
                      }}
                    >
                      <RequestCard request={request} />
                    </Box>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </Paper>
    </Grid>
    );
  };

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="60vh"
        sx={{
          animation: 'fadeIn 0.5s ease-in'
        }}
      >
        <Box textAlign="center">
          <CircularProgress 
            size={60} 
            thickness={4}
            sx={{
              color: '#667eea',
              mb: 2
            }}
          />
          <Typography variant="body2" color="text.secondary">
            Loading requests...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        animation: 'fadeIn 0.6s ease-out',
        maxWidth: '1400px',
        margin: '0 auto',
        width: '100%'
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
            Maintenance Requests
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: '1rem' }}
          >
            Manage and track all maintenance work
          </Typography>
        </Box>
        {hasPermission(userRole, 'canCreateRequest') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/requests/new')}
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
            New Request
          </Button>
        )}
      </Box>

      <DragDropContext onDragEnd={onDragEnd}>
        <Grid container spacing={2}>
          {Object.keys(requests).map((stage) => (
            <StageColumn key={stage} stage={stage} requests={requests[stage]} userRole={userRole} />
          ))}
        </Grid>
      </DragDropContext>
    </Box>
  );
};

export default RequestKanban;

