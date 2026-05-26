import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

const departmentInfo = {
  'ICT': 'Handles all technology and IT infrastructure needs.',
  'Debt Collection': 'Responsible for managing and recovering outstanding debts.',
  'Operations': 'Oversees daily business operations and processes.',
  'Customer Service': 'Ensures excellent service and support for customers.',
  'Legal': 'Manages legal compliance and company contracts.',
  'Security': 'Maintains the safety and security of assets and personnel.',
  'Finance': 'Handles financial planning, reporting, and transactions.'
};

function DepartmentPage({ department }) {
  return (
    <Box sx={{ p: { xs: 1, sm: 3 } }}>
      <Typography variant="h4" gutterBottom>
        {department} Department
      </Typography>
      <Typography variant="subtitle1" gutterBottom>
        {departmentInfo[department] || 'Department information coming soon.'}
      </Typography>
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6">Department Announcements</Typography>
          <Typography variant="body2">No new announcements.</Typography>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6">Team Members</Typography>
          <Typography variant="body2">Sample: John Doe, Jane Smith</Typography>
        </CardContent>
      </Card>
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6">Documents & Resources</Typography>
          <Typography variant="body2">No documents uploaded yet.</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default DepartmentPage;
