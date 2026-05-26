const leaveModel = require('../models/leaveModel');
const employeeModel = require('../models/employeeModel');
const auditModel = require('../models/auditModel');
const { sendEmail } = require('../services/emailService');

async function getIctEmployees(req, res) {
  const employees = await employeeModel.getEmployeesByDepartment('ICT');
  return res.json({ employees });
}

async function getLeaves(req, res) {
  const leaves = await leaveModel.getLeaveRequests({ department: 'ICT', excludeEmployeeId: req.session.user.employee_id });
  return res.json({ leaves });
}

async function updateLeaveStatus(req, res) {
  const { id } = req.params;
  const { action, comment } = req.body;
  console.log('HOD decision', { id, action, comment });

  const leave = await leaveModel.getLeaveRequestById(parseInt(id, 10));
  if (!leave) {
    return res.status(404).json({ error: 'Leave request not found' });
  }

  // Only allow HOD to act on ICT employees
  if (leave.department !== 'ICT') {
    return res.status(403).json({ error: 'Only ICT leave requests can be approved by HOD.' });
  }

  const status = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : null;
  if (!status) {
    return res.status(400).json({ error: 'Action must be approve or reject' });
  }

  if (action === 'reject' && (!comment || !comment.trim())) {
    return res.status(400).json({ error: 'Rejection reason is required' });
  }

  const updates = {
    hod_status: status,
    hod_comment: comment || null,
  };

  if (status === 'Rejected') {
    updates.status = 'Rejected';
  }

  const updated = await leaveModel.updateLeaveRequestStatus(parseInt(id, 10), updates);

  // Send email to employee
  const employee = await employeeModel.findByEmployeeId(leave.employee_id);
  const subject = `Leave Request ${status}`;
  const text = `Your leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} has been ${status.toLowerCase()} by HOD.${comment ? ` Reason: ${comment}` : ''}`;
  sendEmail(employee.email, subject, text);

  await auditModel.createAuditLog({
    user_id: req.session.user.id,
    employee_id: req.session.user.employee_id,
    user_name: req.session.user.name,
    role: req.session.user.role,
    action: `HOD decision: ${status}`,
    details: `Leave #${id} for ${leave.employee_id} set to ${status} (comment=${comment || 'N/A'})`,
    ip_address: req.ip,
  });

  return res.json({ ok: true, leave: updated });
}

async function getDashboard(req, res) {
  const currentLeaves = await leaveModel.getCurrentLeaves();
  const leaves = await leaveModel.getLeaveRequests({ department: 'ICT' });
  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  return res.json({ currentLeaves, pendingRequests: pendingCount });
}

module.exports = {
  getIctEmployees,
  getLeaves,
  updateLeaveStatus,
  getDashboard,
};
