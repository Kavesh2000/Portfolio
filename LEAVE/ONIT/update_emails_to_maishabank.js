const { poolPromise, sql } = require('./config/db');

async function updateEmailsToDomain() {
  try {
    const pool = await poolPromise;
    
    // Update all @example.com emails to @maishabank.com
    const result = await pool
      .request()
      .query(`
        UPDATE Employees
        SET email = REPLACE(email, '@example.com', '@maishabank.com')
        WHERE email LIKE '%@example.com';
        SELECT @@ROWCOUNT as updated;
      `);

    const updatedCount = result.recordset[0].updated;

    console.log('✓ Email update completed!');
    console.log(`✓ Updated ${updatedCount} employees to @maishabank.com`);

    // Show updated emails
    const allEmps = await pool
      .request()
      .query(`
        SELECT email, name, role 
        FROM Employees
        WHERE email IS NOT NULL
        ORDER BY role DESC, email
      `);

    console.log('\n✓ NEW LOGIN EMAILS:\n');
    
    const roles = {};
    allEmps.recordset.forEach((emp) => {
      if (!roles[emp.role]) roles[emp.role] = [];
      roles[emp.role].push({ email: emp.email, name: emp.name });
    });

    Object.keys(roles).sort().reverse().forEach((role) => {
      console.log(`${role.toUpperCase()}:`);
      roles[role].forEach((emp) => {
        console.log(`  └─ ${emp.email}`);
      });
      console.log('');
    });

    console.log('📝 PASSWORD FOR ALL: 1234');

    process.exit(0);
  } catch (err) {
    console.error('Error updating emails:', err);
    process.exit(1);
  }
}

updateEmailsToDomain();
