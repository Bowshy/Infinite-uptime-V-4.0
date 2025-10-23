const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');
const { generateCycles } = require('../../poc/lib/cycleEngine');
const { aggregateInvoices } = require('../../poc/lib/aggregation');

// GET /api/cycles - Get all billing cycles
router.get('/', (req, res) => {
  const db = getDatabase();
  const { uad_id, status, customer_id } = req.query;
  
  let query = `
    SELECT 
      bc.*,
      c.name as customer_name,
      u.start_date as uad_start_date,
      u.end_date as uad_end_date
    FROM billing_cycles bc
    JOIN customers c ON bc.customer_id = c.id
    JOIN uads u ON bc.uad_id = u.uad_id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (uad_id) {
    query += ' AND bc.uad_id = ?';
    params.push(uad_id);
  }
  
  if (status) {
    query += ' AND bc.status = ?';
    params.push(status);
  }
  
  if (customer_id) {
    query += ' AND bc.customer_id = ?';
    params.push(customer_id);
  }
  
  query += ' ORDER BY bc.cycle_start DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST /api/cycles/generate - Generate cycles for a UAD
router.post('/generate', (req, res) => {
  const db = getDatabase();
  const { uad_id } = req.body;
  
  if (!uad_id) {
    res.status(400).json({ error: 'uad_id is required' });
    return;
  }
  
  // Get UAD and associated sales order details
  db.get(`
    SELECT 
      u.uad_id,
      u.factory_id,
      u.so_id,
      u.customer_id,
      u.start_date,
      u.end_date,
      so.billing_frequency,
      so.billing_day,
      so.rate_per_unit_per_month,
      so.units_per_month
    FROM uads u
    JOIN sales_orders so ON u.so_id = so.so_id
    WHERE u.uad_id = ?
  `, [uad_id], (err, uad) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (!uad) {
      res.status(404).json({ error: 'UAD not found' });
      return;
    }
    
    try {
      // Generate cycles using existing logic
      const cycles = generateCycles({
        uad_id: uad.uad_id,
        factory_id: uad.factory_id,
        so_id: uad.so_id,
        customer_id: uad.customer_id,
        start_date: uad.start_date,
        end_date: uad.end_date,
        billing_frequency: uad.billing_frequency,
        billing_day: uad.billing_day,
        units_per_month: uad.units_per_month,
        rate_per_unit_per_month: uad.rate_per_unit_per_month,
      });
      
      // Clear existing cycles for this UAD
      db.run('DELETE FROM billing_cycles WHERE uad_id = ?', [uad_id], (err) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        
        // Insert new cycles
        const insertCycle = `
          INSERT INTO billing_cycles 
          (uad_id, factory_id, so_id, customer_id, cycle_start, cycle_end, 
           cycle_type, months_fraction, units, amount, billing_date, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        let completed = 0;
        const total = cycles.length;
        
        if (total === 0) {
          res.json({ message: 'No cycles generated', cycles: [] });
          return;
        }
        
        cycles.forEach(cycle => {
          db.run(insertCycle, [
            cycle.uad_id,
            cycle.factory_id,
            cycle.so_id,
            cycle.customer_id,
            cycle.cycle_start.toISOString().split('T')[0],
            cycle.cycle_end.toISOString().split('T')[0],
            cycle.cycle_type,
            cycle.months_fraction,
            cycle.units,
            cycle.amount,
            cycle.billing_date.toISOString().split('T')[0],
            cycle.status
          ], (err) => {
            if (err) {
              res.status(500).json({ error: err.message });
              return;
            }
            
            completed++;
            if (completed === total) {
              res.json({ 
                message: `Generated ${total} billing cycles`,
                cycles: cycles.length
              });
            }
          });
        });
      });
      
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
});

// GET /api/cycles/uad/:uad_id - Get cycles for specific UAD
router.get('/uad/:uad_id', (req, res) => {
  const db = getDatabase();
  const { uad_id } = req.params;
  
  db.all(`
    SELECT 
      bc.*,
      c.name as customer_name,
      u.start_date as uad_start_date,
      u.end_date as uad_end_date
    FROM billing_cycles bc
    JOIN customers c ON bc.customer_id = c.id
    JOIN uads u ON bc.uad_id = u.uad_id
    WHERE bc.uad_id = ?
    ORDER BY bc.cycle_start ASC
  `, [uad_id], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// PUT /api/cycles/:id/status - Update cycle status
router.put('/:id/status', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { status } = req.body;
  
  const validStatuses = ['Draft', 'Pushed', 'Inactive'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: 'Invalid status. Must be one of: ' + validStatuses.join(', ') });
    return;
  }
  
  db.run(
    'UPDATE billing_cycles SET status = ? WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Cycle not found' });
        return;
      }
      res.json({ message: 'Cycle status updated successfully' });
    }
  );
});

module.exports = router;


