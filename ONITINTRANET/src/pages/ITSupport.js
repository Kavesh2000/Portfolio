import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const tickets = [
  { subject: 'Cannot access VPN', status: 'Open' },
  { subject: 'Email not syncing', status: 'Closed' },
];

function ITSupport() {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">IT Support / Helpdesk</Typography>
        <List>
          {tickets.map((t, idx) => (
            <ListItem key={idx}>
              <ListItemText primary={t.subject} secondary={`Status: ${t.status}`} />
            </ListItem>
          ))}
        </List>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Need help? Email <a href="mailto:itsupport@onitmfb.com">itsupport@onitmfb.com</a>
        </Typography>
      </CardContent>
    </Card>
  );
}

export default ITSupport;
