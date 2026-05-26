import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { linkTitle: 'Company Portal', url: 'https://portal.maishamfb.com', category: 'Internal', icon: '🔗', status: 'Active' },
];

const columns = [
  { field: 'linkTitle', headerName: 'Link Title' },
  { field: 'url', headerName: 'URL' },
  { field: 'category', headerName: 'Category' },
  { field: 'icon', headerName: 'Icon' },
  { field: 'status', headerName: 'Status' },
];

const QuickLinksAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { linkTitle: '', url: '', category: '', icon: '', status: 'Active' });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Link Title" name="linkTitle" value={form.linkTitle} onChange={handleChange} required fullWidth />
          <TextField label="URL" name="url" value={form.url} onChange={handleChange} required fullWidth type="url" />
          <TextField label="Category" name="category" value={form.category} onChange={handleChange} required fullWidth />
          <TextField label="Icon" name="icon" value={form.icon} onChange={handleChange} fullWidth />
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Link'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Quick Links"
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

export default QuickLinksAdmin;
