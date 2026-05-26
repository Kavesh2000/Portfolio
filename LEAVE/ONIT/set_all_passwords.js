const { poolPromise, sql } = require('./config/db');

async function setAllPasswordsTo1234() {
  try {
    const pool = await poolPromise;
    
    // bcrypt hash of '1234'
    const hashedPassword = '$2a$10$6pfpuNm6wF.2PsSImqdwTuB4u3kxUB7FXCKNqol3ejOGzQcjc/YB6';
    
    const result = await pool
      .request()
      .input('password', sql.VarChar(256), hashedPassword)
      .query(`
        UPDATE Employees 
        SET password = @password;
        SELECT @@ROWCOUNT as updated;
      `);

    const updatedCount = result.recordset[0].updated;

    console.log('✓ Password update completed!');
    console.log(`✓ Updated ${updatedCount} employees`);
    console.log('All employees can now login with password: 1234');

    process.exit(0);
  } catch (err) {
    console.error('Error updating passwords:', err);
    process.exit(1);
  }
}

setAllPasswordsTo1234();
