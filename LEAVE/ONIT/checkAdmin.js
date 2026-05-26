const { poolPromise } = require('./config/db');

(async () => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query("SELECT TOP 1 employee_id, email, password FROM Employees WHERE employee_id = 'EMP001'");
    console.log(result.recordset);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
})();
