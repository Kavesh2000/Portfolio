import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const links = [
  { label: 'Company Policies', url: '/policies' },
  { label: 'IT Support', url: '/it-support' },
  { label: 'Employee Directory', url: '/directory' },
  { label: 'Events Calendar', url: '/events' },
  { label: 'Employee Onboarding', url: '/onboarding' },
  { label: 'Employee Clearance', url: '/clearance' },
];

function QuickLinks() {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Quick Links</Typography>
        <List>
          {links.map((link, idx) => (
            <ListItem button component="a" href={link.url} key={idx}>
              <ListItemText primary={link.label} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default QuickLinks;
