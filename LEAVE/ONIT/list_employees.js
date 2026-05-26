const { poolPromise, sql } = require('./config/db');

async function listAllEmployees() {
  try {
    const pool = await poolPromise;
    
    const result = await pool
      .request()
      .query(`
        SELECT employee_id, name, email, role, department, gender
        FROM Employees
        ORDER BY role DESC, employee_id
      `);

    console.log('\n========== ALL EMPLOYEES ==========\n');
    console.log('Email                              | Name                     | Role      | Dept              | Gender');
    console.log('--------------------------------------|--------------------------|-----------|-------------------|--------');
    
    result.recordset.forEach((emp) => {
      const email = emp.email ? emp.email.padEnd(34) : 'N/A'.padEnd(34);
      const name = emp.name.padEnd(26);
      const role = emp.role.padEnd(11);
      const dept = (emp.department || 'N/A').padEnd(19);
      const gender = emp.gender || 'N/A';
      
      console.log(`${email}| ${name}| ${role}| ${dept}| ${gender}`);
    });

    console.log('\n✓ Total employees: ' + result.recordset.length);
    console.log('\n📝 All employees can login with password: 1234');
    console.log('✓ Just use any email from the list above!');

    process.exit(0);
  } catch (err) {
    console.error('Error fetching employees:', err);
    process.exit(1);
  }
}

listAllEmployees();
