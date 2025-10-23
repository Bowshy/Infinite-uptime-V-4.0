const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');
const { aggregateInvoices } = require('../../poc/lib/aggregation');

// GET /api/invoices - Get all invoices
router.get('/', (req, res) => {
  const db = getDatabase();
  const { customer_id, status, factory_id } = req.query;
  
  let query = `
    SELECT 
      i.*,
      c.name as customer_name
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (customer_id) {
    query += ' AND i.customer_id = ?';
    params.push(customer_id);
  }
  
  if (status) {
    query += ' AND i.status = ?';
    params.push(status);
  }
  
  if (factory_id) {
    query += ' AND i.factory_id = ?';
    params.push(factory_id);
  }
  
  query += ' ORDER BY i.billing_date DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    // Get line items for each invoice
    const getLineItems = (invoiceId) => {
      return new Promise((resolve, reject) => {
        db.all(`
          SELECT ili.*, bc.uad_id
          FROM invoice_line_items ili
          JOIN billing_cycles bc ON ili.uad_id = bc.uad_id
          WHERE ili.invoice_id = ?
        `, [invoiceId], (err, items) => {
          if (err) reject(err);
          else resolve(items);
        });
      });
    };
    
    const promises = rows.map(row => 
      getLineItems(row.invoice_id).then(items => ({ ...row, line_items: items }))
    );
    
    Promise.all(promises)
      .then(results => res.json(results))
      .catch(error => res.status(500).json({ error: error.message }));
  });
});

// GET /api/invoices/:id - Get invoice by ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get(`
    SELECT 
      i.*,
      c.name as customer_name
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    WHERE i.invoice_id = ?
  `, [id], (err, invoice) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }
    
    // Get line items
    db.all(`
      SELECT ili.*, bc.uad_id
      FROM invoice_line_items ili
      JOIN billing_cycles bc ON ili.uad_id = bc.uad_id
      WHERE ili.invoice_id = ?
    `, [id], (err, lineItems) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      res.json({ ...invoice, line_items: lineItems });
    });
  });
});

// POST /api/invoices/generate - Generate invoices from cycles
router.post('/generate', (req, res) => {
  const db = getDatabase();
  const { customer_id, factory_id, billing_date } = req.query;
  
  // Get all draft cycles
  let query = `
    SELECT bc.*
    FROM billing_cycles bc
    WHERE bc.status = 'Draft'
  `;
  
  const params = [];
  
  if (customer_id) {
    query += ' AND bc.customer_id = ?';
    params.push(customer_id);
  }
  
  if (factory_id) {
    query += ' AND bc.factory_id = ?';
    params.push(factory_id);
  }
  
  if (billing_date) {
    query += ' AND bc.billing_date = ?';
    params.push(billing_date);
  }
  
  db.all(query, params, (err, cycles) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (cycles.length === 0) {
      res.json({ message: 'No draft cycles found to generate invoices', invoices: [] });
      return;
    }
    
    try {
      // Convert cycles to the format expected by aggregateInvoices
      const formattedCycles = cycles.map(cycle => ({
        ...cycle,
        cycle_start: new Date(cycle.cycle_start),
        cycle_end: new Date(cycle.cycle_end),
        billing_date: new Date(cycle.billing_date)
      }));
      
      // Generate invoices using existing logic
      const invoices = aggregateInvoices({ cycles: formattedCycles });
      
      if (invoices.length === 0) {
        res.json({ message: 'No invoices generated', invoices: [] });
        return;
      }
      
      // Clear existing pending push invoices for the same billing dates
      const billingDates = [...new Set(invoices.map(inv => inv.billing_date))];
      const placeholders = billingDates.map(() => '?').join(',');
      
      db.run(`DELETE FROM invoice_line_items WHERE invoice_id IN (
        SELECT invoice_id FROM invoices WHERE billing_date IN (${placeholders})
      )`, billingDates, (err) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        
        db.run(`DELETE FROM invoices WHERE billing_date IN (${placeholders})`, billingDates, (err) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          
          // Insert new invoices
          let completed = 0;
          const total = invoices.length;
          
          invoices.forEach(invoice => {
            // Insert invoice
            db.run(`
              INSERT INTO invoices 
              (invoice_id, customer_id, factory_id, so_id, billing_date, status,
               total_units_raw, total_amount_raw, total_units_trunc2, total_amount_trunc2)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              invoice.invoice_id,
              invoice.customer_id,
              invoice.factory_id,
              invoice.so_id,
              invoice.billing_date,
              invoice.status,
              invoice.total_units_raw,
              invoice.total_amount_raw,
              invoice.total_units_trunc2,
              invoice.total_amount_trunc2
            ], function(err) {
              if (err) {
                res.status(500).json({ error: err.message });
                return;
              }
              
              // Insert line items
              let lineItemsCompleted = 0;
              const lineItemsTotal = invoice.line_items.length;
              
              if (lineItemsTotal === 0) {
                completed++;
                if (completed === total) {
                  res.json({ 
                    message: `Generated ${total} invoices`,
                    invoices: invoices.length
                  });
                }
                return;
              }
              
              invoice.line_items.forEach(lineItem => {
                db.run(`
                  INSERT INTO invoice_line_items 
                  (invoice_id, uad_id, period, units_raw, amount_raw, units_trunc2, amount_trunc2)
                  VALUES (?, ?, ?, ?, ?, ?, ?)
                `, [
                  invoice.invoice_id,
                  lineItem.uad_id,
                  lineItem.period,
                  lineItem.units_raw,
                  lineItem.amount_raw,
                  lineItem.units_trunc2,
                  lineItem.amount_trunc2
                ], (err) => {
                  if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                  }
                  
                  lineItemsCompleted++;
                  if (lineItemsCompleted === lineItemsTotal) {
                    completed++;
                    if (completed === total) {
                      res.json({ 
                        message: `Generated ${total} invoices`,
                        invoices: invoices.length
                      });
                    }
                  }
                });
              });
            });
          });
        });
      });
      
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
});

// PUT /api/invoices/:id/status - Update invoice status
router.put('/:id/status', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  const { status, books_invoice_id } = req.body;
  
  const validStatuses = ['Pending Push', 'Pushed', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: 'Invalid status. Must be one of: ' + validStatuses.join(', ') });
    return;
  }
  
  const updates = ['status = ?'];
  const values = [status];
  
  if (books_invoice_id) {
    updates.push('books_invoice_id = ?');
    values.push(books_invoice_id);
  }
  
  values.push(id);
  
  db.run(
    `UPDATE invoices SET ${updates.join(', ')} WHERE invoice_id = ?`,
    values,
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Invoice not found' });
        return;
      }
      res.json({ message: 'Invoice status updated successfully' });
    }
  );
});

module.exports = router;


