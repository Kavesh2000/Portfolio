import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const events = [
  { name: 'Quarterly Meeting', date: '2026-04-22' },
  { name: 'Team Building', date: '2026-05-10' },
  { name: 'Compliance Training', date: '2026-05-15' },
];

function Events({ compact }) {
  return (
    <Card variant={compact ? 'outlined' : undefined} sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Events</Typography>
        <List>
          {events.map((e, idx) => (
            <ListItem key={idx}>
              <ListItemText primary={e.name} secondary={e.date} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default Events;
