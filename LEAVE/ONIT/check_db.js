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

async function checkDatabase() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    
    console.log('Checking databases...');
    const result = await pool.request().query(`
      SELECT name, state_desc FROM sys.databases WHERE name IN ('LeaveApp', 'master')
      ORDER BY name
    `);
    
    console.log('Databases found:');
    result.recordset.forEach(db => {
      console.log(`  - ${db.name}: ${db.state_desc}`);
    });
    
    // Check disk space
    console.log('\nChecking SQL Server data folder space...');
    const spaceResult = await pool.request().query(`
      EXEC xp_cmdshell 'wmic logicaldisk where name="C:" get freespace,size'
    `);
    
    if (spaceResult.recordset) {
      console.log('Disk space info:');
      spaceResult.recordset.forEach(row => {
        if (row[''] && row[''] !== 'NULL') {
          console.log(row['']);
        }
      });
    }
    
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkDatabase();
