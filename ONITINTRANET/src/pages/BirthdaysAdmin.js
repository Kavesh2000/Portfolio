import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';

const initialData = [
  { employeeName: 'Jane Doe', department: 'ICT', birthdayDate: '1990-05-14', photo: '', status: 'Active' },
];

const columns = [
  { field: 'employeeName', headerName: 'Employee Name' },
  { field: 'department', headerName: 'Department' },
  { field: 'birthdayDate', headerName: 'Birthday Date' },
  { field: 'photo', headerName: 'Photo' },
  { field: 'status', headerName: 'Status' },
];

const BirthdaysAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { employeeName: '', department: '', birthdayDate: '', photo: '', status: 'Active' });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handlePhotoChange = (e) => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onload = (ev) => { setForm((f) => ({ ...f, photo: ev.target.result })); }; reader.readAsDataURL(file); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Employee Name" name="employeeName" value={form.employeeName} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Birthday Date" name="birthdayDate" value={form.birthdayDate} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <Button variant="contained" component="label">Upload Photo<input type="file" accept="image/*" hidden onChange={handlePhotoChange} /></Button>
          {form.photo && <Avatar src={form.photo} alt="Profile" />}
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Birthday'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Birthdays"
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

export default BirthdaysAdmin;
