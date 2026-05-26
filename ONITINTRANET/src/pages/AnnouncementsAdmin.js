import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  // Example data
  {
    title: 'Company Policy Update',
    message: 'All staff must update their passwords.',
    date: '2026-05-14',
    target: 'All Staff',
    published: true,
  },
];

const columns = [
  { field: 'title', headerName: 'Title' },
  { field: 'message', headerName: 'Message' },
  { field: 'date', headerName: 'Date' },
  { field: 'target', headerName: 'Target' },
  { field: 'published', headerName: 'Published' },
];

const AnnouncementsAdmin = () => {
  const [data, setData] = useState(initialData);

  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => {
    const newData = [...data];
    newData[idx] = record;
    setData(newData);
  };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const handlePublish = (record) => {
    setData(data.map(r => r === record ? { ...r, published: true } : r));
  };
  const handleUnpublish = (record) => {
    setData(data.map(r => r === record ? { ...r, published: false } : r));
  };

  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(
      editing || {
        title: '',
        message: '',
        date: '',
        target: '',
        published: false,
      }
    );
    const handleChange = (e) => {
      const { name, value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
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
          <TextField label="Message" name="message" value={form.message} onChange={handleChange} required fullWidth multiline rows={3} />
          <TextField label="Date" name="date" value={form.date} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="Target" name="target" value={form.target} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Announcement'}</Button>
        </Box>
      </form>
    );
  };

  return (
    <AdminCrudTemplate
      title="Announcements"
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

export default AnnouncementsAdmin;
