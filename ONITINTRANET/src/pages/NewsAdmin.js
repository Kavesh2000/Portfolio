import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { newsTitle: 'New Branch Opened', content: 'We have opened a new branch in Lagos.', image: '', date: '2026-05-14', author: 'Admin', published: true },
];

const columns = [
  { field: 'newsTitle', headerName: 'News Title' },
  { field: 'content', headerName: 'Content' },
  { field: 'image', headerName: 'Image' },
  { field: 'date', headerName: 'Date' },
  { field: 'author', headerName: 'Author' },
  { field: 'published', headerName: 'Published' },
];

const NewsAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const handlePublish = (record) => setData(data.map(r => r === record ? { ...r, published: true } : r));
  const handleUnpublish = (record) => setData(data.map(r => r === record ? { ...r, published: false } : r));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { newsTitle: '', content: '', image: '', date: '', author: '', published: false });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleImageChange = (e) => { const file = e.target.files[0]; if (file) { setForm((f) => ({ ...f, image: file.name })); } };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="News Title" name="newsTitle" value={form.newsTitle} onChange={handleChange} required fullWidth />
          <TextField label="Content" name="content" value={form.content} onChange={handleChange} required fullWidth multiline rows={3} />
          <Button variant="contained" component="label">Upload Image<input type="file" accept="image/*" hidden onChange={handleImageChange} /></Button>
          {form.image && <span>Selected: {form.image}</span>}
          <TextField label="Date" name="date" value={form.date} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="Author" name="author" value={form.author} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add News'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="News"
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

export default NewsAdmin;
