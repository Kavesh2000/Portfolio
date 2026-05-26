import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const HRReports = () => {
  return (
    <Box p={2}>
      <Typography variant="h5" mb={2} fontWeight={700} color="primary.dark">
        HR Reports
      </Typography>
      <Typography color="text.secondary">
        (Demo placeholder) Here you can add charts, tables, and analytics for headcount, department staffing, leave reports, staff turnover, etc.
      </Typography>
    </Box>
  );
};

export default HRReports;
