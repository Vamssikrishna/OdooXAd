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
  CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import api from '../../utils/api';
import { hasPermission } from '../../utils/permissions';

const getUserRole = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).role : 'employee';
};

const TeamList = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const userRole = getUserRole();

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    } finally {
      setLoading(false);
    }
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
            Loading teams...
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
            Maintenance Teams
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ fontSize: '1rem' }}
          >
            Manage maintenance teams and members
          </Typography>
        </Box>
        {hasPermission(userRole, 'canCreateTeam') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/teams/new')}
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
            Add Team
          </Button>
        )}
      </Box>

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
              <TableCell sx={{ fontWeight: 700, py: 2.5, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Team Name</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Members</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {teams.map((team) => (
              <TableRow 
                key={team._id}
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
                <TableCell sx={{ fontWeight: 600, py: 2 }}>{team.name}</TableCell>
                <TableCell sx={{ color: 'text.secondary', py: 2 }}>{team.description || '-'}</TableCell>
                <TableCell>
                  {team.members?.length > 0 ? (
                    team.members.map((member, idx) => (
                      <Chip
                        key={member._id}
                        label={member.name}
                        size="small"
                        sx={{ mr: 0.5 }}
                      />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No members
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  {hasPermission(userRole, 'canEditTeam') && (
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/teams/edit/${team._id}`)}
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

export default TeamList;

