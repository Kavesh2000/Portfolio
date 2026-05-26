const { poolPromise } = require('./config/db');

(async () => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query("SELECT OBJECT_ID('dbo.Employees','U') AS id, DB_NAME() AS db");
    console.log(result.recordset);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
})();
