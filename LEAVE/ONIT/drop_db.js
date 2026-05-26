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

async function dropDatabase() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    
    await pool.request().query('USE master;');
    await pool.request().query('IF DB_ID(\'LeaveApp\') IS NOT NULL DROP DATABASE [LeaveApp];');
    
    console.log('Database dropped successfully');
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error dropping database:', err);
    process.exit(1);
  }
}

dropDatabase();
