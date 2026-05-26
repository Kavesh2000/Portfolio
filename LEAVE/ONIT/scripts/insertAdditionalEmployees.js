const { poolPromise, sql } = require('../config/db');
const bcrypt = require('bcryptjs');

const additionalEmployees = [
  { employee_id: 'EMP010', name: 'Stevaniah Kavela', gender: 'Female', department: 'ICT', role: 'Employee', email: 'stevaniah.kavela@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP011', name: 'Mercy Mukhwana', gender: 'Female', department: 'ICT', role: 'Employee', email: 'mercy.mukhwana@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP012', name: 'Eric Mokaya', gender: 'Male', department: 'ICT', role: 'HOD', email: 'eric.mokaya@example.com', reporting_to: 'EMP001' },
  { employee_id: 'EMP020', name: 'Caroline Ngugi', gender: 'Female', department: 'Branch', role: 'Employee', email: 'caroline.ngugi@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP021', name: 'Lilian Kimani', gender: 'Female', department: 'Branch', role: 'Employee', email: 'lilian.kimani@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP022', name: 'Maureen Kerubo', gender: 'Female', department: 'Branch', role: 'Employee', email: 'maureen.kerubo@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP023', name: 'Alice Muthoni', gender: 'Female', department: 'Branch', role: 'Employee', email: 'alice.muthoni@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP024', name: 'Michael Mureithi', gender: 'Male', department: 'Branch', role: 'Employee', email: 'michael.mureithi@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP030', name: 'Patrick Ndegwa', gender: 'Male', department: 'Finance', role: 'Employee', email: 'patrick.ndegwa@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP031', name: 'Margaret Njeri', gender: 'Female', department: 'Finance', role: 'Employee', email: 'margaret.njeri@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP032', name: 'Elizabeth Mungai', gender: 'Female', department: 'Finance', role: 'HR', email: 'elizabeth.mungai@example.com', reporting_to: 'EMP001' },
  { employee_id: 'EMP040', name: 'Juliana Jeptoo', gender: 'Female', department: 'Customer Service', role: 'Employee', email: 'juliana.jeptoo@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP041', name: 'Faith Bonareri', gender: 'Female', department: 'Customer Service', role: 'Employee', email: 'faith.bonareri@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP042', name: 'Patience Mutunga', gender: 'Female', department: 'Customer Service', role: 'Employee', email: 'patience.mutunga@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP043', name: 'Eva Mukami', gender: 'Female', department: 'Customer Service', role: 'Employee', email: 'eva.mukami@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP044', name: 'Peter Kariuki', gender: 'Male', department: 'Customer Service', role: 'Employee', email: 'peter.kariuki@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP050', name: 'Clive Odame', gender: 'Male', department: 'Legal', role: 'Employee', email: 'clive.odame@example.com', reporting_to: 'EMP002' },
  { employee_id: 'EMP060', name: 'Bonface Kioko', gender: 'Male', department: 'Security', role: 'Employee', email: 'bonface.kioko@example.com', reporting_to: 'EMP002' },
];

(async () => {
  try {
    const pool = await poolPromise;
    const hashedPassword = await bcrypt.hash('123', 10);

    for (const emp of additionalEmployees) {
      const existing = await pool.request()
        .input('employee_id', sql.VarChar(50), emp.employee_id)
        .query('SELECT 1 FROM Employees WHERE employee_id = @employee_id');

      if (existing.recordset.length === 0) {
        await pool.request()
          .input('employee_id', sql.VarChar(50), emp.employee_id)
          .input('name', sql.VarChar(200), emp.name)
          .input('gender', sql.VarChar(20), emp.gender)
          .input('department', sql.VarChar(100), emp.department)
          .input('role', sql.VarChar(50), emp.role)
          .input('email', sql.VarChar(200), emp.email)
          .input('password', sql.VarChar(256), hashedPassword)
          .input('reporting_to', sql.VarChar(50), emp.reporting_to)
          .query(`
            INSERT INTO Employees (employee_id, name, gender, department, role, email, password, reporting_to)
            VALUES (@employee_id, @name, @gender, @department, @role, @email, @password, @reporting_to)
          `);
        console.log(`Inserted ${emp.employee_id}: ${emp.name}`);
      } else {
        console.log(`Skipped ${emp.employee_id}: already exists`);
      }
    }

    console.log('Additional employees insertion complete.');
  } catch (err) {
    console.error('Error inserting employees:', err);
  }
})();
