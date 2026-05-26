import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { employeeName: 'Jane Doe', position: 'Manager', reportsTo: 'CEO', department: 'ICT', onboardingTitle: 'Welcome', onboardingFile: '', description: 'Onboarding for new manager' },
];

const columns = [
  { field: 'employeeName', headerName: 'Employee Name' },
  { field: 'position', headerName: 'Position' },
  { field: 'reportsTo', headerName: 'Reports To' },
  { field: 'department', headerName: 'Department' },
  { field: 'onboardingTitle', headerName: 'Onboarding Title' },
  { field: 'onboardingFile', headerName: 'Onboarding Document/File' },
  { field: 'description', headerName: 'Description' },
];

const OrgChartOnboardingAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { employeeName: '', position: '', reportsTo: '', department: '', onboardingTitle: '', onboardingFile: '', description: '' });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleFileChange = (e) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, onboardingFile: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Employee Name" name="employeeName" value={form.employeeName} onChange={handleChange} required fullWidth />
          <TextField label="Position" name="position" value={form.position} onChange={handleChange} required fullWidth />
          <TextField label="Reports To" name="reportsTo" value={form.reportsTo} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Onboarding Title" name="onboardingTitle" value={form.onboardingTitle} onChange={handleChange} required fullWidth />
          <Button variant="contained" component="label">Upload File<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onChange={handleFileChange} /></Button>
          {form.onboardingFile && <span>Selected: {form.onboardingFile}</span>}
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Record'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Org Chart / Onboarding"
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

export default OrgChartOnboardingAdmin;
