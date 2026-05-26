const { poolPromise } = require('../config/db');

(async () => {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query("SELECT TOP 10 employee_id, name, department, role FROM dbo.Employees ORDER BY employee_id");
    console.log('Employees:', res.recordset);
    process.exit(0);
  } catch (err) {
    console.error('Error querying employees:', err);
    process.exit(1);
  }
})();
