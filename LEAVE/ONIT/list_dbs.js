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

async function listAndRecoverDatabases() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    
    console.log('Listing all databases...');
    const dbList = await pool.request().query(`
      SELECT name, state_desc, recovery_model_desc 
      FROM sys.databases 
      ORDER BY name
    `);
    
    console.log('Databases on server:');
    dbList.recordset.forEach(db => {
      console.log(`  - ${db.name} (${db.state_desc}, ${db.recovery_model_desc})`);
    });
    
    // Check if LeaveApp exists
    const leaveAppCheck = await pool.request().query(`
      SELECT COUNT(*) as [count] FROM sys.databases WHERE name = 'LeaveApp'
    `);
    
    if (leaveAppCheck.recordset[0].count === 0) {
      console.log('\nLeaveApp database does not exist.');
      console.log('Attempting to create with minimal file size...');
      
      try {
        // Try to create with ON clause specifying temporary location
        await pool.request().query(`
          CREATE DATABASE [LeaveApp]
          ON PRIMARY (
            NAME = 'LeaveApp_data',
            FILENAME = 'C:\Program Files\Microsoft SQL Server\MSSQL15.MSSQLSERVER\MSSQL\DATA\LeaveApp.mdf',
            SIZE = 4MB,
            FILEGROWTH = 1MB
          )
          LOG ON (
            NAME = 'LeaveApp_log',
            FILENAME = 'C:\Program Files\Microsoft SQL Server\MSSQL15.MSSQLSERVER\MSSQL\DATA\LeaveApp_log.ldf',
            SIZE = 2MB,
            FILEGROWTH = 1MB
          )
        `);
        console.log('Successfully created LeaveApp database!');
      } catch (err) {
        if (err.message.includes('not enough space')) {
          console.error('❌ CREATE failed: Not enough disk space on SQL Server');
          console.error('Free up space on 172.16.200.45 and try again');
        } else {
          console.error('Create failed:', err.message);
        }
      }
    } else {
      console.log('\nLeaveApp database EXISTS - ready to use!');
    }
    
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

listAndRecoverDatabases();
