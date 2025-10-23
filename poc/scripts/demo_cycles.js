const { generateCycles } = require('../lib/cycleEngine');
const { formatISO, truncate2 } = require('../lib/util');

function printCycles(title, cycles) {
  console.log(`\n=== ${title} ===`);
  for (const c of cycles) {
    console.log([
      `${formatISO(c.cycle_start)} → ${formatISO(c.cycle_end)}`,
      c.cycle_type,
      `months=${c.months_fraction.toFixed(6)}`,
      `units=${c.units.toFixed(6)}`,
      `amount=${c.amount.toFixed(6)}`,
      `billing_date=${formatISO(c.billing_date)}`,
      `status=${c.status}`,
    ].join(' | '));
  }
}

// Example SO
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

// Monthly example
const monthlyCycles = generateCycles({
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
  clamp_to_month_end: true,
});

printCycles('Monthly (Billing day 5)', monthlyCycles);

// Quarterly example
const quarterlyCycles = generateCycles({
  uad_id: 'UAD-002',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-02-18',
  end_date: '2025-09-20',
  billing_frequency: 'quarterly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
  clamp_to_month_end: true,
});

printCycles('Quarterly (fixed quarters)', quarterlyCycles);

// Half-yearly example
const halfCycles = generateCycles({
  uad_id: 'UAD-003',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-03-10',
  end_date: '2025-12-15',
  billing_frequency: 'half-yearly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
  clamp_to_month_end: true,
});

printCycles('Half-yearly (fixed halves)', halfCycles);

