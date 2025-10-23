const { generateCycles } = require('../lib/cycleEngine');
const { aggregateInvoices } = require('../lib/aggregation');

function printInvoices(title, invoices) {
  console.log(`\n=== ${title} ===`);
  for (const inv of invoices) {
    console.log(`${inv.invoice_id} | ${inv.billing_date} | ${inv.status} | total_units=${inv.total_units_trunc2} total_amount=${inv.total_amount_trunc2}`);
    for (const li of inv.line_items) {
      console.log(`  - ${li.uad_id} ${li.period} units=${li.units_trunc2} amount=${li.amount_trunc2}`);
    }
  }
}

const so = {
  so_id: 'SO-245',
  customer_id: 'CUST-103',
  billing_day: 5,
  billing_frequency: 'monthly',
  start_date: '2025-02-01',
  end_date: '2025-12-31',
  rate_per_unit_per_month: 10,
  units_per_month: 5,
};

// UAD 1
const uad1 = generateCycles({
  uad_id: 'UAD-001',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-03-10',
  end_date: '2025-10-15',
  billing_frequency: 'monthly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});

let invoices = aggregateInvoices({ cycles: uad1, existingInvoices: [] });
printInvoices('After UAD1', invoices);

// UAD 2 (overlaps May 5)
const uad2 = generateCycles({
  uad_id: 'UAD-002',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-04-20',
  end_date: '2025-12-31',
  billing_frequency: 'monthly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});

invoices = aggregateInvoices({ cycles: [...uad1, ...uad2], existingInvoices: invoices });
printInvoices('After UAD2 (merged draft)', invoices);

// Simulate pushing May 5 invoice (mark Pushed)
invoices = invoices.map(inv => {
  if (inv.billing_date === '2025-05-05') {
    return { ...inv, status: 'Pushed', books_invoice_id: 'BOOKS-0001' };
  }
  return inv;
});
printInvoices('After Push of 2025-05-05', invoices);

// UAD 3 introduces additional due cycles also for May 5 → should create supplemental draft
const uad3 = generateCycles({
  uad_id: 'UAD-003',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-04-28',
  end_date: '2025-05-10',
  billing_frequency: 'monthly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});

invoices = aggregateInvoices({ cycles: [...uad1, ...uad2, ...uad3], existingInvoices: invoices });
printInvoices('After UAD3 (supplemental draft)', invoices);

