const express = require('express');
const router = express.Router();
const db = require('../db');
const requireAuth = require('../middleware/authMiddleware');

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  db.get('SELECT id FROM users WHERE email = ?', [email], (err, row) => {
    if (row) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, password], function(err) {
      if (err) {
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      const userId = this.lastID;
      const token = `mock-token-${userId}`;

      res.status(201).json({
        success: true,
        data: {
          token,
          user: { id: userId, name, email }
        }
      });
    });
  });
});

// POST /api/auth/signin
router.post('/signin', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  db.get('SELECT id, name, email, password FROM users WHERE email = ?', [email], (err, row) => {
    if (err || !row || row.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = `mock-token-${row.id}`;
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: row.id,
          name: row.name,
          email: row.email
        }
      }
    });
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;
