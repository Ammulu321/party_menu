const express = require('express');
const router = express.Router();
const db = require('../db');
const requireAuth = require('../middleware/authMiddleware');

// GET /api/events
router.get('/', requireAuth, (req, res) => {
  const userId = req.user.id;
  
  db.all('SELECT * FROM events WHERE user_id = ?', [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, data: rows });
  });
});

// POST /api/events
router.post('/', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { name, date, guest_count, budget } = req.body;

  if (!name || !date) {
    return res.status(400).json({ success: false, message: 'Name and date are required' });
  }

  db.run(
    'INSERT INTO events (user_id, name, date, guest_count, budget) VALUES (?, ?, ?, ?, ?)', 
    [userId, name, date, guest_count || 0, budget || 0], 
    function(err) {
      if (err) return res.status(500).json({ success: false, message: 'Database error' });
      res.status(201).json({ success: true, data: { id: this.lastID, name, date, guest_count, budget } });
    }
  );
});

// GET /api/events/:id/menu
router.get('/:id/menu', requireAuth, (req, res) => {
  const eventId = req.params.id;
  const userId = req.user.id;

  // First verify event belongs to user
  db.get('SELECT id FROM events WHERE id = ? AND user_id = ?', [eventId, userId], (err, row) => {
    if (err || !row) return res.status(404).json({ success: false, message: 'Event not found' });

    db.all(`
      SELECT m.*
      FROM menu_items m
      JOIN event_menus e ON m.id = e.menu_item_id
      WHERE e.event_id = ?
    `, [eventId], (err, menus) => {
      if (err) return res.status(500).json({ success: false, message: 'Database error' });
      res.json({ success: true, data: menus });
    });
  });
});

// POST /api/events/:id/menu
router.post('/:id/menu', requireAuth, (req, res) => {
  const eventId = req.params.id;
  const userId = req.user.id;
  const { menu_item_id } = req.body;

  db.get('SELECT id FROM events WHERE id = ? AND user_id = ?', [eventId, userId], (err, row) => {
    if (err || !row) return res.status(404).json({ success: false, message: 'Event not found' });

    db.run('INSERT OR IGNORE INTO event_menus (event_id, menu_item_id) VALUES (?, ?)', [eventId, menu_item_id], (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Database error' });
      res.json({ success: true, message: 'Menu added to event' });
    });
  });
});

module.exports = router;
