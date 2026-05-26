const { poolPromise, sql } = require('./config/db');
const bcrypt = require('bcryptjs');

async function fixAdminCredentials() {
  try {
    const pool = await poolPromise;
    
    // Update admin user with correct email
    const hashedPassword = '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6'; // bcrypt hash of '1234'

    await pool
      .request()
      .input('email', sql.VarChar(200), 'automation@maishabank.com')
      .input('password', sql.VarChar(256), hashedPassword)
      .input('employee_id', sql.VarChar(50), 'EMP001')
      .query(`
        UPDATE Employees 
        SET email = @email, password = @password 
        WHERE employee_id = @employee_id
      `);

    console.log('✓ Admin credentials fixed successfully!');
    console.log('Email: automation@maishabank.com');
    console.log('Password: 1234');
    console.log('\nYou can now login with these credentials.');

    process.exit(0);
  } catch (err) {
    console.error('Error fixing admin credentials:', err);
    process.exit(1);
  }
}

fixAdminCredentials();
