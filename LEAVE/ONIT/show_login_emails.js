const { poolPromise, sql } = require('./config/db');

async function listValidEmails() {
  try {
    const pool = await poolPromise;
    
    const result = await pool
      .request()
      .query(`
        SELECT email, name, role 
        FROM Employees
        WHERE email IS NOT NULL AND email != ''
        ORDER BY role DESC, email
      `);

    console.log('\n✓ VALID LOGIN EMAILS (Password: 1234)\n');
    
    const roles = {};
    result.recordset.forEach((emp) => {
      if (!roles[emp.role]) roles[emp.role] = [];
      roles[emp.role].push({ email: emp.email, name: emp.name });
    });

    // Display by role
    Object.keys(roles).sort().reverse().forEach((role) => {
      console.log(`${role.toUpperCase()}:`);
      roles[role].forEach((emp) => {
        console.log(`  └─ ${emp.email}`);
      });
      console.log('');
    });

    console.log('📝 PASSWORD FOR ALL: 1234');
    console.log('\n⚠️  Use EXACT email from list above - check spelling carefully!');

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

listValidEmails();
