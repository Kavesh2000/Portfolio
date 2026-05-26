import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const employees = [
  { name: 'Jane Doe', department: 'ICT', email: 'jane.doe@maishamfb.com' },
  { name: 'John Smith', department: 'Finance', email: 'john.smith@maishamfb.com' },
  { name: 'Mary Johnson', department: 'Customer Service', email: 'mary.johnson@maishamfb.com' },
];

function Directory({ compact }) {
  return (
    <Card variant={compact ? 'outlined' : undefined} sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Employee Directory</Typography>
        <List>
          {employees.map((emp, idx) => (
            <ListItem key={idx}>
              <ListItemText
                primary={emp.name}
                secondary={`${emp.department} | ${emp.email}`}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default Directory;
