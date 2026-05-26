const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({ secret: 'secret', resave: false, saveUninitialized: true }));
app.use(express.static('public'));

// Database
const db = new sqlite3.Database('./expense.db');

// Create tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS claims (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    amount REAL,
    description TEXT,
    status TEXT DEFAULT 'submitted',
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS approvals (
    id INTEGER PRIMARY KEY,
    claim_id INTEGER,
    approver_role TEXT,
    status TEXT,
    approved_at DATETIME,
    FOREIGN KEY (claim_id) REFERENCES claims(id)
  )`);
});

// Routes
app.get('/', (req, res) => {
  if (req.session.user) {
    res.redirect('/dashboard');
  } else {
    res.redirect('/login');
  }
});

app.get('/login', (req, res) => {
  res.sendFile(__dirname + '/public/login.html');
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err) return res.status(500).send('Error');
    if (user && await bcrypt.compare(password, user.password)) {
      req.session.user = user;
      res.redirect('/dashboard');
    } else {
      res.redirect('/login?error=1');
    }
  });
});

app.get('/dashboard', (req, res) => {
  if (!req.session.user) return res.redirect('/');
  res.sendFile(__dirname + '/public/dashboard.html');
});

app.post('/submit-claim', (req, res) => {
  if (!req.session.user) return res.status(401).send('Not logged in');
  const { amount, description } = req.body;
  db.run('INSERT INTO claims (user_id, amount, description) VALUES (?, ?, ?)', [req.session.user.id, amount, description], function(err) {
    if (err) return res.status(500).send('Error');
    res.send('Claim submitted');
  });
});


// Get all claims (admin can filter)
app.get('/claims', (req, res) => {
  if (!req.session.user) return res.status(401).send('Not logged in');
  let query = 'SELECT claims.*, users.username as user_email FROM claims LEFT JOIN users ON claims.user_id = users.id';
  let params = [];
  if (req.session.user.role === 'user') {
    query += ' WHERE user_id = ?';
    params.push(req.session.user.id);
  }
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).send('Error');
    res.json(rows);
  });
});

// Admin: Get all users
app.get('/admin/users', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  db.all('SELECT id, username, role FROM users', [], (err, rows) => {
    if (err) return res.status(500).send('Error');
    res.json(rows);
  });
});

// Admin: Add user
app.post('/admin/users', async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  const { username, password, role } = req.body;
  const hash = await bcrypt.hash(password, 10);
  db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hash, role], function(err) {
    if (err) return res.status(500).send('Error');
    res.send('User added');
  });
});

// Admin: Delete user
app.delete('/admin/users/:id', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  db.run('DELETE FROM users WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).send('Error');
    res.send('User deleted');
  });
});

// Admin: Update user role
app.put('/admin/users/:id/role', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  const { role } = req.body;
  db.run('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id], function(err) {
    if (err) return res.status(500).send('Error');
    res.send('Role updated');
  });
});

// Admin: Claim stats
app.get('/admin/stats', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.status(403).send('Forbidden');
  db.all('SELECT status, COUNT(*) as count FROM claims GROUP BY status', [], (err, rows) => {
    if (err) return res.status(500).send('Error');
    db.get('SELECT COUNT(*) as total FROM users', [], (err2, userCount) => {
      if (err2) return res.status(500).send('Error');
      db.get('SELECT SUM(amount) as total_disbursed FROM claims WHERE status = "disbursed"', [], (err3, disbursed) => {
        if (err3) return res.status(500).send('Error');
        res.json({
          statusCounts: rows,
          totalUsers: userCount.total,
          totalDisbursed: disbursed.total_disbursed || 0
        });
      });
    });
  });
});

app.post('/approve/:id', (req, res) => {
  if (!req.session.user) return res.status(401).send('Not logged in');
  const claimId = req.params.id;
  const role = req.session.user.role;
  db.get('SELECT * FROM claims WHERE id = ?', [claimId], (err, claim) => {
    if (err) return res.status(500).send('Error');
    if (!claim) return res.status(404).send('Claim not found');
    let nextRole;
    if (claim.status === 'submitted') nextRole = 'finance_officer';
    else if (claim.status === 'finance_approved') nextRole = 'chief_finance_officer';
    else if (claim.status === 'chief_approved') nextRole = 'teller';
    else return res.send('Already fully approved');
    if (role !== nextRole) return res.send('Not authorized to approve at this stage');
    let newStatus;
    if (role === 'finance_officer') newStatus = 'finance_approved';
    else if (role === 'chief_finance_officer') newStatus = 'chief_approved';
    else if (role === 'teller') newStatus = 'disbursed';
    db.run('UPDATE claims SET status = ? WHERE id = ?', [newStatus, claimId]);
    db.run('INSERT INTO approvals (claim_id, approver_role, status, approved_at) VALUES (?, ?, ?, datetime("now"))', [claimId, role, 'approved']);
    res.send('Approved');
  });
});

app.get('/user', (req, res) => {
  if (req.session.user) {
    res.json({ role: req.session.user.role });
  } else {
    res.status(401).json({ error: 'Not logged in' });
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).send('Error');
    res.redirect('/');
  });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});

// Seed users
(async () => {
  const users = [
    { email: 'automation@maishabank.com', password: '1234', role: 'admin' },
    { email: 'stevaniah.kavela@maishabank.com', password: '1234', role: 'user' },
    { email: 'mercy.mukhwana@maishabank.com', password: '1234', role: 'user' },
    { email: 'eric.mokaya@maishabank.com', password: '1234', role: 'user' },
    { email: 'caroline.ngugi@maishabank.com', password: '1234', role: 'user' },
    { email: 'lilian.kimani@maishabank.com', password: '1234', role: 'user' },
    { email: 'maureen.kerubo@maishabank.com', password: '1234', role: 'teller' },
    { email: 'alice.muthoni@maishabank.com', password: '1234', role: 'user' },
    { email: 'michael.mureithi@maishabank.com', password: '1234', role: 'user' },
    { email: 'patrick.ndegwa@maishabank.com', password: '1234', role: 'finance_officer' },
    { email: 'margaret.njeri@maishabank.com', password: '1234', role: 'finance_officer' },
    { email: 'elizabeth.mungai@maishabank.com', password: '1234', role: 'chief_finance_officer' },
    { email: 'juliana.jeptoo@maishabank.com', password: '1234', role: 'user' },
    { email: 'faith.bonareri@maishabank.com', password: '1234', role: 'user' },
    { email: 'patience.mutunga@maishabank.com', password: '1234', role: 'user' },
    { email: 'eva.mukami@maishabank.com', password: '1234', role: 'user' },
    { email: 'peter.kariuki@maishabank.com', password: '1234', role: 'user' },
    { email: 'vivian.orisa@maishabank.com', password: '1234', role: 'user' },
    { email: 'ebby.gesare@maishabank.com', password: '1234', role: 'user' },
    { email: 'bonface.kioko@maishabank.com', password: '1234', role: 'user' },
    { email: 'clive.odame@maishabank.com', password: '1234', role: 'user' }
  ];
  for (let u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    db.run('INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)', [u.email, hash, u.role]);
  }
})();