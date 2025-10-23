const {
  startOfDayUTC,
  addDaysUTC,
  clampToMonthDayUTC,
  nextBillingAnchorAfter,
  addMonthsKeepBillingDay,
  quarterStart,
  quarterEnd,
  halfStart,
  halfEnd,
  isSameDay,
} = require('./date');
const { calculateFractionalMonths, formatISO } = require('./util');

function classifyCycle(frequency, start, end, billingDay, clampFlag) {
  switch (frequency) {
    case 'monthly': {
      const anchorEnd = addDaysUTC(end, 1); // expected anchor day
      const prevAnchor = addMonthsKeepBillingDay(anchorEnd, -1, billingDay);
      const expectedAnchorEnd = clampFlag
        ? clampToMonthDayUTC(anchorEnd.getUTCFullYear(), anchorEnd.getUTCMonth(), billingDay)
        : clampToMonthDayUTC(anchorEnd.getUTCFullYear(), anchorEnd.getUTCMonth(), billingDay);
      if (isSameDay(anchorEnd, expectedAnchorEnd) && isSameDay(start, prevAnchor)) return 'Full';
      return 'Prorated';
    }
    case 'yearly': {
      const anchorEnd = addDaysUTC(end, 1);
      const prevAnchor = addMonthsKeepBillingDay(anchorEnd, -12, billingDay);
      const expectedAnchorEnd = clampToMonthDayUTC(anchorEnd.getUTCFullYear(), anchorEnd.getUTCMonth(), billingDay);
      if (isSameDay(anchorEnd, expectedAnchorEnd) && isSameDay(start, prevAnchor)) return 'Full';
      return 'Prorated';
    }
    case 'quarterly': {
      const qs = quarterStart(start);
      const qe = quarterEnd(start);
      return isSameDay(start, qs) && isSameDay(end, qe) ? 'Full' : 'Prorated';
    }
    case 'half-yearly': {
      const hs = halfStart(start);
      const he = halfEnd(start);
      return isSameDay(start, hs) && isSameDay(end, he) ? 'Full' : 'Prorated';
    }
    default:
      return 'Prorated';
  }
}

function nextCycleEnd(frequency, currentStart, uadEnd, billingDay) {
  if (frequency === 'monthly') {
    const nextAnchor = nextBillingAnchorAfter(currentStart, billingDay);
    return addDaysUTC(nextAnchor, -1);
  }
  if (frequency === 'yearly') {
    const y = currentStart.getUTCFullYear();
    const m = currentStart.getUTCMonth();
    const anchorThis = clampToMonthDayUTC(y, m, billingDay);
    const anchor = anchorThis.getTime() >= currentStart.getTime() ? anchorThis : nextBillingAnchorAfter(currentStart, billingDay);
    const nextYearAnchor = addMonthsKeepBillingDay(anchor, 12, billingDay);
    return addDaysUTC(nextYearAnchor, -1);
  }
  if (frequency === 'quarterly') {
    return quarterEnd(currentStart);
  }
  if (frequency === 'half-yearly') {
    return halfEnd(currentStart);
  }
  throw new Error('Unsupported frequency');
}

function computeBillingDate(cycleEnd) {
  return addDaysUTC(cycleEnd, 1);
}

function generateCycles({
  uad_id,
  factory_id,
  so_id,
  customer_id,
  start_date,
  end_date,
  billing_frequency,
  billing_day,
  units_per_month,
  rate_per_unit_per_month,
  clamp_to_month_end = true,
}) {
  const uadStart = startOfDayUTC(new Date(start_date));
  const uadEnd = startOfDayUTC(new Date(end_date));
  const cycles = [];
  let currentStart = uadStart;
  while (currentStart.getTime() <= uadEnd.getTime()) {
    let naturalEnd = nextCycleEnd(billing_frequency, currentStart, uadEnd, billing_day);
    let cycleEnd = naturalEnd.getTime() > uadEnd.getTime() ? uadEnd : naturalEnd;
    const months_fraction = calculateFractionalMonths(currentStart, cycleEnd);
    const units = months_fraction * units_per_month;
    const amount = units * rate_per_unit_per_month;
    const ctype = classifyCycle(billing_frequency, currentStart, cycleEnd, billing_day, clamp_to_month_end);
    const billing_date = computeBillingDate(cycleEnd);
    cycles.push({
      uad_id,
      factory_id,
      so_id,
      customer_id,
      cycle_start: new Date(currentStart),
      cycle_end: new Date(cycleEnd),
      cycle_type: ctype,
      months_fraction,
      units,
      amount,
      billing_date: billing_date,
      status: 'Draft',
    });
    currentStart = addDaysUTC(cycleEnd, 1);
  }
  return cycles;
}

module.exports = { generateCycles, computeBillingDate };

