const express = require('express');
const router = express.Router();
const db = require('../db');
const requireAuth = require('../middleware/authMiddleware');

// GET /api/vendors
router.get('/', requireAuth, (req, res) => {
  const userId = req.user.id;
  
  db.all('SELECT * FROM vendors WHERE user_id = ?', [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, data: rows });
  });
});

// POST /api/vendors
router.post('/', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { name, service, contact } = req.body;

  if (!name || !service) {
    return res.status(400).json({ success: false, message: 'Name and service are required' });
  }

  db.run(
    'INSERT INTO vendors (user_id, name, service, contact) VALUES (?, ?, ?, ?)', 
    [userId, name, service, contact || ''], 
    function(err) {
      if (err) return res.status(500).json({ success: false, message: 'Database error' });
      res.status(201).json({ success: true, data: { id: this.lastID, name, service, contact } });
    }
  );
});

module.exports = router;
