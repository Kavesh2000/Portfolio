const { poolPromise, sql } = require('../config/db');



async function findByEmail(email) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('email', sql.VarChar(200), email)
    .query('SELECT * FROM Employees WHERE email = @email');
  return result.recordset[0];
}

async function findById(id) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('SELECT * FROM Employees WHERE id = @id');
  return result.recordset[0];
}

async function getAllEmployees() {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM Employees ORDER BY name');
  return result.recordset;
}

async function findByRole(role) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('role', sql.VarChar(50), role)
    .query('SELECT * FROM Employees WHERE role = @role');
  return result.recordset;
}

async function getEmployeesByDepartment(department) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('department', sql.VarChar(100), department)
    .query('SELECT * FROM Employees WHERE department = @department ORDER BY name');
  return result.recordset;
}

async function createEmployee(employee) {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('name', sql.VarChar(200), employee.name)
    .input('national_id', sql.VarChar(50), employee.national_id)
    .input('phone', sql.VarChar(20), employee.phone)
    .input('gender', sql.VarChar(20), employee.gender)
    .input('department', sql.VarChar(100), employee.department)
    .input('role', sql.VarChar(50), employee.role)
    .input('email', sql.VarChar(200), employee.email)
    .input('password', sql.VarChar(256), employee.password)
    .input('reporting_to', sql.VarChar(50), employee.reporting_to)
    .input('leave_balance_annual', sql.Decimal(5,2), employee.leave_balance_annual)
    .input('leave_balance_sick', sql.Decimal(5,2), employee.leave_balance_sick)
    .input('leave_balance_maternity', sql.Decimal(5,2), employee.leave_balance_maternity)
    .input('leave_balance_paternity', sql.Decimal(5,2), employee.leave_balance_paternity)
    .query(
      `INSERT INTO Employees
         (name, national_id, phone, gender, department, role, email, password, reporting_to,
          leave_balance_annual, leave_balance_sick, leave_balance_maternity, leave_balance_paternity)
       VALUES
         (@name, @national_id, @phone, @gender, @department, @role, @email, @password, @reporting_to,
          @leave_balance_annual, @leave_balance_sick, @leave_balance_maternity, @leave_balance_paternity);
       SELECT SCOPE_IDENTITY() AS id;`
    );
  return result.recordset[0];
}

async function updateEmployee(id, updates) {
  const pool = await poolPromise;
  const fields = [];
  const request = pool.request().input('id', sql.Int, id);

  if (updates.name !== undefined) {
    request.input('name', sql.VarChar(200), updates.name);
    fields.push('name = @name');
  }
  if (updates.gender !== undefined) {
    request.input('gender', sql.VarChar(20), updates.gender);
    fields.push('gender = @gender');
  }
  if (updates.department !== undefined) {
    request.input('department', sql.VarChar(100), updates.department);
    fields.push('department = @department');
  }
  if (updates.role !== undefined) {
    request.input('role', sql.VarChar(50), updates.role);
    fields.push('role = @role');
  }
  if (updates.email !== undefined) {
    request.input('email', sql.VarChar(200), updates.email);
    fields.push('email = @email');
  }
  if (updates.password !== undefined) {
    request.input('password', sql.VarChar(256), updates.password);
    fields.push('password = @password');
  }
  if (updates.national_id !== undefined) {
    request.input('national_id', sql.VarChar(50), updates.national_id);
    fields.push('national_id = @national_id');
  }
  if (updates.phone !== undefined) {
    request.input('phone', sql.VarChar(20), updates.phone);
    fields.push('phone = @phone');
  }
  if (updates.reporting_to !== undefined) {
    request.input('reporting_to', sql.VarChar(50), updates.reporting_to);
    fields.push('reporting_to = @reporting_to');
  }
  if (updates.leave_balance_annual !== undefined) {
    request.input('leave_balance_annual', sql.Decimal(5,2), updates.leave_balance_annual);
    fields.push('leave_balance_annual = @leave_balance_annual');
  }
  if (updates.leave_balance_sick !== undefined) {
    request.input('leave_balance_sick', sql.Decimal(5,2), updates.leave_balance_sick);
    fields.push('leave_balance_sick = @leave_balance_sick');
  }
  if (updates.leave_balance_maternity !== undefined) {
    request.input('leave_balance_maternity', sql.Decimal(5,2), updates.leave_balance_maternity);
    fields.push('leave_balance_maternity = @leave_balance_maternity');
  }
  if (updates.leave_balance_paternity !== undefined) {
    request.input('leave_balance_paternity', sql.Decimal(5,2), updates.leave_balance_paternity);
    fields.push('leave_balance_paternity = @leave_balance_paternity');
  }

  if (!fields.length) {
    return null;
  }

  const query = `UPDATE Employees SET ${fields.join(', ')} WHERE id = @id;`;
  await request.query(query);
  return findById(id);
}

async function deductLeaveBalance(id, leaveType, days) {
  const pool = await poolPromise;
  const columnMap = {
    Annual: 'leave_balance_annual',
    Sick: 'leave_balance_sick',
    Maternity: 'leave_balance_maternity',
    Paternity: 'leave_balance_paternity',
  };

  const column = columnMap[leaveType];
  if (!column) {
    return null;
  }

  // Ensure we never go negative.
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .input('days', sql.Decimal(5,2), days)
    .query(
      `UPDATE Employees
       SET ${column} = CASE
         WHEN ${column} - @days < 0 THEN 0
         ELSE ${column} - @days
       END
       WHERE id = @id;
       SELECT * FROM Employees WHERE id = @id;`
    );

  return result.recordset[0];
}

async function deleteEmployee(id) {
  const pool = await poolPromise;
  await pool.request()
    .input('id', sql.Int, id)
    .query('DELETE FROM Employees WHERE id = @id');
}

module.exports = {
  findById,
  findByEmail,
  getAllEmployees,
  getEmployeesByDepartment,
  findByRole,
  createEmployee,
  updateEmployee,
  deductLeaveBalance,
  deleteEmployee,
};
