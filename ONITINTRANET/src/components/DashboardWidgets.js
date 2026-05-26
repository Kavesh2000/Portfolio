import React from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Announcements from './Announcements';
import QuickLinks from './QuickLinks';
import Events from './Events';
import Directory from './Directory';

function DashboardWidgets() {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6">Announcements</Typography>
            <Announcements compact />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6">Quick Links</Typography>
            <QuickLinks />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6">Upcoming Events</Typography>
            <Events compact />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6">Employee Directory</Typography>
            <Directory compact />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default DashboardWidgets;
