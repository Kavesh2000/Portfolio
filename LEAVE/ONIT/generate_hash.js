const bcrypt = require('bcryptjs');

async function generateHash() {
  const password = '1234';
  const hash = await bcrypt.hash(password, 10);
  console.log(`Hash for password "${password}": ${hash}`);
}

generateHash();
