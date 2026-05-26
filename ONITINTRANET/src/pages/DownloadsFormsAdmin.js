import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { formTitle: 'Leave Application', category: 'HR', file: '', description: 'Form for leave application', status: 'Active' },
];

const columns = [
  { field: 'formTitle', headerName: 'Form Title' },
  { field: 'category', headerName: 'Category' },
  { field: 'file', headerName: 'File' },
  { field: 'description', headerName: 'Description' },
  { field: 'status', headerName: 'Status' },
];

const DownloadsFormsAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { formTitle: '', category: '', file: '', description: '', status: 'Active' });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleFileChange = (e) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, file: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Form Title" name="formTitle" value={form.formTitle} onChange={handleChange} required fullWidth />
          <TextField label="Category" name="category" value={form.category} onChange={handleChange} required fullWidth />
          <Button variant="contained" component="label">Upload File<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onChange={handleFileChange} /></Button>
          {form.file && <span>Selected: {form.file}</span>}
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Form'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Downloads/Forms"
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

export default DownloadsFormsAdmin;
