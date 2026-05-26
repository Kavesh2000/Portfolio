import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import DashboardWidgets from '../components/DashboardWidgets';

function HomePage() {
  return (
    <Box sx={{ p: { xs: 1, sm: 3 } }}>
      <Typography variant="h4" gutterBottom>
        Welcome to Onit MFB Intranet
      </Typography>
      <Typography variant="subtitle1" gutterBottom>
        Your central hub for company news, resources, and collaboration.
      </Typography>
      <DashboardWidgets />
    </Box>
  );
}

export default HomePage;
