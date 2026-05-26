const bcrypt = require('bcryptjs');
const employeeModel = require('../models/employeeModel');
const passwordResetModel = require('../models/passwordResetModel');
const auditModel = require('../models/auditModel');
const { sendEmail } = require('../services/emailService');

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const employee = await employeeModel.findByEmail(email);
  if (!employee) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const passwordMatch = await bcrypt.compare(password, employee.password);
  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  req.session.user = {
    id: employee.id,
    employee_id: employee.employee_id,
    name: employee.name,
    role: employee.role,
    department: employee.department,
    gender: employee.gender,
  };

  await auditModel.createAuditLog({
    user_id: employee.id,
    employee_id: employee.employee_id,
    user_name: employee.name,
    role: employee.role,
    action: 'Login',
    details: 'User logged in',
    ip_address: req.ip,
  });

  return res.json({ ok: true, user: req.session.user });
}

async function logout(req, res) {
  if (req.session && req.session.user) {
    await auditModel.createAuditLog({
      user_id: req.session.user.id,
      employee_id: req.session.user.employee_id,
      user_name: req.session.user.name,
      role: req.session.user.role,
      action: 'Logout',
      details: 'User logged out',
      ip_address: req.ip,
    });
  }

  req.session.destroy(() => {
    res.json({ ok: true });
  });
}

function currentUser(req, res) {
  if (req.session && req.session.user) {
    return res.json({ user: req.session.user });
  }
  return res.status(401).json({ error: 'Unauthorized' });
}

async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const employee = await employeeModel.findByEmail(email);
  if (!employee) {
    // Don't reveal if email exists (security best practice)
    return res.json({ ok: true, message: 'If this email exists, a reset link has been sent' });
  }

  try {
    const token = await passwordResetModel.createResetToken(email);
    // Get the base URL from environment variable or construct from request
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const resetLink = `${baseUrl}/reset-password.html?token=${token}`;
    
    const subject = 'Password Reset Request';
    const text = `
Hello ${employee.name},

You requested a password reset. Click the link below to reset your password:

${resetLink}

This link will expire in 1 hour.

If you didn't request this, please ignore this email.

Regards,
Leave Management System
    `;

    sendEmail(email, subject, text);
    return res.json({ ok: true, message: 'Reset link sent to your email' });
  } catch (err) {
    console.error('Error sending reset email:', err);
    return res.status(500).json({ error: 'Failed to process reset request' });
  }
}

async function validateResetToken(req, res) {
  const { token } = req.query;
  if (!token) {
    return res.status(400).json({ error: 'Token is required' });
  }

  const validation = await passwordResetModel.validateResetToken(token);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  return res.json({ ok: true, email: validation.email });
}

async function resetPassword(req, res) {
  const { token, password, confirmPassword } = req.body;

  if (!token || !password || !confirmPassword) {
    return res.status(400).json({ error: 'Token, password, and confirmation are required' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await passwordResetModel.completePasswordReset(token, hashedPassword);
    return res.json({ ok: true, message: 'Password reset successfully' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

module.exports = {
  login,
  logout,
  currentUser,
  forgotPassword,
  validateResetToken,
  resetPassword,
};
