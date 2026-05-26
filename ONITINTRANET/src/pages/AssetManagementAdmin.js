import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

const initialData = [
  {
    assetName: 'Laptop',
    assetTag: 'ICT-001',
    assignedTo: 'Jane Doe',
    department: 'ICT',
    status: 'Assigned',
    condition: 'Good',
    returnDate: '',
    notes: 'Dell Latitude 5420',
  },
];

const columns = [
  { field: 'assetName', headerName: 'Asset Name' },
  { field: 'assetTag', headerName: 'Asset Tag/Serial' },
  { field: 'assignedTo', headerName: 'Assigned To' },
  { field: 'department', headerName: 'Department' },
  { field: 'status', headerName: 'Status' },
  { field: 'condition', headerName: 'Condition' },
  { field: 'returnDate', headerName: 'Return Date' },
  { field: 'notes', headerName: 'Notes' },
];

const AssetManagementAdmin = () => {
  const [data, setData] = useState(initialData);
  const handleAdd = (record) => setData([...data, record]);
  const handleEdit = (record, idx) => { const newData = [...data]; newData[idx] = record; setData(newData); };
  const handleDelete = (record) => setData(data.filter((r) => r !== record));
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(editing || {
      assetName: '', assetTag: '', assignedTo: '', department: '', status: '', condition: '', returnDate: '', notes: ''
    });
    const handleChange = (e) => { const { name, value } = e.target; setForm((f) => ({ ...f, [name]: value })); };
    const handleSubmit = (e) => { e.preventDefault(); if (isEdit) { handleEdit(form, data.indexOf(editing)); } else { handleAdd(form); } onClose(); };
    return (
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Asset Name" name="assetName" value={form.assetName} onChange={handleChange} required fullWidth />
          <TextField label="Asset Tag/Serial" name="assetTag" value={form.assetTag} onChange={handleChange} required fullWidth />
          <TextField label="Assigned To" name="assignedTo" value={form.assignedTo} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <TextField label="Condition" name="condition" value={form.condition} onChange={handleChange} required fullWidth />
          <TextField label="Return Date" name="returnDate" value={form.returnDate} onChange={handleChange} fullWidth type="date" InputLabelProps={{ shrink: true }} />
          <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} fullWidth multiline rows={2} />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Asset'}</Button>
        </Box>
      </form>
    );
  };
  return (
    <AdminCrudTemplate
      title="Asset Management"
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

export default AssetManagementAdmin;
