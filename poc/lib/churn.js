const { addDaysUTC } = require('./date');
const { calculateFractionalMonths } = require('./util');

function within(day, start, end) {
  return day.getTime() >= start.getTime() && day.getTime() <= end.getTime();
}

function churnUAD({ cycles, churn_date, units_per_month, rate_per_unit_per_month }) {
  const churnDate = new Date(Date.UTC(
    new Date(churn_date).getUTCFullYear(),
    new Date(churn_date).getUTCMonth(),
    new Date(churn_date).getUTCDate()
  ));

  let affectedIndex = -1;
  for (let i = 0; i < cycles.length; i++) {
    const c = cycles[i];
    if (c.status !== 'Inactive' && within(churnDate, c.cycle_start, c.cycle_end)) {
      affectedIndex = i;
      break;
    }
  }
  const summary = { changed: false, note: '' };
  if (affectedIndex === -1) {
    summary.note = 'No active cycle covers the churn date';
    return { cycles, summary };
  }

  const current = cycles[affectedIndex];
  if (current.status === 'Pushed') {
    // Do not alter pushed history in POC
    for (let j = affectedIndex + 1; j < cycles.length; j++) {
      cycles[j].status = 'Inactive';
    }
    summary.note = 'Cycle already pushed; future cycles set Inactive. No credits.';
    return { cycles, summary };
  }

  // Adjust current draft cycle end to churn date (inclusive)
  if (churnDate.getTime() < current.cycle_end.getTime()) {
    current.cycle_end = churnDate;
  }
  // Recompute amounts
  const mf = calculateFractionalMonths(current.cycle_start, current.cycle_end);
  current.months_fraction = mf;
  current.units = mf * units_per_month;
  current.amount = current.units * rate_per_unit_per_month;
  current.status = 'Draft';

  // Mark future cycles Inactive
  for (let j = affectedIndex + 1; j < cycles.length; j++) {
    cycles[j].status = 'Inactive';
  }

  summary.changed = true;
  summary.note = 'Draft cycle prorated to churn date. Future cycles inactive.';
  return { cycles, summary };
}

module.exports = { churnUAD };

