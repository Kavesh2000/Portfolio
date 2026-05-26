const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT || '1433', 10),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  }
};

async function verifyEmployees() {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    
    const result = await pool.request().query(`
      SELECT employee_id, name, gender, department, role 
      FROM Employees 
      WHERE department IN ('ICT', 'Branch', 'Finance', 'Customer Service', 'Legal', 'Security')
      ORDER BY department, name
    `);
    
    console.log('\n=== EMPLOYEE VERIFICATION ===\n');
    
    const departments = {};
    result.recordset.forEach(emp => {
      if (!departments[emp.department]) {
        departments[emp.department] = [];
      }
      departments[emp.department].push(emp);
    });
    
    Object.keys(departments).sort().forEach(dept => {
      console.log(`\n${dept}:`);
      departments[dept].forEach(emp => {
        console.log(`  ✓ ${emp.name} (${emp.gender}) - ${emp.role}`);
      });
    });
    
    console.log(`\n\nTotal Employees: ${result.recordset.length}`);
    
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

verifyEmployees();
