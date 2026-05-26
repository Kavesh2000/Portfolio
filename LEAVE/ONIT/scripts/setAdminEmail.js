const { poolPromise } = require('../config/db');

(async () => {
  try {
    const pool = await poolPromise;
    await pool.request().query("UPDATE Employees SET email = 'automation@maishabank.com' WHERE employee_id = 'EMP001'");
    console.log('Admin email updated to automation@maishabank.com');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
})();
