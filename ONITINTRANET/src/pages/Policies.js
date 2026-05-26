import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const policies = [
  { name: 'Employee Handbook', link: '#' },
  { name: 'Code of Conduct', link: '#' },
  { name: 'Remote Work Policy', link: '#' },
];

function Policies() {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Policies & Documents</Typography>
        <List>
          {policies.map((p, idx) => (
            <ListItem button component="a" href={p.link} key={idx}>
              <ListItemText primary={p.name} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default Policies;
