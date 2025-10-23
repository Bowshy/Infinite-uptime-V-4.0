const { generateCycles } = require('../lib/cycleEngine');
const { churnUAD } = require('../lib/churn');
const { formatISO } = require('../lib/util');

function printCycles(title, cycles) {
  console.log(`\n=== ${title} ===`);
  for (const c of cycles) {
    console.log(`${formatISO(c.cycle_start)} → ${formatISO(c.cycle_end)} | ${c.cycle_type} | units=${c.units.toFixed(4)} amount=${c.amount.toFixed(4)} | ${c.status}`);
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

// Build UAD cycles
let cycles = generateCycles({
  uad_id: 'UAD-CHURN',
  factory_id: 'F-01',
  so_id: so.so_id,
  customer_id: so.customer_id,
  start_date: '2025-05-10',
  end_date: '2025-09-30',
  billing_frequency: 'monthly',
  billing_day: so.billing_day,
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});

printCycles('Before Churn', cycles);

// Churn mid-cycle (not pushed)
let out = churnUAD({
  cycles,
  churn_date: '2025-06-18',
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});
cycles = out.cycles;
console.log('Churn note:', out.summary.note);
printCycles('After Churn (Draft cycle prorated)', cycles);

// Mark a later cycle as pushed and churn inside it
cycles = cycles.map(c => {
  if (formatISO(c.cycle_start) === '2025-07-05') return { ...c, status: 'Pushed' };
  return c;
});

out = churnUAD({
  cycles,
  churn_date: '2025-07-20',
  units_per_month: so.units_per_month,
  rate_per_unit_per_month: so.rate_per_unit_per_month,
});
cycles = out.cycles;
console.log('Churn note:', out.summary.note);
printCycles('After Churn (Pushed cycle unaffected; future inactive)', cycles);

