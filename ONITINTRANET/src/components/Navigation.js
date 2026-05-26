import React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import HomeIcon from '@mui/icons-material/Home';
import AnnouncementIcon from '@mui/icons-material/Announcement';
import PeopleIcon from '@mui/icons-material/People';
import PolicyIcon from '@mui/icons-material/Policy';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import EventIcon from '@mui/icons-material/Event';
import SearchIcon from '@mui/icons-material/Search';
import BusinessIcon from '@mui/icons-material/Business';
import { Link } from 'react-router-dom';

import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
const navItems = [
  { text: 'Home', icon: <HomeIcon />, path: '/' },
  { text: 'Announcements', icon: <AnnouncementIcon />, path: '/announcements' },
  { text: 'Directory', icon: <PeopleIcon />, path: '/directory' },
  { text: 'Policies', icon: <PolicyIcon />, path: '/policies' },
  { text: 'IT Support', icon: <SupportAgentIcon />, path: '/it-support' },
  { text: 'Events', icon: <EventIcon />, path: '/events' },
  { text: 'Search', icon: <SearchIcon />, path: '/search' },
  { text: 'Internal Chat', icon: <SupportAgentIcon />, path: '/chat' },
  { text: 'Admin', icon: <AdminPanelSettingsIcon />, path: '/admin' },
  { text: 'HR', icon: <PeopleIcon />, path: '/hr' },
];

function Navigation({ departments }) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <Box sx={{ flexGrow: 1, mb: 8 }}>
      <AppBar position="fixed" color="primary">
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            MAISHA MFB INTRANET
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
        }}
      >
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={Link} to={item.path} onClick={handleDrawerToggle}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
          <ListItem>
            <ListItemText primary="Departments" />
          </ListItem>
          {departments.map((dept) => (
            <ListItem key={dept} disablePadding>
              <ListItemButton
                component={Link}
                to={`/departments/${dept.toLowerCase().replace(/ /g, '-')}`}
                onClick={handleDrawerToggle}
              >
                <ListItemIcon><BusinessIcon /></ListItemIcon>
                <ListItemText primary={dept} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
      <Box
        sx={{
          width: 240,
          flexShrink: 0,
          display: { xs: 'none', sm: 'block' },
          position: 'fixed',
          height: '100vh',
          bgcolor: 'background.paper',
          borderRight: 1,
          borderColor: 'divider',
          zIndex: 1200,
        }}
      >
        <Toolbar />
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={Link} to={item.path}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
          <ListItem>
            <ListItemText primary="Departments" />
          </ListItem>
          {departments.map((dept) => (
            <ListItem key={dept} disablePadding>
              <ListItemButton
                component={Link}
                to={`/departments/${dept.toLowerCase().replace(/ /g, '-')}`}
              >
                <ListItemIcon><BusinessIcon /></ListItemIcon>
                <ListItemText primary={dept} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      {/* Main content will be rendered by App.js, so no margin here */}
    </Box>
  );
}

export default Navigation;
