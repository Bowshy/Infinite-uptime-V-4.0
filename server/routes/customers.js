const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// GET /api/customers - Get all customers
router.get('/', (req, res) => {
  const db = getDatabase();
  
  db.all(`
    SELECT 
      c.id,
      c.name,
      c.email,
      c.created_at,
      COUNT(so.so_id) as sales_orders_count,
      COUNT(u.uad_id) as uads_count
    FROM customers c
    LEFT JOIN sales_orders so ON c.id = so.customer_id
    LEFT JOIN uads u ON c.id = u.customer_id
    GROUP BY c.id, c.name, c.email, c.created_at
    ORDER BY c.created_at DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// GET /api/customers/:id - Get customer by ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get(`
    SELECT 
      c.*,
      COUNT(so.so_id) as sales_orders_count,
      COUNT(u.uad_id) as uads_count
    FROM customers c
    LEFT JOIN sales_orders so ON c.id = so.customer_id
    LEFT JOIN uads u ON c.id = u.customer_id
    WHERE c.id = ?
    GROUP BY c.id, c.name, c.email, c.created_at
  `, [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json(row);
  });
});

// POST /api/customers - Create new customer
router.post('/', (req, res) => {
  const db = getDatabase();
  const { id, name, email } = req.body;
  
  if (!id || !name) {
    res.status(400).json({ error: 'ID and name are required' });
    return;
  }
  
  db.run(
    'INSERT INTO customers (id, name, email) VALUES (?, ?, ?)',
    [id, name, email || null],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({ 
        id: this.lastID,
        message: 'Customer created successfully' 
      });
    }
  );
});

// PUT /api/customers/:id - Update customer
router.put('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { name, email } = req.body;
  
  db.run(
    'UPDATE customers SET name = ?, email = ? WHERE id = ?',
    [name, email, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Customer not found' });
        return;
      }
      res.json({ message: 'Customer updated successfully' });
    }
  );
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.run('DELETE FROM customers WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ message: 'Customer deleted successfully' });
  });
});

module.exports = router;


