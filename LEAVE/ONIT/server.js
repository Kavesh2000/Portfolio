// Required core and npm modules
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const session = require('express-session');
require('dotenv').config();


// Database connection (adjust as needed for your setup)
const { poolPromise } = require('./config/db');
let pool;
poolPromise.then(p => { pool = p; });

// API route imports
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const hrRoutes = require('./routes/hr');
const hodRoutes = require('./routes/hod');
const employeeRoutes = require('./routes/employee');

// Set PORT
const PORT = process.env.PORT || 3000;

// Initialize globals for ensureDatabaseReady
let TableExists = 0;
let SeedExists = 0;
const express = require('express');
const app = express();
// --- Takeover approval endpoints ---
app.get('/api/leave/takeover/approve', async (req, res) => {
  const { token } = req.query;
  if (!token || !global.leaveApprovalTokens || !global.leaveApprovalTokens[token]) {
    return renderResult(res, 'Invalid Link', 'This approval link is invalid or expired.');
  }
  const { leaveId } = global.leaveApprovalTokens[token];
  try {
    const leave = await leaveModel.getLeaveRequestById(leaveId);
    if (!leave) return renderResult(res, 'Not Found', 'Leave request not found.');
    if (leave.status !== 'Pending') return renderResult(res, 'Already Processed', 'This leave request has already been processed.');
    // Mark a custom field for takeover approval (for demo, just proceed)
    // In production, add a DB field for takeover_approval
    // Now, send the normal approval email to HOD/HR/Admin
    let notifyEmail = null;
    let notifyRole = '';
    const employee = await employeeModel.findByEmployeeId(leave.employee_id);
    if (employee.role === 'HR') {
      const admins = await employeeModel.findByRole('Admin');
      if (admins.length > 0) {
        notifyEmail = admins[0].email;
        notifyRole = 'Admin';
      }
    } else if (employee.department === 'ICT') {
      const hods = await employeeModel.findByRole('HOD');
      const ictHod = hods.find(h => h.department === 'ICT');
      if (ictHod) {
        notifyEmail = ictHod.email;
        notifyRole = 'HOD';
      }
    } else {
      const hrs = await employeeModel.findByRole('HR');
      if (hrs.length > 0) {
        notifyEmail = hrs[0].email;
        notifyRole = 'HR';
      }
    }
    if (notifyEmail) {
      const crypto = require('crypto');
      const approvalToken = crypto.randomBytes(32).toString('hex');
      if (!global.leaveApprovalTokens) global.leaveApprovalTokens = {};
      global.leaveApprovalTokens[approvalToken] = { leaveId: leave.id, actionBy: notifyRole, created: Date.now() };
      const approveUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/leave/approve?token=${approvalToken}`;
      const rejectUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/api/leave/reject?token=${approvalToken}`;
      const html = `
        <p>Employee <b>${employee.name}</b> has applied for <b>${leave.leave_type}</b> leave from <b>${leave.start_date}</b> to <b>${leave.end_date}</b>.<br>
        Total days: <b>${leave.total_days}</b>.<br>
        Reason: ${leave.reason || 'N/A'}</p>
        <p>
          <a href="${approveUrl}" style="padding:10px 20px;background:#4caf50;color:#fff;text-decoration:none;">Approve</a>
          &nbsp;
          <a href="${rejectUrl}" style="padding:10px 20px;background:#f44336;color:#fff;text-decoration:none;">Reject</a>
        </p>
        <small>If you cannot click the buttons, copy and paste these links into your browser:</small><br>
        Approve: <a href="${approveUrl}">${approveUrl}</a><br>
        Reject: <a href="${rejectUrl}">${rejectUrl}</a>
      `;
      const text = `Employee ${employee.name} has applied for ${leave.leave_type} leave from ${leave.start_date} to ${leave.end_date}. Total days: ${leave.total_days}. Reason: ${leave.reason || 'N/A'}\nApprove: ${approveUrl}\nReject: ${rejectUrl}`;
      sendEmail(notifyEmail, `New Leave Request from ${employee.name}`, text, html);
    }
    // Optionally, notify applicant
    sendEmail(leave.takeover_email, 'Takeover Approval Complete', 'You have approved to take over duties. The leave request will now proceed for further approval.');
    delete global.leaveApprovalTokens[token];
    return renderResult(res, 'Takeover Approved', 'Thank you for approving to take over duties. The leave request will now proceed for further approval.');
  } catch (err) {
    return renderResult(res, 'Error', 'An error occurred.');
  }
});

app.get('/api/leave/takeover/reject', async (req, res) => {
  const { token } = req.query;
  if (!token || !global.leaveApprovalTokens || !global.leaveApprovalTokens[token]) {
    return renderResult(res, 'Invalid Link', 'This rejection link is invalid or expired.');
  }
  const { leaveId } = global.leaveApprovalTokens[token];
  try {
    const leave = await leaveModel.getLeaveRequestById(leaveId);
    if (!leave) return renderResult(res, 'Not Found', 'Leave request not found.');
    if (leave.status !== 'Pending') return renderResult(res, 'Already Processed', 'This leave request has already been processed.');
    // Mark as rejected (block further approval)
    await leaveModel.updateLeaveRequestStatus(leaveId, { status: 'Rejected' });
    // Notify applicant
    const employee = await employeeModel.findByEmployeeId(leave.employee_id);
    sendEmail(employee.email, 'Leave Request Rejected by Takeover', `Your leave request was rejected by the person nominated to take over your duties.`);
    delete global.leaveApprovalTokens[token];
    return renderResult(res, 'Takeover Rejected', 'You have rejected to take over duties. The leave request will not proceed.');
  } catch (err) {
    return renderResult(res, 'Error', 'An error occurred.');
  }
});
// --- Email-based leave approval endpoints ---
const leaveModel = require('./models/leaveModel');
const employeeModel = require('./models/employeeModel');
const auditModel = require('./models/auditModel');
const { sendEmail } = require('./services/emailService');

// Helper: render a simple HTML response
function renderResult(res, title, message) {
  res.send(`<!DOCTYPE html><html><head><title>${title}</title><style>body{font-family:sans-serif;padding:2em;}h1{color:#4caf50;}</style></head><body><h1>${title}</h1><p>${message}</p></body></html>`);
}

app.get('/api/leave/approve', async (req, res) => {
  const { token } = req.query;
  if (!token || !global.leaveApprovalTokens || !global.leaveApprovalTokens[token]) {
    return renderResult(res, 'Invalid Link', 'This approval link is invalid or expired.');
  }
  const { leaveId, actionBy } = global.leaveApprovalTokens[token];
  try {
    const leave = await leaveModel.getLeaveRequestById(leaveId);
    if (!leave) return renderResult(res, 'Not Found', 'Leave request not found.');
    // Only allow if still pending
    if (leave.status !== 'Pending') return renderResult(res, 'Already Processed', 'This leave request has already been processed.');
    // Update status
    const updates = {};
    if (actionBy === 'HR') updates.hr_status = 'Approved';
    if (actionBy === 'HOD') updates.hod_status = 'Approved';
    updates.status = 'Approved';
    await leaveModel.updateLeaveRequestStatus(leaveId, updates);
    // Notify employee
    const employee = await employeeModel.findByEmployeeId(leave.employee_id);
    sendEmail(employee.email, 'Leave Request Approved', `Your leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} has been approved.`);
    // Audit log
    await auditModel.createAuditLog({
      user_id: null,
      employee_id: leave.employee_id,
      user_name: actionBy,
      role: actionBy,
      action: 'Email Approval',
      details: `Leave #${leaveId} approved via email link`,
      ip_address: req.ip,
    });
    // Invalidate token
    delete global.leaveApprovalTokens[token];
    return renderResult(res, 'Leave Approved', 'The leave request has been approved.');
  } catch (err) {
    return renderResult(res, 'Error', 'An error occurred.');
  }
});

app.get('/api/leave/reject', async (req, res) => {
  const { token } = req.query;
  if (!token || !global.leaveApprovalTokens || !global.leaveApprovalTokens[token]) {
    return renderResult(res, 'Invalid Link', 'This rejection link is invalid or expired.');
  }
  const { leaveId, actionBy } = global.leaveApprovalTokens[token];
  try {
    const leave = await leaveModel.getLeaveRequestById(leaveId);
    if (!leave) return renderResult(res, 'Not Found', 'Leave request not found.');
    if (leave.status !== 'Pending') return renderResult(res, 'Already Processed', 'This leave request has already been processed.');
    // For simplicity, no comment required via email
    const updates = {};
    if (actionBy === 'HR') updates.hr_status = 'Rejected';
    if (actionBy === 'HOD') updates.hod_status = 'Rejected';
    updates.status = 'Rejected';
    await leaveModel.updateLeaveRequestStatus(leaveId, updates);
    // Notify employee
    const employee = await employeeModel.findByEmployeeId(leave.employee_id);
    sendEmail(employee.email, 'Leave Request Rejected', `Your leave request for ${leave.leave_type} from ${leave.start_date} to ${leave.end_date} has been rejected.`);
    // Audit log
    await auditModel.createAuditLog({
      user_id: null,
      employee_id: leave.employee_id,
      user_name: actionBy,
      role: actionBy,
      action: 'Email Rejection',
      details: `Leave #${leaveId} rejected via email link`,
      ip_address: req.ip,
    });

    // Invalidate token
    delete global.leaveApprovalTokens[token];
    return renderResult(res, 'Leave Rejected', 'The leave request has been rejected.');


  } catch (err) {
    return renderResult(res, 'Error', 'An error occurred.');
  }
});

async function ensureDatabaseReady() {
  // Wait for pool to be ready
  if (!pool) {
    pool = await poolPromise;
  }
  // If the schema is missing or the seed data is missing, run the init script.
  const ensureColumnsSql = `
    IF OBJECT_ID('dbo.LeaveRequests', 'U') IS NOT NULL
    BEGIN
      IF COL_LENGTH('dbo.LeaveRequests', 'hr_comment') IS NULL
        ALTER TABLE dbo.LeaveRequests ADD hr_comment VARCHAR(1000) NULL;
      IF COL_LENGTH('dbo.LeaveRequests', 'hod_comment') IS NULL
        ALTER TABLE dbo.LeaveRequests ADD hod_comment VARCHAR(1000) NULL;
      IF COL_LENGTH('dbo.LeaveRequests', 'admin_comment') IS NULL
        ALTER TABLE dbo.LeaveRequests ADD admin_comment VARCHAR(1000) NULL;
    END
  `;

  // Run schema/seed script if missing data, then ensure extra columns exist
  if (TableExists !== 1 || SeedExists !== 1) {
    console.log('Creating/updating database schema from db/init.sql...');
    const script = fs.readFileSync(path.join(__dirname, 'db', 'init.sql'), 'utf-8');
    const batches = script
      .split(/^GO\s*$/gim)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const batch of batches) {
      console.log('Running batch:', batch.slice(0, 120).replace(/\s+/g, ' ') + (batch.length > 120 ? '...' : ''));
      try {
        await pool.request().batch(batch);
      } catch (batchErr) {
        console.error('Batch error:', batchErr.message);
        throw batchErr;
      }
    }
    console.log('Database schema created/updated.');
  }

  // Ensure the comment columns exist for rejection tracking
  try {
    await pool.request().batch(ensureColumnsSql);
  } catch (err) {
    console.log('Column check skipped (tables may not exist)');
  }
}
// Ensure all blocks are properly closed

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'secret-session',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 6 },
  })
);

app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/employee', employeeRoutes);

// Serve uploaded files with auth check
app.get('/uploads/:filename', (req, res) => {
  console.log('Download request for:', req.params.filename);
  console.log('Session:', req.session ? 'exists' : 'null');
  console.log('User in session:', req.session && req.session.user ? req.session.user.employee_id : 'none');
  if (!req.session || !req.session.user) {
    console.log('Unauthorized access to download');
    return res.redirect('/');
  }

  const filename = req.params.filename;
  if (!filename || filename.includes('..')) {
    return res.status(400).send('Invalid filename');
  }

  const filePath = path.join(__dirname, 'uploads', path.basename(filename));
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Attachment send error', err);
      if (!res.headersSent) {
        res.status(err.status || 500).send('File not found');
      }
    }
  });
});

// Fallback to index for simple client routing (optional)
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'public', 'login.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

ensureDatabaseReady()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to prepare database:', err);
    process.exit(1);
  });
// Ensure all blocks are properly closed
