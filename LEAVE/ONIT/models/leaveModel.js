const { poolPromise, sql } = require('../config/db');

async function createLeaveRequest(request) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('employee_id', sql.VarChar(50), request.employee_id)
    .input('leave_type', sql.VarChar(50), request.leave_type)
    .input('start_date', sql.Date, request.start_date)
    .input('end_date', sql.Date, request.end_date)
    .input('total_days', sql.Decimal(5,2), request.total_days)
    .input('is_half_day', sql.Bit, request.is_half_day || 0)
    .input('reason', sql.VarChar(1000), request.reason)
    .input('attachment', sql.VarChar(500), request.attachment || null)
    .input('takeover_email', sql.VarChar(200), request.takeover_email || null)
    .query(
      `INSERT INTO LeaveRequests
        (employee_id, leave_type, start_date, end_date, total_days, is_half_day, reason, attachment, status, hr_status, hod_status, admin_status, takeover_email)
       VALUES
        (@employee_id, @leave_type, @start_date, @end_date, @total_days, @is_half_day, @reason, @attachment, 'Pending', 'Pending', 'Pending', 'Pending', @takeover_email);
       SELECT SCOPE_IDENTITY() as id;`
    );
  return result.recordset[0];
}

async function getLeaveRequests({ employeeId, department, role, filters, excludeEmployeeId } = {}) {
  const pool = await poolPromise;
  const request = pool.request();
  const where = [];

  if (employeeId) {
    request.input('employee_id', sql.VarChar(50), employeeId);
    where.push('lr.employee_id = @employee_id');
  }

  if (department) {
    request.input('department', sql.VarChar(100), department);
    where.push('e.department = @department');
  }

  if (role) {
    request.input('role', sql.VarChar(50), role);
    where.push('e.role = @role');
  }

  if (filters && filters.status) {
    request.input('status', sql.VarChar(50), filters.status);
    where.push('lr.status = @status');
  }

  if (excludeEmployeeId) {
    request.input('exclude_employee_id', sql.VarChar(50), excludeEmployeeId);
    where.push('lr.employee_id != @exclude_employee_id');
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const query = `
    SELECT lr.*, e.name, e.department, e.role
    FROM LeaveRequests lr
    JOIN Employees e ON e.employee_id = lr.employee_id
    ${whereClause}
    ORDER BY lr.created_at DESC
  `;

  const result = await request.query(query);
  return result.recordset;
}

async function getLeaveRequestById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(
      `SELECT lr.*, e.name, e.department, e.role
       FROM LeaveRequests lr
       JOIN Employees e ON e.employee_id = lr.employee_id
       WHERE lr.id = @id`
    );
  return result.recordset[0];
}

async function updateLeaveRequestStatus(id, updates) {
  const pool = await poolPromise;
  const setClauses = [];
  const request = pool.request().input('id', sql.Int, id);

  if (updates.hr_status !== undefined) {
    request.input('hr_status', sql.VarChar(50), updates.hr_status);
    setClauses.push('hr_status = @hr_status');
  }
  if (updates.hod_status !== undefined) {
    request.input('hod_status', sql.VarChar(50), updates.hod_status);
    setClauses.push('hod_status = @hod_status');
  }
  if (updates.admin_status !== undefined) {
    request.input('admin_status', sql.VarChar(50), updates.admin_status);
    setClauses.push('admin_status = @admin_status');
  }
  if (updates.status !== undefined) {
    request.input('status', sql.VarChar(50), updates.status);
    setClauses.push('status = @status');
  }
  if (updates.hr_comment !== undefined) {
    request.input('hr_comment', sql.VarChar(1000), updates.hr_comment);
    setClauses.push('hr_comment = @hr_comment');
  }
  if (updates.hod_comment !== undefined) {
    request.input('hod_comment', sql.VarChar(1000), updates.hod_comment);
    setClauses.push('hod_comment = @hod_comment');
  }
  if (updates.admin_comment !== undefined) {
    request.input('admin_comment', sql.VarChar(1000), updates.admin_comment);
    setClauses.push('admin_comment = @admin_comment');
  }

  if (!setClauses.length) {
    return null;
  }

  const query = `UPDATE LeaveRequests SET ${setClauses.join(', ')} WHERE id = @id`;
  await request.query(query);
  return getLeaveRequestById(id);
}

async function getCurrentLeaves() {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT lr.*, e.name, e.department, e.role
    FROM LeaveRequests lr
    JOIN Employees e ON e.employee_id = lr.employee_id
    WHERE lr.status = 'Approved'
      AND GETDATE() BETWEEN lr.start_date AND lr.end_date
    ORDER BY lr.start_date
  `);
  return result.recordset;
}

async function getInvalidLeaves() {
  const pool = await poolPromise;
  const result = await pool.request().query(`
    SELECT lr.*, e.name, e.gender, e.department, e.role
    FROM LeaveRequests lr
    JOIN Employees e ON e.employee_id = lr.employee_id
    WHERE (lr.leave_type = 'Maternity' AND e.gender = 'Male')
       OR (lr.leave_type = 'Paternity' AND e.gender = 'Female')
    ORDER BY lr.created_at DESC
  `);
  return result.recordset;
}

async function deleteInvalidLeaves() {
  const pool = await poolPromise;
  
  const result = await pool.request().query(`
    DELETE FROM LeaveRequests
    WHERE (leave_type = 'Maternity' AND employee_id IN (
      SELECT employee_id FROM Employees WHERE gender = 'Male'))
       OR (leave_type = 'Paternity' AND employee_id IN (
      SELECT employee_id FROM Employees WHERE gender = 'Female'));
    SELECT @@ROWCOUNT as deleted;
  `);
  
  return result.recordset[0].deleted;
}

module.exports = {
  createLeaveRequest,
  getLeaveRequests,
  getLeaveRequestById,
  updateLeaveRequestStatus,
  getCurrentLeaves,
  getInvalidLeaves,
  deleteInvalidLeaves,
};
