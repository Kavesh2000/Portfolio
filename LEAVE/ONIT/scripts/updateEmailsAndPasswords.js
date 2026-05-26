const { poolPromise, sql } = require('../config/db');
const bcrypt = require('bcryptjs');

function generateEmail(name) {
  if (name.toLowerCase().includes('admin')) return 'admin@example.com';
  const parts = name.split(' ');
  if (parts.length >= 2) {
    const first = parts[0].toLowerCase();
    const last = parts[parts.length - 1].toLowerCase();
    return `${first}.${last}@maishabank.com`;
  }
  return `${name.toLowerCase().replace(/\s+/g, '.')}@maishabank.com`;
}

(async () => {
  try {
    const pool = await poolPromise;
    const employees = await pool.request().query('SELECT id, name, email FROM Employees');

    const hashedPassword = await bcrypt.hash('1234', 10);

    for (const emp of employees.recordset) {
      const newEmail = generateEmail(emp.name);
      await pool.request()
        .input('id', sql.Int, emp.id)
        .input('email', sql.VarChar(200), newEmail)
        .input('password', sql.VarChar(256), hashedPassword)
        .query('UPDATE Employees SET email = @email, password = @password WHERE id = @id');
      console.log(`Updated ${emp.name} to ${newEmail}`);
    }

    console.log('All emails and passwords updated.');
  } catch (err) {
    console.error('Error updating employees:', err);
  }
})();
