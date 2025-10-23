const { truncate2, formatISO } = require('./util');

function groupKey(c) {
  return `${c.customer_id}__${c.factory_id}__${formatISO(c.billing_date)}`;
}

// Simplified aggregation: ignore pushed invoices and supplements.
// Return fresh Pending Push drafts built only from current Draft cycles.
function aggregateInvoices({ cycles }) {
  const drafts = cycles.filter(c => c.status === 'Draft');

  // Regroup cycles per (customer, factory, billing_date)
  const grouped = new Map();
  for (const c of drafts) {
    const key = groupKey(c);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(c);
  }

  const newDrafts = [];
  for (const [key, items] of grouped.entries()) {
    const [customer_id, factory_id, billing_date] = key.split('__');
    const baseId = `${items[0].so_id}-${factory_id}-${billing_date}`;
    let total_units = 0;
    let total_amount = 0;
    const line_items = items.map(c => {
      total_units += c.units;
      total_amount += c.amount;
      return {
        uad_id: c.uad_id,
        period: `${formatISO(c.cycle_start)} to ${formatISO(c.cycle_end)}`,
        units_raw: c.units,
        amount_raw: c.amount,
        units_trunc2: truncate2(c.units),
        amount_trunc2: truncate2(c.amount),
      };
    });

    newDrafts.push({
      invoice_id: baseId,
      customer_id,
      factory_id,
      so_id: items[0].so_id,
      billing_date,
      status: 'Pending Push',
      total_units_raw: total_units,
      total_amount_raw: total_amount,
      total_units_trunc2: truncate2(total_units),
      total_amount_trunc2: truncate2(total_amount),
      line_items,
    });
  }

  return newDrafts;
}

module.exports = { aggregateInvoices };
