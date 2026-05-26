import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Avatar from '@mui/material/Avatar';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const steps = ['Employee Info', 'Manager Approval', 'IT Clearance', 'HR Finalization', 'Complete'];

const initialForm = {
  name: '',
  department: '',
  exitDate: '',
  handover: false,
  equipmentReturn: false,
  exitInterview: false,
  clearanceApprover: '',
};

export default function ClearancePage() {
  const [form, setForm] = useState(initialForm);
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      setCompleted(true);
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  return (
    <Box maxWidth={500} mx="auto" mt={4}>
      <Card variant="outlined" sx={{ borderRadius: 4, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" mb={2} fontWeight={700} color="primary.dark">
            Employee Clearance
          </Typography>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          {completed ? (
            <Box textAlign="center" py={4}>
              <Avatar sx={{ bgcolor: 'success.main', width: 64, height: 64, mx: 'auto', mb: 2 }}>
                <CheckCircleIcon fontSize="large" />
              </Avatar>
              <Typography variant="h6" color="success.main">Clearance Complete!</Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                All steps have been approved and clearance is finished.
              </Typography>
            </Box>
          ) : (
            <Box component="form" autoComplete="off">
              {activeStep === 0 && (
                <>
                  <TextField fullWidth label="Name" name="name" value={form.name} onChange={handleChange} margin="normal" required />
                  <TextField fullWidth label="Department" name="department" value={form.department} onChange={handleChange} margin="normal" required />
                  <TextField fullWidth label="Exit Date" name="exitDate" type="date" value={form.exitDate} onChange={handleChange} margin="normal" InputLabelProps={{ shrink: true }} required />
                </>
              )}
              {activeStep === 1 && (
                <>
                  <FormControlLabel control={<Checkbox checked={form.handover} onChange={handleChange} name="handover" />} label="Handover Completed" />
                  <TextField fullWidth label="Manager Comments" name="managerComments" margin="normal" multiline minRows={2} />
                </>
              )}
              {activeStep === 2 && (
                <>
                  <FormControlLabel control={<Checkbox checked={form.equipmentReturn} onChange={handleChange} name="equipmentReturn" />} label="Equipment Returned" />
                  <TextField fullWidth label="IT Comments" name="itComments" margin="normal" multiline minRows={2} />
                </>
              )}
              {activeStep === 3 && (
                <>
                  <FormControlLabel control={<Checkbox checked={form.exitInterview} onChange={handleChange} name="exitInterview" />} label="Exit Interview Done" />
                  <TextField fullWidth label="Clearance Approver" name="clearanceApprover" value={form.clearanceApprover} onChange={handleChange} margin="normal" />
                  <TextField fullWidth label="HR Comments" name="hrComments" margin="normal" multiline minRows={2} />
                </>
              )}
              <Box mt={3} display="flex" justifyContent="space-between">
                <Button disabled={activeStep === 0} onClick={handleBack} variant="outlined">Back</Button>
                <Button variant="contained" onClick={handleNext} color={activeStep === steps.length - 1 ? 'success' : 'primary'}>
                  {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
