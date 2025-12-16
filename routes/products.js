const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');
const validateProduct = require('../middleware/validateProduct');

// Create product (protected)
router.post('/', auth, validateProduct, (req, res) => {
  const { name, price, category, quantity } = req.body;
  db.query(
    'INSERT INTO products (name, price, category, quantity) VALUES (?,?,?,?)',
    [name, price, category, quantity],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: 'Product added', productId: result.insertId });
    }
  );
});

// Update product (protected)
router.put('/:id', auth, (req, res) => {
  const { id } = req.params;
  const { name, price, category, quantity } = req.body;
  db.query(
    'UPDATE products SET name=?, price=?, category=?, quantity=? WHERE id=?',
    [name, price, category, quantity, id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: 'Product updated' });
    }
  );
});

// Delete product (protected)
router.delete('/:id', auth, (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM products WHERE id=?', [id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Product deleted' });
  });
});

// Get product by id (public)
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM products WHERE id=?', [id], (err, results) => {
    if (err) return res.status(500).json(err);
    if (!results.length) return res.status(404).json({ message: 'Product not found' });
    res.json(results[0]);
  });
});

// Search & filter & sort (public)
router.get('/', (req, res) => {
  const { category, min_price, max_price, min_qty, max_qty, q, sort } = req.query;

  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (q) {
    sql += ' AND name LIKE ?';
    params.push(`%${q}%`);
  }
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (min_price) {
    sql += ' AND price >= ?';
    params.push(min_price);
  }
  if (max_price) {
    sql += ' AND price <= ?';
    params.push(max_price);
  }
  if (min_qty) {
    sql += ' AND quantity >= ?';
    params.push(min_qty);
  }
  if (max_qty) {
    sql += ' AND quantity <= ?';
    params.push(max_qty);
  }

  if (sort === 'price_asc') sql += ' ORDER BY price ASC';
  else if (sort === 'price_desc') sql += ' ORDER BY price DESC';
  else if (sort === 'quantity_asc') sql += ' ORDER BY quantity ASC';
  else if (sort === 'quantity_desc') sql += ' ORDER BY quantity DESC';
  else sql += ' ORDER BY id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

module.exports = router;
