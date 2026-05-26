const http = require('http');

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/api/admin/employees',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response Status:', res.statusCode);
    console.log('Response Headers:', res.headers);
    try {
      const parsed = JSON.parse(data);
      console.log('\nEmployees returned:', parsed.employees ? parsed.employees.length : 0);
      if (parsed.employees && parsed.employees.length > 0) {
        console.log('\nFirst employee:');
        console.log(JSON.stringify(parsed.employees[0], null, 2));
      }
    } catch (e) {
      console.log('Raw response:', data);
    }
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
  process.exit(1);
});

req.end();
