import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PublishIcon from '@mui/icons-material/Publish';
import UnpublishedIcon from '@mui/icons-material/Unpublished';

/**
 * Generic CRUD management template for admin modules.
 * Props:
 * - title: string
 * - columns: array of { field, headerName }
 * - data: array of objects
 * - onAdd, onEdit, onDelete, onPublish, onUnpublish: functions
 * - renderForm: (record, onChange, onSave, onCancel) => ReactNode
 */
const AdminCrudTemplate = ({
  title,
  columns,
  data,
  onAdd,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  renderForm,
  publishField = 'published',
}) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const handleAdd = () => {
    setEditing(null);
    setOpen(true);
  };
  const handleEdit = (row) => {
    setEditing(row);
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
    setEditing(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <h2>{title}</h2>
        <Button variant="contained" onClick={handleAdd}>Add New</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map(col => (
                <TableCell key={col.field}>{col.headerName}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, idx) => (
              <TableRow key={idx}>
                {columns.map(col => (
                  <TableCell key={col.field}>{row[col.field]}</TableCell>
                ))}
                <TableCell>
                  <IconButton onClick={() => handleEdit(row)}><EditIcon /></IconButton>
                  <IconButton color="error" onClick={() => onDelete(row)}><DeleteIcon /></IconButton>
                  {publishField in row && (
                    row[publishField] ? (
                      <IconButton color="primary" onClick={() => onUnpublish(row)} title="Unpublish"><UnpublishedIcon /></IconButton>
                    ) : (
                      <IconButton color="primary" onClick={() => onPublish(row)} title="Publish"><PublishIcon /></IconButton>
                    )
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit' : 'Add New'} {title}</DialogTitle>
        <DialogContent>
          {renderForm(editing, handleClose)}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminCrudTemplate;
