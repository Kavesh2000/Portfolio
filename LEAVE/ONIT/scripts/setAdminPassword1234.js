const { poolPromise } = require('../config/db');

(async () => {
  try {
    const pool = await poolPromise;
    await pool.request().query("UPDATE Employees SET password = '$2a$10$tOOxXEyyi2aFrSjmE2ChjeUOeNjlW5jEoy0WeRqfSQIQkEHiWe2EC' WHERE employee_id = 'EMP001'");
    console.log('Admin password updated to 1234');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
})();
