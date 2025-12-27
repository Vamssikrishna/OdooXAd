import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from 'recharts';
import api from '../../utils/api';
import { hasPermission } from '../../utils/permissions';

const getUserRole = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user).role : 'employee';
};

const Reports = () => {
  const navigate = useNavigate();
  const userRole = getUserRole();
  const [teamStats, setTeamStats] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  const fetchReports = async () => {
    try {
      const [teamResponse, categoryResponse] = await Promise.all([
        api.get('/reports/requests-per-team'),
        api.get('/reports/requests-per-category')
      ]);
      setTeamStats(teamResponse.data);
      setCategoryStats(categoryResponse.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasPermission(userRole, 'canViewReports')) {
      navigate('/');
      return;
    }
    fetchReports();
  }, [userRole, navigate]);

  if (!hasPermission(userRole, 'canViewReports')) {
    return null; // Will redirect via useEffect
  }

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
            Loading reports...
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
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          Reports & Analytics
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Insights into maintenance operations and performance
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3,
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              Requests per Team
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={teamStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="new" stackId="a" fill="#1976d2" />
                <Bar dataKey="inProgress" stackId="a" fill="#ed6c02" />
                <Bar dataKey="repaired" stackId="a" fill="#2e7d32" />
                <Bar dataKey="scrap" stackId="a" fill="#d32f2f" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3,
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              Requests by Equipment Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total"
                >
                  {categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3,
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
              Corrective vs Preventive by Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="corrective" fill="#d32f2f" />
                <Bar dataKey="preventive" fill="#2e7d32" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;

