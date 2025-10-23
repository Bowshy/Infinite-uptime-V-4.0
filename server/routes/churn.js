const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');
const { churnUAD } = require('../../poc/lib/churn');

// POST /api/churn/process - Process churn for a UAD
router.post('/process', (req, res) => {
  const db = getDatabase();
  const { uad_id, churn_date } = req.body;
  
  if (!uad_id || !churn_date) {
    res.status(400).json({ error: 'uad_id and churn_date are required' });
    return;
  }
  
  // Get UAD and sales order details
  db.get(`
    SELECT 
      u.uad_id,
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
    
    // Get existing cycles for this UAD
    db.all(`
      SELECT * FROM billing_cycles 
      WHERE uad_id = ? 
      ORDER BY cycle_start ASC
    `, [uad_id], (err, cycles) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (cycles.length === 0) {
        res.status(404).json({ error: 'No cycles found for this UAD' });
        return;
      }
      
      try {
        // Convert cycles to the format expected by churnUAD
        const formattedCycles = cycles.map(cycle => ({
          ...cycle,
          cycle_start: new Date(cycle.cycle_start),
          cycle_end: new Date(cycle.cycle_end),
          billing_date: new Date(cycle.billing_date)
        }));
        
        // Process churn using existing logic
        const result = churnUAD({
          cycles: formattedCycles,
          churn_date,
          units_per_month: uad.units_per_month,
          rate_per_unit_per_month: uad.rate_per_unit_per_month
        });
        
        // Update cycles in database
        const updateCycle = `
          UPDATE billing_cycles 
          SET cycle_end = ?, months_fraction = ?, units = ?, amount = ?, status = ?
          WHERE id = ?
        `;
        
        let completed = 0;
        const total = result.cycles.length;
        
        result.cycles.forEach((cycle, index) => {
          const originalCycle = cycles[index];
          db.run(updateCycle, [
            cycle.cycle_end.toISOString().split('T')[0],
            cycle.months_fraction,
            cycle.units,
            cycle.amount,
            cycle.status,
            originalCycle.id
          ], (err) => {
            if (err) {
              res.status(500).json({ error: err.message });
              return;
            }
            
            completed++;
            if (completed === total) {
              res.json({
                message: 'Churn processed successfully',
                summary: result.summary,
                cycles: result.cycles.length,
                changed: result.summary.changed
              });
            }
          });
        });
        
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });
  });
});

// GET /api/churn/simulate/:uad_id - Simulate churn without updating database
router.get('/simulate/:uad_id', (req, res) => {
  const db = getDatabase();
  const { uad_id } = req.params;
  const { churn_date } = req.query;
  
  if (!churn_date) {
    res.status(400).json({ error: 'churn_date query parameter is required' });
    return;
  }
  
  // Get UAD and sales order details
  db.get(`
    SELECT 
      u.uad_id,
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
    
    // Get existing cycles for this UAD
    db.all(`
      SELECT * FROM billing_cycles 
      WHERE uad_id = ? 
      ORDER BY cycle_start ASC
    `, [uad_id], (err, cycles) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      if (cycles.length === 0) {
        res.status(404).json({ error: 'No cycles found for this UAD' });
        return;
      }
      
      try {
        // Convert cycles to the format expected by churnUAD
        const formattedCycles = cycles.map(cycle => ({
          ...cycle,
          cycle_start: new Date(cycle.cycle_start),
          cycle_end: new Date(cycle.cycle_end),
          billing_date: new Date(cycle.billing_date)
        }));
        
        // Simulate churn using existing logic
        const result = churnUAD({
          cycles: formattedCycles,
          churn_date,
          units_per_month: uad.units_per_month,
          rate_per_unit_per_month: uad.rate_per_unit_per_month
        });
        
        res.json({
          message: 'Churn simulation completed',
          summary: result.summary,
          cycles: result.cycles.map(cycle => ({
            ...cycle,
            cycle_start: cycle.cycle_start.toISOString().split('T')[0],
            cycle_end: cycle.cycle_end.toISOString().split('T')[0],
            billing_date: cycle.billing_date.toISOString().split('T')[0]
          })),
          changed: result.summary.changed
        });
        
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });
  });
});

module.exports = router;


