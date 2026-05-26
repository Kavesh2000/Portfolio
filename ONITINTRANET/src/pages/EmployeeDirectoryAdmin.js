import React, { useState } from 'react';
import AdminCrudTemplate from '../components/AdminCrudTemplate';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';

const initialData = [
  // Example data
  {
    fullName: 'Jane Doe',
    department: 'ICT',
    jobTitle: 'IT Manager',
    email: 'jane.doe@maishamfb.com',
    phone: '08012345678',
    profilePhoto: '',
    status: 'Active',
  },
];

const columns = [
  { field: 'fullName', headerName: 'Full Name' },
  { field: 'department', headerName: 'Department' },
  { field: 'jobTitle', headerName: 'Job Title' },
  { field: 'email', headerName: 'Email' },
  { field: 'phone', headerName: 'Phone' },
  { field: 'status', headerName: 'Status' },
];

const EmployeeDirectoryAdmin = () => {
  const [data, setData] = useState(initialData);

  const handleAdd = (record) => {
    setData([...data, record]);
  };
  const handleEdit = (record, idx) => {
    const newData = [...data];
    newData[idx] = record;
    setData(newData);
  };
  const handleDelete = (record) => {
    setData(data.filter((r) => r !== record));
  };

  // Form for add/edit
  const renderForm = (editing, onClose) => {
    const isEdit = !!editing;
    const [form, setForm] = useState(
      editing || {
        fullName: '',
        department: '',
        jobTitle: '',
        email: '',
        phone: '',
        profilePhoto: '',
        status: 'Active',
      }
    );
    const handleChange = (e) => {
      const { name, value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
    };
    const handlePhotoChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setForm((f) => ({ ...f, profilePhoto: ev.target.result }));
        };
        reader.readAsDataURL(file);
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
          <TextField label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} required fullWidth />
          <TextField label="Department" name="department" value={form.department} onChange={handleChange} required fullWidth />
          <TextField label="Job Title" name="jobTitle" value={form.jobTitle} onChange={handleChange} required fullWidth />
          <TextField label="Email" name="email" value={form.email} onChange={handleChange} required fullWidth type="email" />
          <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} required fullWidth />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button variant="contained" component="label">
              Upload Photo
              <input type="file" accept="image/*" hidden onChange={handlePhotoChange} />
            </Button>
            {form.profilePhoto && <Avatar src={form.profilePhoto} alt="Profile" />}
          </Box>
          <TextField label="Status" name="status" value={form.status} onChange={handleChange} required fullWidth />
          <Button type="submit" variant="contained">{isEdit ? 'Save Changes' : 'Add Employee'}</Button>
        </Box>
      </form>
    );
  };

  return (
    <AdminCrudTemplate
      title="Employee Directory"
      columns={columns}
      data={data}
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      renderForm={renderForm}
      publishField={null} // No publish/unpublish for directory
    />
  );
};

export default EmployeeDirectoryAdmin;
