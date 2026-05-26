import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const sampleAnnouncements = [
  { title: 'Welcome to the new intranet!', date: '2026-04-20' },
  { title: 'Quarterly meeting on Friday', date: '2026-04-22' },
  { title: 'Policy update: Remote Work', date: '2026-04-18' },
];

function Announcements({ compact }) {
  return (
    <Card variant={compact ? 'outlined' : undefined} sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Announcements</Typography>
        <List>
          {sampleAnnouncements.map((a, idx) => (
            <ListItem key={idx}>
              <ListItemText
                primary={a.title}
                secondary={a.date}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default Announcements;
