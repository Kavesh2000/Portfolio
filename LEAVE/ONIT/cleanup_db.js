const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT || '1433', 10),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  }
};

async function cleanupDatabase() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    
    // First, try to restore the database from a backup or use simple recovery
    console.log('Checking for LeaveApp database...');
    const checkResult = await pool.request().query(`
      SELECT name FROM sys.databases WHERE name = 'LeaveApp'
    `);
    
    if (checkResult.recordset.length > 0) {
      console.log('Database exists, attempting to shrink...');
      await pool.request().query('USE master;');
      
      // Set to simple recovery to reduce overhead
      await pool.request().query(`
        ALTER DATABASE [LeaveApp] SET RECOVERY SIMPLE;
      `);
      
      // Shrink the log file
      await pool.request().query(`
        USE [LeaveApp];
        DBCC SHRINKFILE (2, 1);
      `);
      
      console.log('Database shrunk.');
    }
    
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

cleanupDatabase();
