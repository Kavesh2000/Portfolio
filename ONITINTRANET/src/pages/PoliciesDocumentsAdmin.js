import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { documentTitle: 'Staff Policy', category: 'Policy', department: 'All', file: '', description: 'Staff policy document', published: true },
];

const columns = [
  { field: 'documentTitle', headerName: 'Document Title' },
  { field: 'category', headerName: 'Category' },
  { field: 'department', headerName: 'Department' },
  { field: 'file', headerName: 'File' },
  { field: 'description', headerName: 'Description' },
  { field: 'published', headerName: 'Published' },
];

const PoliciesDocumentsAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const handlePublish = (record) => setData(data.map(r => r === record ? { ...r, published: true } : r));
  const handleUnpublish = (record) => setData(data.map(r => r === record ? { ...r, published: false } : r));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { documentTitle: '', category: '', department: '', file: '', description: '', published: false });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleFileChange = (e) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, file: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Document Title" name="documentTitle" value={form.documentTitle} onChange={handleChange} required fullWidth />
          <TextField label="Category" name="category" value={form.category} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <Button variant="contained" component="label">Upload File<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onChange={handleFileChange} /></Button>
          {form.file && <span>Selected: {form.file}</span>}
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Document'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Policies/Documents"
      columns={columns}
      data={data}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      onPublish={handlePublish}
      onUnpublish={handleUnpublish}
      renderForm={renderForm}
      publishField="published"
    />
  );
};

export default PoliciesDocumentsAdmin;
