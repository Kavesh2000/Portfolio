import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  {
    fullName: 'Jane Doe',
    department: 'ICT',
    jobTitle: 'IT Manager',
    startDate: '2026-05-01',
    contract: 'Contract.pdf',
    offerLetter: 'OfferLetter.pdf',
    uploadedId: 'IDCard.pdf',
    employeeDocuments: 'OtherDocs.zip',
  },
];

const columns = [
  { field: 'fullName', headerName: 'Full Name' },
  { field: 'department', headerName: 'Department' },
  { field: 'jobTitle', headerName: 'Job Title' },
  { field: 'startDate', headerName: 'Start Date' },
  { field: 'contract', headerName: 'Contract' },
  { field: 'offerLetter', headerName: 'Offer Letter' },
  { field: 'uploadedId', headerName: 'Uploaded ID' },
  { field: 'employeeDocuments', headerName: 'Employee Documents' },
];

const OnboardingAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || {
      fullName: '', department: '', jobTitle: '', startDate: '', contract: '', offerLetter: '', uploadedId: '', employeeDocuments: ''
    });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleFileChange = (e, field) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, [field]: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Job Title" name="jobTitle" value={form.jobTitle} onChange={handleChange} required fullWidth />
          <TextField label="Start Date" name="startDate" value={form.startDate} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <Button variant="contained" component="label">Upload Contract<input type="file" hidden onChange={e => handleFileChange(e, 'contract')} /></Button>
          {form.contract && <span>Selected: {form.contract}</span>}
          <Button variant="contained" component="label">Upload Offer Letter<input type="file" hidden onChange={e => handleFileChange(e, 'offerLetter')} /></Button>
          {form.offerLetter && <span>Selected: {form.offerLetter}</span>}
          <Button variant="contained" component="label">Upload ID<input type="file" hidden onChange={e => handleFileChange(e, 'uploadedId')} /></Button>
          {form.uploadedId && <span>Selected: {form.uploadedId}</span>}
          <Button variant="contained" component="label">Upload Employee Documents<input type="file" hidden onChange={e => handleFileChange(e, 'employeeDocuments')} /></Button>
          {form.employeeDocuments && <span>Selected: {form.employeeDocuments}</span>}
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Onboarding'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Employee Onboarding"
      columns={columns}
      data={data}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      renderForm={renderForm}
    />
  );
};

export default OnboardingAdmin;
