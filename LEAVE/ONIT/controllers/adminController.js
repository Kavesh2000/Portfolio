const bcrypt = require('bcryptjs');
const employeeModel = require('../models/employeeModel');
const leaveModel = require('../models/leaveModel');
const auditModel = require('../models/auditModel');
const passwordResetModel = require('../models/passwordResetModel');
const { sendEmail } = require('../services/emailService');

async function getEmployees(req, res) {
  const employees = await employeeModel.getAllEmployees();
  return res.json({ employees });
}

async function addEmployee(req, res) {
  const {
    employee_id,
    name,
    national_id,
    phone,
    gender,
    department,
    role,
    email,
    password,
    reporting_to,
    leave_balance_annual,
    leave_balance_sick,
    leave_balance_maternity,
    leave_balance_paternity,
  } = req.body;

  if (!employee_id || !name || !role) {
    return res.status(400).json({ error: 'employee_id, name and role are required' });
  }

  const existing = await employeeModel.findByEmployeeId(employee_id);
  if (existing) {
    return res.status(400).json({ error: 'Employee ID already exists' });
  }

  const hashedPassword = await bcrypt.hash(password || 'Password123!', 10);

  await employeeModel.createEmployee({
    employee_id,
    name,
    national_id,
    phone,
    gender,
    department,
    role,
    email,
    password: hashedPassword,
    reporting_to,
    leave_balance_annual: leave_balance_annual || 18,
    leave_balance_sick: leave_balance_sick || 10,
    leave_balance_maternity: leave_balance_maternity || 90,
    leave_balance_paternity: leave_balance_paternity || 14,
  });

  return res.json({ ok: true });
}

async function editEmployee(req, res) {
  const { id } = req.params;
  const updates = req.body;

  if (updates.password) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }

  const updated = await employeeModel.updateEmployee(parseInt(id, 10), updates);
  return res.json({ ok: true, employee: updated });
}

async function resetPassword(req, res) {
  const { id } = req.params;

  const employee = await employeeModel.findById(parseInt(id, 10));
  if (!employee || !employee.email) {
    return res.status(404).json({ error: 'Employee not found or has no email' });
  }

  // Generate reset token
  const token = await passwordResetModel.createResetToken(employee.email);
  // Get the base URL from environment variable or construct from request
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  const resetLink = `${baseUrl}/reset-password.html?token=${token}`;

  // Send email with reset link
  const subject = 'Password Reset Request';
  const text = `
Hello ${employee.name},

An administrator has requested a password reset for your account. 
Click the link below to set a new password:

${resetLink}

This link will expire in 1 hour.

If you did not request this, please contact your administrator.

Regards,
Leave Management System
  `;

  // Send email (logs to console in development)
  await sendEmail(employee.email, subject, text);
  
  return res.json({ ok: true, message: 'Password reset link sent to employee email' });
}

async function setLeaveBalances(req, res) {
  const { id } = req.params;
  const {
    leave_balance_annual,
    leave_balance_sick,
    leave_balance_maternity,
    leave_balance_paternity,
  } = req.body;

  const updated = await employeeModel.updateEmployee(parseInt(id, 10), {
    leave_balance_annual,
    leave_balance_sick,
    leave_balance_maternity,
    leave_balance_paternity,
  });

  return res.json({ ok: true, employee: updated });
}

async function getAllLeaves(req, res) {
  const leaves = await leaveModel.getLeaveRequests({ excludeEmployeeId: req.session.user.employee_id });
  return res.json({ leaves });
}

async function updateLeaveStatus(req, res) {
  const { id } = req.params;
  const { action, comment } = req.body;
  console.log('Admin decision', { id, action, comment });
  const user = req.session.user;

  const leave = await leaveModel.getLeaveRequestById(parseInt(id, 10));
  if (!leave) {
    return res.status(404).json({ error: 'Leave request not found' });
  }

  const status = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : null;
  if (!status) {
    return res.status(400).json({ error: 'Action must be approve or reject' });
  }

  if (action === 'reject' && (!comment || !comment.trim())) {
    return res.status(400).json({ error: 'Rejection reason is required' });
  }

  const updates = {
    admin_status: status,
    admin_comment: comment || null,
  };

  // Admin cannot approve before HR/HOD approval (depending on the department)
  if (status === 'Approved') {
    const isIct = leave.department === 'ICT';
    const hrApproved = leave.hr_status === 'Approved';
    const hodApproved = leave.hod_status === 'Approved';

    if (isIct) {
      if (!hrApproved && !hodApproved) {
        return res.status(400).json({ error: 'ICT leave must be approved by HR or HOD before Admin can approve.' });
      }
    } else {
      if (!hrApproved) {
        return res.status(400).json({ error: 'Leave must be approved by HR before Admin can approve.' });
      }
    }

    // Prevent deduction/approval if already rejected by HR/HOD
    if (leave.status === 'Rejected') {
      return res.status(400).json({ error: 'Cannot approve a leave request that has been rejected.' });
    }
  }

  // Determine final status - only finalize when admin acts
  updates.status = status;

  const shouldDeduct = status === 'Approved' && leave.status !== 'Approved';

  const updated = await leaveModel.updateLeaveRequestStatus(parseInt(id, 10), updates);

  if (shouldDeduct) {
    // Use the stored total_days instead of recalculating
    await employeeModel.deductLeaveBalance(leave.employee_id, leave.leave_type, leave.total_days);
  }

  // Send email to employee
  const employee = await employeeModel.findByEmployeeId(leave.employee_id);
  const subject = `Leave Request ${status}`;
  const text = `Your leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} has been ${status.toLowerCase()} by Admin.${comment ? ` Reason: ${comment}` : ''}`;
  sendEmail(employee.email, subject, text);

  await auditModel.createAuditLog({
    user_id: req.session.user.id,
    employee_id: req.session.user.employee_id,
    user_name: req.session.user.name,
    role: req.session.user.role,
    action: `Admin decision: ${status}`,
    details: `Leave #${id} for ${leave.employee_id} set to ${status} (comment=${comment || 'N/A'})`,
    ip_address: req.ip,
  });

  return res.json({ ok: true, leave: updated });
}

async function deleteEmployee(req, res) {
  const { id } = req.params;
  await employeeModel.deleteEmployee(parseInt(id, 10));
  return res.json({ message: 'Employee deleted successfully' });
}

async function getDashboard(req, res) {
  const currentLeaves = await leaveModel.getCurrentLeaves();
  const totalEmployees = (await employeeModel.getAllEmployees()).length;
  const leaves = await leaveModel.getLeaveRequests();
  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  return res.json({ currentLeaves, totalEmployees, pendingRequests: pendingCount });
}

async function getInvalidLeaves(req, res) {
  try {
    const invalidLeaves = await leaveModel.getInvalidLeaves();
    return res.json({ invalidLeaves, count: invalidLeaves.length });
  } catch (err) {
    console.error('Error getting invalid leaves:', err);
    return res.status(500).json({ error: 'Failed to get invalid leaves' });
  }
}

async function getAuditLogs(req, res) {
  const limit = parseInt(req.query.limit, 10) || 500;
  const offset = parseInt(req.query.offset, 10) || 0;
  const logs = await auditModel.getAuditLogs({ limit, offset });
  return res.json({ logs });
}

async function deleteInvalidLeaves(req, res) {
  try {
    const deletedCount = await leaveModel.deleteInvalidLeaves();
    return res.json({ 
      ok: true, 
      message: `Deleted ${deletedCount} invalid leave requests`,
      deleted: deletedCount 
    });
  } catch (err) {
    console.error('Error deleting invalid leaves:', err);
    return res.status(500).json({ error: 'Failed to delete invalid leaves' });
  }
}

module.exports = {
  getEmployees,
  addEmployee,
  editEmployee,
  resetPassword,
  setLeaveBalances,
  getAllLeaves,
  updateLeaveStatus,
  getDashboard,
  deleteEmployee,
  getInvalidLeaves,
  deleteInvalidLeaves,
  getAuditLogs,
};
