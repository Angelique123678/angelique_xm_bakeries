const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Sales report (protected)
router.get('/sales', auth, (req, res) => {
  // optional query params: from, to (YYYY-MM-DD)
  const { from, to } = req.query;
  let sql = `
    SELECT 
      o.id as order_id,
      o.customer_name,
      o.quantity,
      p.id as product_id,
      p.name as product_name,
      p.price,
      (p.price * o.quantity) as total_price,
      o.status,
      o.created_at
    FROM orders o
    JOIN products p ON o.product_id = p.id
    WHERE 1=1
  `;
  const params = [];
  if (from) {
    sql += ' AND DATE(o.created_at) >= ?';
    params.push(from);
  }
  if (to) {
    sql += ' AND DATE(o.created_at) <= ?';
    params.push(to);
  }
  sql += ' ORDER BY o.created_at DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Inventory report (protected)
router.get('/inventory', auth, (req, res) => {
  db.query('SELECT id, name, category, price, quantity, created_at FROM products ORDER BY quantity ASC', (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

module.exports = router;
