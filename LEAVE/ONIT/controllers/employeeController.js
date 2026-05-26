const leaveModel = require('../models/leaveModel');
const employeeModel = require('../models/employeeModel');
const auditModel = require('../models/auditModel');
const { sendEmail } = require('../services/emailService');

async function getDashboard(req, res) {
  const user = req.session.user;
  const employee = await employeeModel.findById(user.id);
  return res.json({ leaveBalances: {
    annual: employee.leave_balance_annual,
    sick: employee.leave_balance_sick,
    maternity: employee.leave_balance_maternity,
    paternity: employee.leave_balance_paternity,
  } });
}

async function applyLeave(req, res) {
  const user = req.session.user;
  const { leave_type, start_date, end_date, total_days, is_half_day, reason, takeover_email } = req.body;
  const attachment = req.file ? req.file.filename : null;

  if (!leave_type || !start_date || !end_date || !takeover_email) {
    return res.status(400).json({ error: 'leave_type, start_date, end_date, and takeover_email are required' });
  }

  // Validate attachment for sick leave
  if (leave_type === 'Sick' && !attachment) {
    return res.status(400).json({ error: 'Attachment (doctor\'s letter) is required for sick leave' });
  }

  // Get employee details to check gender
  const employee = await employeeModel.findById(user.id);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  // Validate gender-based leave types
  if (leave_type === 'Maternity' && employee.gender === 'Male') {
    return res.status(400).json({ error: 'Male employees cannot apply for Maternity leave' });
  }
  if (leave_type === 'Paternity' && employee.gender === 'Female') {
    return res.status(400).json({ error: 'Female employees cannot apply for Paternity leave' });
  }


  const leave = await leaveModel.createLeaveRequest({
    employee_id: user.id,
    leave_type,
    start_date,
    end_date,
    total_days: parseFloat(total_days),
    is_half_day: is_half_day === 'true' || is_half_day === '1' ? 1 : 0,
    reason,
    attachment,
    takeover_email,
  });

  // Set all statuses to 'Pending', but block further approval until takeover approves
  // Send approval email to takeover_email
  if (takeover_email) {
    const crypto = require('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    if (!global.leaveApprovalTokens) global.leaveApprovalTokens = {};
    global.leaveApprovalTokens[token] = { leaveId: leave.id, actionBy: 'TAKEOVER', created: Date.now() };
    const approveUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/leave/takeover/approve?token=${token}`;
    const rejectUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/leave/takeover/reject?token=${token}`;
    const html = `
      <p>You have been nominated to take over duties for <b>${user.name}</b> (<a href="mailto:${user.email}">${user.email}</a>) who has applied for <b>${leave_type}</b> leave from <b>${start_date}</b> to <b>${end_date}</b>.<br>
      Total days: <b>${total_days}</b>.<br>
      Reason: ${reason || 'N/A'}</p>
      <p>
        <a href="${approveUrl}" style="padding:10px 20px;background:#4caf50;color:#fff;text-decoration:none;">Approve</a>
        &nbsp;
        <a href="${rejectUrl}" style="padding:10px 20px;background:#f44336;color:#fff;text-decoration:none;">Reject</a>
      </p>
      <small>If you cannot click the buttons, copy and paste these links into your browser:</small><br>
      Approve: <a href="${approveUrl}">${approveUrl}</a><br>
      Reject: <a href="${rejectUrl}">${rejectUrl}</a>
      <br><br><i>This request was submitted by ${user.name} (${user.email}).</i>
    `;
    const text = `You have been nominated to take over duties for ${user.name} (${user.email}) who has applied for ${leave_type} leave from ${start_date} to ${end_date}. Total days: ${total_days}. Reason: ${reason || 'N/A'}\nApprove: ${approveUrl}\nReject: ${rejectUrl}\n\nThis request was submitted by ${user.name} (${user.email}).`;
    sendEmail(takeover_email, `Approval Required: Take Over Duties for ${user.name}`, text, html, user.email);
  }

  // Do NOT notify HOD/HR/Admin until takeover approval is done

  await auditModel.createAuditLog({
    user_id: user.id,
    employee_id: user.id,
    user_name: user.name,
    role: user.role,
    action: 'ApplyLeave',
    details: `${leave_type} leave from ${start_date} to ${end_date}, days=${total_days}, half_day=${is_half_day}, reason=${reason || 'N/A'}`,
    ip_address: req.ip,
  });

  return res.json({ ok: true, leave });
}

async function getLeaveHistory(req, res) {
  const user = req.session.user;
  const leaves = await leaveModel.getLeaveRequests({ employeeId: user.id });
  return res.json({ leaves });
}

module.exports = {
  getDashboard,
  applyLeave,
  getLeaveHistory,
};
