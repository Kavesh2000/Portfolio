import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  {
    title: 'Staff Handbook',
    category: 'Policy',
    department: 'All',
    description: 'The official staff handbook.',
    file: '',
  },
];

const columns = [
  { field: 'title', headerName: 'Title' },
  { field: 'category', headerName: 'Category' },
  { field: 'department', headerName: 'Department' },
  { field: 'description', headerName: 'Description' },
  { field: 'file', headerName: 'File' },
];

const DocumentsAdmin = () => {
  const [data, setData] = useState(initialData);

  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => {
    const newData = [...data];
    newData[idx] = record;
    setData(newData);
  };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));

  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(
      editing || {
        title: '',
        category: '',
        department: '',
        description: '',
        file: '',
      }
    );
    const handleChange = (e) => {
      const { name, value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
    };
    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setForm((f) => ({ ...f, file: file.name }));
      }
    };
    const handleSubmit = (e) => {
      e.preventDefault();
      if (isEdit) {
        handleEdit(form, data.indexOf(editing));
      } else {
        handleAdd(form);
      }
      onClose();
    };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Title" name="title" value={form.title} onChange={handleChange} required fullWidth />
          <TextField label="Category" name="category" value={form.category} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <Button variant="contained" component="label">
            Upload File
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onChange={handleFileChange} />
          </Button>
          {form.file && <span>Selected: {form.file}</span>}
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Document'}</Button>
        </Box>
      </form>
    );
  };

  return (
    <AdminCrudTemplate
      title="Documents"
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

export default DocumentsAdmin;
