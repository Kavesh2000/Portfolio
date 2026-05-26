
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import { styled, keyframes } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import WorkIcon from '@mui/icons-material/Work';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import PolicyIcon from '@mui/icons-material/Policy';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DevicesIcon from '@mui/icons-material/Devices';

const tabData = [
  { label: 'Employee Records', icon: <PersonIcon /> },
  { label: 'Sensitive Data', icon: <LockIcon /> },
  { label: 'Recruitment', icon: <WorkIcon /> },
  { label: 'Onboarding', icon: <AssignmentIcon /> },
  { label: 'Staff Exit / Clearance', icon: <ExitToAppIcon /> },
  { label: 'HR Policies & Confidential Documents', icon: <PolicyIcon /> },
  { label: 'Performance Management', icon: <TrendingUpIcon /> },
  { label: 'Asset Management', icon: <DevicesIcon /> },
];


const glassAnim = keyframes`
  from { opacity: 0; transform: translateY(40px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const GradientBackground = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  background: 'linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-start',
  padding: theme.spacing(6, 2, 2, 2),
}));

const GlassCard = styled(Paper)(({ theme }) => ({
  maxWidth: 750,
  width: '100%',
  borderRadius: theme.spacing(4),
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
  padding: theme.spacing(5, 4),
  background: 'rgba(255,255,255,0.7)',
  backdropFilter: 'blur(16px) saturate(180%)',
  border: '1px solid rgba(255,255,255,0.3)',
  animation: `${glassAnim} 0.7s cubic-bezier(.4,1.4,.6,1)`,
}));

const HR = () => {
  const [tab, setTab] = useState(0);
  const handleChange = (e, newValue) => setTab(newValue);
  return (
    <GradientBackground>
      <GlassCard elevation={6}>
        <Typography
          variant="h3"
          fontWeight={900}
          color="primary"
          align="center"
          mb={4}
          letterSpacing={2}
          sx={{ textShadow: '0 2px 12px #c7d2fe' }}
        >
          HR Dashboard
        </Typography>
        <Tabs
          value={tab}
          onChange={handleChange}
          aria-label="HR Dashboard"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 4, borderRadius: 3, background: 'rgba(241,245,249,0.7)', boxShadow: 2 }}
          TabIndicatorProps={{ style: { height: 5, borderRadius: 3, background: '#6366f1' } }}
        >
          {tabData.map(({ label, icon }) => (
            <Tab
              key={label}
              icon={icon}
              iconPosition="start"
              label={<span style={{ fontWeight: 700, fontSize: 17 }}>{label}</span>}
              sx={{ minHeight: 56, px: 3, mx: 0.5, borderRadius: 2, transition: 'background 0.2s', '&.Mui-selected': { background: '#e0e7ff' } }}
            />
          ))}
        </Tabs>
        <Box p={3}>
          <Typography variant="h5" mb={2} fontWeight={800} color="primary.dark" letterSpacing={1.2} sx={{ textShadow: '0 1px 6px #e0e7ff' }}>
            {tabData[tab].label}
          </Typography>
          <Typography color="text.secondary" fontSize={19}>
            (Placeholder) {tabData[tab].label} module coming soon.
          </Typography>
        </Box>
      </GlassCard>
    </GradientBackground>
  );
};

export default HR;
