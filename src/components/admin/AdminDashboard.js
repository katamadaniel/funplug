import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Container, Grid, Paper, Typography } from '@mui/material';
import UserStats from './UserStats';
import TicketStats from './TicketStats';
import EventStats from './EventStats';
import VenueStats from './VenueStats';
import PerformanceStats from './PerformanceStats';
import ServiceStats from './ServiceStats';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const statSections = [
    { title: 'User Statistics', Component: UserStats },
    { title: 'Ticket Statistics', Component: TicketStats },
    { title: 'Event Statistics', Component: EventStats },
    { title: 'Venue Statistics', Component: VenueStats },
    { title: 'Performance Statistics', Component: PerformanceStats },
    { title: 'Service Statistics', Component: ServiceStats },
  ];

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
    } else {
      setLoading(false);
    }
  }, [navigate]);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ marginTop: '2rem' }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Admin Dashboard
      </Typography>
      <Grid container spacing={{ xs: 2, md: 3 }}>
        {statSections.map(({ title, Component }) => (
          <Grid item xs={12} key={title}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.25, sm: 2, md: 2.5 },
                minHeight: 150,
                minWidth: 0,
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="h6" gutterBottom>
                {title}
              </Typography>
              <Box sx={{ minWidth: 0 }}>
                <Component />
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default AdminDashboard;
