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
    nationalId: '12345678',
    kraPin: 'A123456789B',
    nssf: 'NSSF123456',
    nhif: 'NHIF123456',
    employmentStatus: 'Permanent',
    salaryScale: 'Scale 5',
    emergencyContact: 'John Doe - 08012345678',
    documents: 'Contract.pdf',
  },
];

const columns = [
  { field: 'fullName', headerName: 'Full Name' },
  { field: 'department', headerName: 'Department' },
  { field: 'jobTitle', headerName: 'Job Title' },
  { field: 'nationalId', headerName: 'National ID' },
  { field: 'kraPin', headerName: 'KRA PIN' },
  { field: 'nssf', headerName: 'NSSF' },
  { field: 'nhif', headerName: 'NHIF' },
  { field: 'employmentStatus', headerName: 'Employment Status' },
  { field: 'salaryScale', headerName: 'Salary Scale' },
  { field: 'emergencyContact', headerName: 'Emergency Contact' },
  { field: 'documents', headerName: 'Documents' },
];

const HRAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || {
      fullName: '', department: '', jobTitle: '', nationalId: '', kraPin: '', nssf: '', nhif: '', employmentStatus: '', salaryScale: '', emergencyContact: '', documents: ''
    });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleFileChange = (e) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, documents: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Job Title" name="jobTitle" value={form.jobTitle} onChange={handleChange} required fullWidth />
          <TextField label="National ID" name="nationalId" value={form.nationalId} onChange={handleChange} required fullWidth />
          <TextField label="KRA PIN" name="kraPin" value={form.kraPin} onChange={handleChange} required fullWidth />
          <TextField label="NSSF" name="nssf" value={form.nssf} onChange={handleChange} required fullWidth />
          <TextField label="NHIF" name="nhif" value={form.nhif} onChange={handleChange} required fullWidth />
          <TextField label="Employment Status" name="employmentStatus" value={form.employmentStatus} onChange={handleChange} required fullWidth />
          <TextField label="Salary Scale" name="salaryScale" value={form.salaryScale} onChange={handleChange} required fullWidth />
          <TextField label="Emergency Contact" name="emergencyContact" value={form.emergencyContact} onChange={handleChange} required fullWidth />
          <Button variant="contained" component="label">Upload Document<input type="file" hidden onChange={handleFileChange} /></Button>
          {form.documents && <span>Selected: {form.documents}</span>}
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Record'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="HR Employee Records"
      columns={columns}
      data={data}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      renderForm={renderForm}
      publishField={null}
    />
  );
};

export default HRAdmin;
