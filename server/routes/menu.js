const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/menu
router.get('/', (req, res) => {
  const { category, diet, name } = req.query;
  
  let query = `
    SELECT m.*, 
      (SELECT json_group_array(json_object('name', i.name, 'quantity', i.quantity, 'cost', i.cost)) 
       FROM ingredients i WHERE i.menu_item_id = m.id) as ingredients
    FROM menu_items m
    WHERE 1=1
  `;
  const params = [];

  if (category && category !== 'all') {
    query += ' AND m.category = ?';
    params.push(category);
  }

  if (diet && diet !== 'all') {
    const isVeg = diet === 'veg' ? 1 : 0;
    query += ' AND m.isVeg = ?';
    params.push(isVeg);
  }

  if (name) {
    query += ' AND m.name LIKE ?';
    params.push(`%${name}%`);
  }

  db.all(query, params, (err, rows) => {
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

// GET /api/menu/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.get(`
    SELECT m.*, 
      (SELECT json_group_array(json_object('name', i.name, 'quantity', i.quantity, 'cost', i.cost)) 
       FROM ingredients i WHERE i.menu_item_id = m.id) as ingredients
    FROM menu_items m
    WHERE m.id = ?
  `, [id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ success: false, message: 'Dish not found' });
    }

    res.json({
      success: true,
      data: {
        ...row,
        ingredients: JSON.parse(row.ingredients || '[]'),
        isVeg: row.isVeg === 1
      }
    });
  });
});

module.exports = router;
