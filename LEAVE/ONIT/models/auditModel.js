const { poolPromise, sql } = require('../config/db');

async function createAuditLog({ user_id, employee_id, user_name, role, action, details, ip_address }) {
  const pool = await poolPromise;
  await pool
    .request()
    .input('user_id', sql.Int, user_id)
    .input('employee_id', sql.VarChar(50), employee_id)
    .input('user_name', sql.VarChar(200), user_name)
    .input('role', sql.VarChar(50), role)
    .input('action', sql.VarChar(500), action)
    .input('details', sql.VarChar(1000), details)
    .input('ip_address', sql.VarChar(50), ip_address)
    .query(
      `INSERT INTO AuditLogs
       (user_id, employee_id, user_name, role, action, details, ip_address)
       VALUES
       (@user_id, @employee_id, @user_name, @role, @action, @details, @ip_address);`
    );
}

async function getAuditLogs({ limit = 500, offset = 0 } = {}) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset)
    .query(
      `SELECT id, user_id, employee_id, user_name, role, action, details, ip_address, created_at
       FROM AuditLogs
       ORDER BY created_at DESC
       OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;`
    );
  return result.recordset;
}

module.exports = {
  createAuditLog,
  getAuditLogs,
};