// const express = require('express');
// const router = express.Router();
// const db = require('../config/db');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// require('dotenv').config();

// // Register (staff or customer)
// router.post('/register', (req, res) => {
//   const { username, password, role, name } = req.body;
//   if (!username || !password || !role) return res.status(400).json({ message: 'username, password and role required' });

//   db.query('SELECT id FROM users WHERE username = ?', [username], (err, results) => {
//     if (err) return res.status(500).json(err);
//     if (results.length) return res.status(400).json({ message: 'User already exists' });

//     const salt = bcrypt.genSaltSync(10);
//     const hashed = bcrypt.hashSync(password, salt);

//     db.query(
//       'INSERT INTO users (username, password, role, name) VALUES (?,?,?,?)',
//       [username, hashed, role, name || null],
//       (err2, result) => {
//         if (err2) return res.status(500).json(err2);
//         res.json({ message: 'User registered', userId: result.insertId });
//       }
//     );
//   });
// });

// // Login
// router.post('/login', (req, res) => {
//   const { username, password } = req.body;
//   if (!username || !password) return res.status(400).json({ message: 'username and password required' });

//   db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
//     if (err) return res.status(500).json(err);
//     if (!results.length) return res.status(400).json({ message: 'Invalid credentials' });

//     const user = results[0];
//     const isMatch = bcrypt.compareSync(password, user.password);
//     if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

//     const payload = { id: user.id, username: user.username, role: user.role };
//     const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

//     res.json({ token, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
//   });
// });

// module.exports = router;
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Register (staff or customer)
router.post('/register', (req, res) => {
  const { username, password, role, name } = req.body;
  if (!username || !password || !role) return res.status(400).json({ message: 'username, password and role required' });

  db.query('SELECT id FROM users WHERE username = ?', [username], (err, results) => {
    if (err) return res.status(500).json(err);
    if (results.length) return res.status(400).json({ message: 'User already exists' });

    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync(password, salt);

    db.query(
      'INSERT INTO users (username, password, role, name) VALUES (?,?,?,?)',
      [username, hashed, role, name || null],
      (err2, result) => {
        if (err2) return res.status(500).json(err2);
        res.json({ message: 'User registered', userId: result.insertId });
      }
    );
  });
});

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });

  db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
    if (err) return res.status(500).json(err);
    if (!results.length) return res.status(400).json({ message: 'Invalid credentials' });

    const user = results[0];
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const payload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

    res.json({ token, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
  });
});

module.exports = router;
