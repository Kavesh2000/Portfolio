import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  { noticeTitle: 'Annual Leave Notice', description: 'Annual leave for all staff', startDate: '2026-06-01', endDate: '2026-06-10', target: 'All Staff', published: true },
];

const columns = [
  { field: 'noticeTitle', headerName: 'Notice Title' },
  { field: 'description', headerName: 'Description' },
  { field: 'startDate', headerName: 'Start Date' },
  { field: 'endDate', headerName: 'End Date' },
  { field: 'target', headerName: 'Department/All Staff' },
  { field: 'published', headerName: 'Published' },
];

const LeaveHRNoticesAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const handlePublish = (record) => setData(data.map(r => r === record ? { ...r, published: true } : r));
  const handleUnpublish = (record) => setData(data.map(r => r === record ? { ...r, published: false } : r));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || { noticeTitle: '', description: '', startDate: '', endDate: '', target: '', published: false });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Notice Title" name="noticeTitle" value={form.noticeTitle} onChange={handleChange} required fullWidth />
          <TextField label="Description" name="description" value={form.description} onChange={handleChange} required fullWidth multiline rows={2} />
          <TextField label="Start Date" name="startDate" value={form.startDate} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="End Date" name="endDate" value={form.endDate} onChange={handleChange} required fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="Department/All Staff" name="target" value={form.target} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Notice'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Leave/HR Notices"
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

export default LeaveHRNoticesAdmin;
