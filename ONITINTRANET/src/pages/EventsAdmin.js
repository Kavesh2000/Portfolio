import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  {
    name: 'Annual General Meeting',
    date: '2026-06-01',
    time: '10:00',
    venue: 'Main Hall',
    description: 'Company-wide annual meeting.',
    published: true,
  },
];

const columns = [
  { field: 'name', headerName: 'Event Name' },
  { field: 'date', headerName: 'Date' },
  { field: 'time', headerName: 'Time' },
  { field: 'venue', headerName: 'Venue' },
  { field: 'description', headerName: 'Description' },
  { field: 'published', headerName: 'Published' },
];

const EventsAdmin = () => {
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
        name: '',
        date: '',
        time: '',
        venue: '',
        description: '',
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
          <TextField label="Event Name" name="name" value={form.name} onChange={handleChange} required fullWidth />
          <TextField label="Date" name="date" value={form.date} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="Time" name="time" value={form.time} onChange={handleChange} required fullWidth type="time" InputLabelProps={{ shrink: true }} />
          <TextField label="Venue" name="venue" value={form.venue} onChange={handleChange} required fullWidth />
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Event'}</Button>
        </Box>
      </form>
    );
  };

  return (
    <AdminCrudTemplate
      title="Events"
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

export default EventsAdmin;
