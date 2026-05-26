const { poolPromise, sql } = require('../config/db');
const crypto = require('crypto');

async function createResetToken(email) {
  const pool = await poolPromise;
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

  await pool
    .request()
    .input('email', sql.VarChar(200), email)
    .input('token', sql.VarChar(256), token)
    .input('expires_at', sql.DateTime2, expiresAt)
    .query(`
      INSERT INTO PasswordResetTokens (employee_email, token, expires_at)
      VALUES (@email, @token, @expires_at)
    `);

  return token;
}

async function validateResetToken(token) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('token', sql.VarChar(256), token)
    .query(`
      SELECT employee_email, used, expires_at
      FROM PasswordResetTokens
      WHERE token = @token
    `);

  if (!result.recordset[0]) {
    return { valid: false, error: 'Invalid token' };
  }

  const record = result.recordset[0];
  
  if (record.used) {
    return { valid: false, error: 'Token already used' };
  }

  if (new Date() > new Date(record.expires_at)) {
    return { valid: false, error: 'Token expired' };
  }

  return { valid: true, email: record.employee_email };
}

async function completePasswordReset(token, newPassword) {
  const pool = await poolPromise;

  // Validate token
  const validation = await validateResetToken(token);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Mark token as used and update password
  await pool
    .request()
    .input('token', sql.VarChar(256), token)
    .input('email', sql.VarChar(200), validation.email)
    .input('password', sql.VarChar(256), newPassword)
    .query(`
      BEGIN TRANSACTION;
      
      UPDATE PasswordResetTokens
      SET used = 1
      WHERE token = @token;
      
      UPDATE Employees
      SET password = @password
      WHERE email = @email;
      
      COMMIT TRANSACTION;
    `);

  return true;
}

module.exports = {
  createResetToken,
  validateResetToken,
  completePasswordReset,
};
