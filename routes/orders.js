const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Place order (public)
router.post('/', (req, res) => {
  const { customer_name, product_id, quantity, delivery_location } = req.body;
  if (!customer_name || !product_id || !quantity) {
    return res.status(400).json({ message: 'customer_name, product_id and quantity required' });
  }

  db.query('SELECT quantity, price FROM products WHERE id = ?', [product_id], (err, results) => {
    if (err) return res.status(500).json(err);
    if (!results.length) return res.status(404).json({ message: 'Product not found' });

    const product = results[0];
    if (product.quantity < quantity) {
      return res.status(400).json({ message: 'Not enough stock' });
    }

    // Insert order
    db.query(
      'INSERT INTO orders (customer_name, product_id, quantity, status, delivery_location) VALUES (?,?,?,?,?)',
      [customer_name, product_id, quantity, 'Pending', delivery_location || null],
      (err2, result) => {
        if (err2) return res.status(500).json(err2);

        // Reduce product inventory
        db.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [quantity, product_id], (err3) => {
          if (err3) console.error('Failed to update product quantity', err3);
          res.json({ message: 'Order placed', orderId: result.insertId });
        });
      }
    );
  });
});

// Get order by id (protected)
router.get('/:id', auth, (req, res) => {
  const { id } = req.params;
  db.query(
    `SELECT o.*, p.name as product_name, p.price as product_price
     FROM orders o JOIN products p ON o.product_id = p.id WHERE o.id = ?`,
    [id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      if (!results.length) return res.status(404).json({ message: 'Order not found' });
      res.json(results[0]);
    }
  );
});

// Update order status (protected)
router.put('/:id/status', auth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status) return res.status(400).json({ message: 'status is required' });

  db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Order status updated' });
  });
});

// List orders (protected)
router.get('/', auth, (req, res) => {
  db.query(
    `SELECT o.*, p.name as product_name, p.price as product_price
     FROM orders o JOIN products p ON o.product_id = p.id ORDER BY o.created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results);
    }
  );
});

module.exports = router;
