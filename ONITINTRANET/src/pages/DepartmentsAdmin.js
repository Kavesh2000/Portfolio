import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { departmentName: 'ICT', departmentHead: 'Jane Doe', email: 'ict@maishamfb.com', phone: '08012345678', description: 'Handles IT operations', status: 'Active' },
];

const columns = [
  { field: 'departmentName', headerName: 'Department Name' },
  { field: 'departmentHead', headerName: 'Department Head' },
  { field: 'email', headerName: 'Email' },
  { field: 'phone', headerName: 'Phone' },
  { field: 'description', headerName: 'Description' },
  { field: 'status', headerName: 'Status' },
];

const DepartmentsAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { departmentName: '', departmentHead: '', email: '', phone: '', description: '', status: 'Active' });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Department Name" name="departmentName" value={form.departmentName} onChange={handleChange} required fullWidth />
          <TextField label="Department Head" name="departmentHead" value={form.departmentHead} onChange={handleChange} required fullWidth />
          <TextField label="Email" name="email" value={form.email} onChange={handleChange} required fullWidth type="email" />
          <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} required fullWidth />
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth />
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Department'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Departments"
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

export default DepartmentsAdmin;
