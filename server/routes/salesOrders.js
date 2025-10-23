const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// GET /api/sales-orders - Get all sales orders
router.get('/', (req, res) => {
  const db = getDatabase();
  const { customer_id, status } = req.query;
  
  let query = `
    SELECT 
      so.*,
      c.name as customer_name,
      COUNT(u.uad_id) as uads_count
    FROM sales_orders so
    JOIN customers c ON so.customer_id = c.id
    LEFT JOIN uads u ON so.so_id = u.so_id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (customer_id) {
    query += ' AND so.customer_id = ?';
    params.push(customer_id);
  }
  
  if (status) {
    query += ' AND so.status = ?';
    params.push(status);
  }
  
  query += ' GROUP BY so.so_id ORDER BY so.created_at DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// GET /api/sales-orders/:id - Get sales order by ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get(`
    SELECT 
      so.*,
      c.name as customer_name,
      COUNT(u.uad_id) as uads_count
    FROM sales_orders so
    JOIN customers c ON so.customer_id = c.id
    LEFT JOIN uads u ON so.so_id = u.so_id
    WHERE so.so_id = ?
    GROUP BY so.so_id
  `, [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Sales order not found' });
      return;
    }
    res.json(row);
  });
});

// POST /api/sales-orders - Create new sales order
router.post('/', (req, res) => {
  const db = getDatabase();
  const {
    so_id,
    customer_id,
    billing_day,
    billing_frequency,
    start_date,
    end_date,
    rate_per_unit_per_month,
    units_per_month
  } = req.body;
  
  // Validate required fields
  if (!so_id || !customer_id || !billing_day || !billing_frequency || 
      !start_date || !end_date || !rate_per_unit_per_month || !units_per_month) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }
  
  // Validate billing frequency
  const validFrequencies = ['monthly', 'quarterly', 'yearly', 'half-yearly'];
  if (!validFrequencies.includes(billing_frequency)) {
    res.status(400).json({ error: 'Invalid billing frequency. Must be one of: ' + validFrequencies.join(', ') });
    return;
  }
  
  db.run(
    `INSERT INTO sales_orders 
     (so_id, customer_id, billing_day, billing_frequency, start_date, end_date, 
      rate_per_unit_per_month, units_per_month) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [so_id, customer_id, billing_day, billing_frequency, start_date, end_date, 
     rate_per_unit_per_month, units_per_month],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({ 
        so_id: so_id,
        message: 'Sales order created successfully' 
      });
    }
  );
});

// PUT /api/sales-orders/:id - Update sales order
router.put('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const {
    billing_day,
    billing_frequency,
    start_date,
    end_date,
    rate_per_unit_per_month,
    units_per_month,
    status
  } = req.body;
  
  const updates = [];
  const values = [];
  
  if (billing_day !== undefined) {
    updates.push('billing_day = ?');
    values.push(billing_day);
  }
  if (billing_frequency !== undefined) {
    updates.push('billing_frequency = ?');
    values.push(billing_frequency);
  }
  if (start_date !== undefined) {
    updates.push('start_date = ?');
    values.push(start_date);
  }
  if (end_date !== undefined) {
    updates.push('end_date = ?');
    values.push(end_date);
  }
  if (rate_per_unit_per_month !== undefined) {
    updates.push('rate_per_unit_per_month = ?');
    values.push(rate_per_unit_per_month);
  }
  if (units_per_month !== undefined) {
    updates.push('units_per_month = ?');
    values.push(units_per_month);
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
    `UPDATE sales_orders SET ${updates.join(', ')} WHERE so_id = ?`,
    values,
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Sales order not found' });
        return;
      }
      res.json({ message: 'Sales order updated successfully' });
    }
  );
});

module.exports = router;


