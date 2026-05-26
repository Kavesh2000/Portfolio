const sql = require('mssql');
const fs = require('fs');

const config = {
  server: '172.16.200.45',
  authentication: {
    type: 'default',
    options: {
      userName: 'realm',
      password: 'oohay@st!lisa'
    }
  },
  options: {
    database: 'OnitRights',
    encrypt: false,
    trustServerCertificate: true
  }
};

async function initDb() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    console.log('Connected to SQL Server');

    const sqlScript = fs.readFileSync('c:\\Users\\Kavel\\Desktop\\ONIT\\db\\init.sql', 'utf8');
    
    // Split by GO statements and execute each batch
    const batches = sqlScript.split(/^GO\s*$/gm);
    
    for (const batch of batches) {
      if (batch.trim()) {
        try {
          console.log('Executing batch...');
          await pool.request().batch(batch);
        } catch (err) {
          console.error('Batch error:', err.message);
        }
      }
    }

    await pool.close();
    console.log('Database initialization complete');
  } catch (err) {
    console.error('Error:', err);
  }
}

initDb();
