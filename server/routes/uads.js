const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// GET /api/uads - Get all UADs
router.get('/', (req, res) => {
  const db = getDatabase();
  const { customer_id, so_id, status } = req.query;
  
  let query = `
    SELECT 
      u.*,
      c.name as customer_name,
      so.billing_frequency,
      so.billing_day,
      so.rate_per_unit_per_month,
      so.units_per_month,
      COUNT(bc.id) as cycles_count
    FROM uads u
    JOIN customers c ON u.customer_id = c.id
    JOIN sales_orders so ON u.so_id = so.so_id
    LEFT JOIN billing_cycles bc ON u.uad_id = bc.uad_id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (customer_id) {
    query += ' AND u.customer_id = ?';
    params.push(customer_id);
  }
  
  if (so_id) {
    query += ' AND u.so_id = ?';
    params.push(so_id);
  }
  
  if (status) {
    query += ' AND u.status = ?';
    params.push(status);
  }
  
  query += ' GROUP BY u.uad_id ORDER BY u.created_at DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// GET /api/uads/:id - Get UAD by ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get(`
    SELECT 
      u.*,
      c.name as customer_name,
      so.billing_frequency,
      so.billing_day,
      so.rate_per_unit_per_month,
      so.units_per_month,
      COUNT(bc.id) as cycles_count
    FROM uads u
    JOIN customers c ON u.customer_id = c.id
    JOIN sales_orders so ON u.so_id = so.so_id
    LEFT JOIN billing_cycles bc ON u.uad_id = bc.uad_id
    WHERE u.uad_id = ?
    GROUP BY u.uad_id
  `, [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'UAD not found' });
      return;
    }
    res.json(row);
  });
});

// POST /api/uads - Create new UAD
router.post('/', (req, res) => {
  const db = getDatabase();
  const {
    uad_id,
    factory_id,
    so_id,
    customer_id,
    start_date,
    end_date
  } = req.body;
  
  // Validate required fields
  if (!uad_id || !factory_id || !so_id || !customer_id || !start_date || !end_date) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }
  
  // Validate that sales order exists
  db.get('SELECT so_id FROM sales_orders WHERE so_id = ?', [so_id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(400).json({ error: 'Sales order not found' });
      return;
    }
    
    // Validate that customer exists
    db.get('SELECT id FROM customers WHERE id = ?', [customer_id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(400).json({ error: 'Customer not found' });
        return;
      }
      
      // Create UAD
      db.run(
        `INSERT INTO uads (uad_id, factory_id, so_id, customer_id, start_date, end_date) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uad_id, factory_id, so_id, customer_id, start_date, end_date],
        function(err) {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          res.status(201).json({ 
            uad_id: uad_id,
            message: 'UAD created successfully' 
          });
        }
      );
    });
  });
});

// PUT /api/uads/:id - Update UAD
router.put('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { start_date, end_date, status } = req.body;
  
  const updates = [];
  const values = [];
  
  if (start_date !== undefined) {
    updates.push('start_date = ?');
    values.push(start_date);
  }
  if (end_date !== undefined) {
    updates.push('end_date = ?');
    values.push(end_date);
  }
  if (status !== undefined) {
    updates.push('status = ?');
    values.push(status);
  }
  
  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }
  
  values.push(id);
  
  db.run(
    `UPDATE uads SET ${updates.join(', ')} WHERE uad_id = ?`,
    values,
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'UAD not found' });
        return;
      }
      res.json({ message: 'UAD updated successfully' });
    }
  );
});

// DELETE /api/uads/:id - Delete UAD
router.delete('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  // Check if UAD has cycles
  db.get('SELECT COUNT(*) as count FROM billing_cycles WHERE uad_id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (row.count > 0) {
      res.status(400).json({ error: 'Cannot delete UAD with existing billing cycles' });
      return;
    }
    
    db.run('DELETE FROM uads WHERE uad_id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'UAD not found' });
        return;
      }
      res.json({ message: 'UAD deleted successfully' });
    });
  });
});

module.exports = router;


