const leaveModel = require('../models/leaveModel');
const employeeModel = require('../models/employeeModel');
const auditModel = require('../models/auditModel');
const { sendEmail } = require('../services/emailService');

async function getEmployees(req, res) {
  const employees = await employeeModel.getAllEmployees();
  return res.json({ employees });
}

async function getLeaves(req, res) {
  // HR sees all leaves except own
  const leaves = await leaveModel.getLeaveRequests({ excludeEmployeeId: req.session.user.employee_id });
  return res.json({ leaves });
}

async function updateLeaveStatus(req, res) {
  const { id } = req.params;
  const { action, comment } = req.body;
  console.log('HR decision', { id, action, comment });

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
    hr_status: status,
    hr_comment: comment || null,
  };

  // If HR rejects, set overall status rejected.
  if (status === 'Rejected') {
    updates.status = 'Rejected';
  }

  const updated = await leaveModel.updateLeaveRequestStatus(parseInt(id, 10), updates);

  // Send email to employee
  const employee = await employeeModel.findByEmployeeId(leave.employee_id);
  const subject = `Leave Request ${status}`;
  const text = `Your leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} has been ${status.toLowerCase()} by HR.${comment ? ` Reason: ${comment}` : ''}`;
  sendEmail(employee.email, subject, text);

  await auditModel.createAuditLog({
    user_id: req.session.user.id,
    employee_id: req.session.user.employee_id,
    user_name: req.session.user.name,
    role: req.session.user.role,
    action: `HR decision: ${status}`,
    details: `Leave #${id} for ${leave.employee_id} set to ${status} (comment=${comment || 'N/A'})`,
    ip_address: req.ip,
  });

  return res.json({ ok: true, leave: updated });
}

async function getDashboard(req, res) {
  const currentLeaves = await leaveModel.getCurrentLeaves();
  const leaves = await leaveModel.getLeaveRequests();
  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  return res.json({ currentLeaves, pendingRequests: pendingCount });
}

async function getAuditLogs(req, res) {
  const limit = parseInt(req.query.limit, 10) || 500;
  const offset = parseInt(req.query.offset, 10) || 0;
  const logs = await auditModel.getAuditLogs({ limit, offset });
  return res.json({ logs });
}

module.exports = {
  getEmployees,
  getLeaves,
  updateLeaveStatus,
  getDashboard,
  getAuditLogs,
};
