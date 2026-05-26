const { poolPromise, sql } = require('./config/db');

async function cleanupInvalidLeaves() {
  try {
    const pool = await poolPromise;
    
    // Delete maternity leaves for male employees
    const maleMaternityResult = await pool
      .request()
      .query(`
        DELETE FROM LeaveRequests
        WHERE leave_type = 'Maternity' 
        AND employee_id IN (
          SELECT employee_id FROM Employees WHERE gender = 'Male'
        );
        SELECT @@ROWCOUNT as deleted_male_maternity;
      `);

    // Delete paternity leaves for female employees
    const femalePaternityResult = await pool
      .request()
      .query(`
        DELETE FROM LeaveRequests
        WHERE leave_type = 'Paternity' 
        AND employee_id IN (
          SELECT employee_id FROM Employees WHERE gender = 'Female'
        );
        SELECT @@ROWCOUNT as deleted_female_paternity;
      `);

    const maleMaternityDeleted = maleMaternityResult.recordset[0].deleted_male_maternity;
    const femalePaternityDeleted = femalePaternityResult.recordset[0].deleted_female_paternity;

    console.log('Cleanup Summary:');
    console.log(`✓ Deleted ${maleMaternityDeleted} invalid Maternity leaves (Male employees)`);
    console.log(`✓ Deleted ${femalePaternityDeleted} invalid Paternity leaves (Female employees)`);
    console.log(`✓ Total deleted: ${maleMaternityDeleted + femalePaternityDeleted} leave requests`);

    process.exit(0);
  } catch (err) {
    console.error('Cleanup error:', err);
    process.exit(1);
  }
}

cleanupInvalidLeaves();
