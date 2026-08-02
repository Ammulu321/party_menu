const express = require('express');
const router = express.Router();
const db = require('../db');
const requireAuth = require('../middleware/authMiddleware');

// GET /api/saved
router.get('/', requireAuth, (req, res) => {
  const userId = req.user.id;
  
  db.all(`
    SELECT m.*, 
      (SELECT json_group_array(json_object('name', i.name, 'quantity', i.quantity, 'cost', i.cost)) 
       FROM ingredients i WHERE i.menu_item_id = m.id) as ingredients
    FROM menu_items m
    JOIN saved_recipes s ON m.id = s.menu_item_id
    WHERE s.user_id = ?
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    const formattedRows = rows.map(row => ({
      ...row,
      ingredients: JSON.parse(row.ingredients || '[]'),
      isVeg: row.isVeg === 1
    }));

    res.json({ success: true, data: formattedRows });
  });
});

// POST /api/saved/:menuId
router.post('/:menuId', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { menuId } = req.params;

  db.run('INSERT OR IGNORE INTO saved_recipes (user_id, menu_item_id) VALUES (?, ?)', [userId, menuId], function(err) {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: 'Recipe saved' });
  });
});

// DELETE /api/saved/:menuId
router.delete('/:menuId', requireAuth, (req, res) => {
  const userId = req.user.id;
  const { menuId } = req.params;

  db.run('DELETE FROM saved_recipes WHERE user_id = ? AND menu_item_id = ?', [userId, menuId], function(err) {
    if (err) {
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    res.json({ success: true, message: 'Recipe removed from saved' });
  });
});

module.exports = router;
