import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  LinearProgress,
  alpha
} from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import api from '../utils/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/reports/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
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
            Loading dashboard...
          </Typography>
        </Box>
      </Box>
    );
  }

  const statCards = [
    {
      title: 'Total Equipment',
      value: stats?.totalEquipment || 0,
      icon: <BuildIcon />,
      color: '#1976d2',
      bgGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      trend: '+12%'
    },
    {
      title: 'Open Requests',
      value: stats?.openRequests || 0,
      icon: <AssignmentIcon />,
      color: '#ed6c02',
      bgGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      trend: '+5%'
    },
    {
      title: 'Overdue Requests',
      value: stats?.overdueRequests || 0,
      icon: <WarningIcon />,
      color: '#d32f2f',
      bgGradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      trend: stats?.overdueRequests > 0 ? '⚠️' : '✓'
    },
    {
      title: 'Scrapped Equipment',
      value: stats?.scrappedEquipment || 0,
      icon: <CheckCircleIcon />,
      color: '#2e7d32',
      bgGradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      trend: '0%'
    }
  ];

  return (
    <Box
      sx={{
        animation: 'fadeIn 0.6s ease-out',
        width: '100%',
        maxWidth: '1400px',
        margin: '0 auto',
        px: 3,
        py: 4
      }}
    >
      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography 
          variant="h4" 
          gutterBottom 
          sx={{ 
            fontWeight: 700, 
            color: '#1a1a1a',
            animation: 'slideIn 0.5s ease-out',
            mb: 1.5,
            fontSize: { xs: '1.75rem', md: '2.125rem' }
          }}
        >
          Dashboard Overview
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{
            animation: 'slideIn 0.6s ease-out',
            fontSize: '1rem'
          }}
        >
          Monitor your maintenance operations at a glance
        </Typography>
      </Box>
      <Grid 
        container 
        spacing={3} 
        justifyContent="center"
        sx={{ 
          width: '100%'
        }}
      >
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                background: `linear-gradient(135deg, ${alpha(card.color, 0.08)} 0%, ${alpha(card.color, 0.03)} 100%)`,
                border: `1px solid ${alpha(card.color, 0.15)}`,
                position: 'relative',
                overflow: 'visible',
                animation: `fadeIn 0.${6 + index}s ease-out`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                height: '100%',
                borderRadius: 3,
                boxShadow: `0px 4px 20px ${alpha(card.color, 0.1)}`,
                '&:hover': {
                  transform: 'translateY(-8px) scale(1.02)',
                  boxShadow: `0px 12px 40px ${alpha(card.color, 0.25)}`,
                  borderColor: alpha(card.color, 0.3),
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box sx={{ flex: 1 }}>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'text.secondary',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        fontSize: '0.7rem',
                        mb: 2
                      }}
                    >
                      {card.title}
                    </Typography>
                    <Typography 
                      variant="h3" 
                      sx={{ 
                        fontWeight: 800,
                        color: card.color,
                        mb: 1.5,
                        fontSize: { xs: '2rem', md: '2.5rem' },
                        lineHeight: 1.2
                      }}
                    >
                      {card.value}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                      <TrendingUpIcon sx={{ fontSize: 16, color: card.trend.includes('+') || card.trend === '✓' ? 'success.main' : 'text.secondary' }} />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: card.trend.includes('+') || card.trend === '✓' ? 'success.main' : 'text.secondary',
                          fontWeight: 600,
                          fontSize: '0.8rem'
                        }}
                      >
                        {card.trend}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 2.5,
                      background: card.bgGradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: `0px 6px 20px ${alpha(card.color, 0.35)}`,
                      ml: 2,
                      flexShrink: 0,
                      transition: 'all 0.3s ease',
                      '& svg': {
                        fontSize: 32
                      },
                      '&:hover': {
                        transform: 'scale(1.1) rotate(5deg)',
                        boxShadow: `0px 8px 24px ${alpha(card.color, 0.5)}`,
                      }
                    }}
                  >
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Dashboard;

