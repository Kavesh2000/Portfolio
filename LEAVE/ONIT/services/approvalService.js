const crypto = require('crypto');
const leaveModel = require('../models/leaveModel');
const employeeModel = require('../models/employeeModel');
const { sendEmail } = require('../services/emailService');

// In-memory token store (replace with DB in production)
const approvalTokens = {};

// Generate and send approval/rejection links to HR/Admin
async function sendApprovalEmail(leave, recipient, role) {
  const token = crypto.randomBytes(32).toString('hex');
  approvalTokens[token] = {
    leaveId: leave.id,
    actionBy: role,
    created: Date.now(),
    recipientEmail: recipient.email
  };
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const approveUrl = `${baseUrl}/api/leave/approve?token=${token}&action=approve`;
  const rejectUrl = `${baseUrl}/api/leave/approve?token=${token}&action=reject`;
  const html = `
    <p>Leave request for <b>${leave.leave_type}</b> from <b>${leave.start_date}</b> to <b>${leave.end_date}</b> by <b>${leave.name}</b> (${leave.employee_id}) requires your approval.</p>
    <p>
      <a href="${approveUrl}" style="padding:10px 20px;background:#4caf50;color:#fff;text-decoration:none;">Approve</a>
      &nbsp;
      <a href="${rejectUrl}" style="padding:10px 20px;background:#f44336;color:#fff;text-decoration:none;">Reject</a>
    </p>
    <small>If you cannot click the buttons, copy and paste these links into your browser:</small><br>
    Approve: <a href="${approveUrl}">${approveUrl}</a><br>
    Reject: <a href="${rejectUrl}">${rejectUrl}</a>
  `;
  const text = `Leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} by ${leave.name} (${leave.employee_id}) requires your approval.\nApprove: ${approveUrl}\nReject: ${rejectUrl}`;
  await sendEmail(recipient.email, 'Leave Approval Required', text, html);
}

// Validate and process approval/rejection
async function processApprovalToken(token, action) {
  const entry = approvalTokens[token];
  if (!entry) return { error: 'Invalid or expired token' };
  // Optionally: check expiry (e.g., 24h)
  const leave = await leaveModel.getLeaveRequestById(entry.leaveId);
  if (!leave) return { error: 'Leave request not found' };
  // Update leave status
  let updates = {};
  if (entry.actionBy === 'HR') {
    updates.hr_status = action === 'approve' ? 'Approved' : 'Rejected';
    if (action === 'reject') updates.status = 'Rejected';
  } else if (entry.actionBy === 'Admin') {
    updates.admin_status = action === 'approve' ? 'Approved' : 'Rejected';
    updates.status = updates.admin_status;
  }
  await leaveModel.updateLeaveRequestStatus(entry.leaveId, updates);
  delete approvalTokens[token];
  return { ok: true, status: updates.status || updates.hr_status };
}

module.exports = { sendApprovalEmail, processApprovalToken };
