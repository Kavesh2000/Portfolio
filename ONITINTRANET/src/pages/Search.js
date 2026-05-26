import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

const sampleResults = [
  { type: 'Announcement', title: 'Quarterly meeting on Friday' },
  { type: 'Policy', title: 'Remote Work Policy' },
  { type: 'Employee', title: 'Jane Doe' },
];

function Search() {
  const [query, setQuery] = React.useState('');
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">Search</Typography>
        <TextField
          label="Search intranet..."
          variant="outlined"
          fullWidth
          value={query}
          onChange={e => setQuery(e.target.value)}
          sx={{ mb: 2 }}
        />
        <List>
          {sampleResults
            .filter(r => r.title.toLowerCase().includes(query.toLowerCase()))
            .map((r, idx) => (
              <ListItem key={idx}>
                <ListItemText primary={r.title} secondary={r.type} />
              </ListItem>
            ))}
        </List>
      </CardContent>
    </Card>
  );
}

export default Search;
