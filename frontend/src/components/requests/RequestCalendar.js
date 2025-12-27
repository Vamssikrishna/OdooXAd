import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  Box,
  Typography,
  Button,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import api from '../../utils/api';

const RequestCalendar = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchCalendarEvents();
  }, []);

  const fetchCalendarEvents = async () => {
    try {
      // Get date range for the current view
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 2, 0);

      const response = await api.get('/requests/calendar', {
        params: {
          start: start.toISOString(),
          end: end.toISOString()
        }
      });
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching calendar events:', error);
    }
  };

  const handleDateClick = (arg) => {
    navigate(`/requests/new?date=${arg.dateStr}&type=Preventive`);
  };

  const handleEventClick = async (clickInfo) => {
    try {
      const response = await api.get(`/requests/${clickInfo.event.id}`);
      setSelectedEvent(response.data);
      setDialogOpen(true);
    } catch (error) {
      console.error('Error fetching request details:', error);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedEvent(null);
  };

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
            Maintenance Calendar
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: '1rem' }}
          >
            View and schedule preventive maintenance
          </Typography>
        </Box>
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
      </Box>

      <Paper 
        elevation={0}
        sx={{ 
          p: 3,
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: 3,
          boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.08)',
        }}
      >
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek'
          }}
          editable={false}
          selectable={true}
          eventColor="#1976d2"
        />
      </Paper>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        {selectedEvent && (
          <>
            <DialogTitle>{selectedEvent.subject}</DialogTitle>
            <DialogContent>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Equipment: {selectedEvent.equipment?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Serial Number: {selectedEvent.equipment?.serialNumber}
                </Typography>
              </Box>
              {selectedEvent.description && (
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedEvent.description}
                </Typography>
              )}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip
                  label={selectedEvent.requestType}
                  size="small"
                  color={selectedEvent.requestType === 'Corrective' ? 'error' : 'primary'}
                />
                <Chip
                  label={selectedEvent.stage}
                  size="small"
                  color={
                    selectedEvent.stage === 'Repaired' ? 'success' :
                    selectedEvent.stage === 'Scrap' ? 'error' : 'default'
                  }
                />
              </Box>
              {selectedEvent.assignedTo && (
                <Typography variant="body2" color="text.secondary">
                  Assigned to: {selectedEvent.assignedTo.name}
                </Typography>
              )}
              {selectedEvent.scheduledDate && (
                <Typography variant="body2" color="text.secondary">
                  Scheduled: {new Date(selectedEvent.scheduledDate).toLocaleString()}
                </Typography>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Close</Button>
              <Button
                variant="contained"
                onClick={() => {
                  handleCloseDialog();
                  navigate(`/requests/edit/${selectedEvent._id}`);
                }}
              >
                Edit
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default RequestCalendar;

