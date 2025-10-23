const { startOfDayUTC, endOfMonthUTC, addDaysUTC, daysInMonthUTC } = require('./date');

function diffDaysInclusiveUTC(a, b) {
  const ms = startOfDayUTC(b) - startOfDayUTC(a);
  return Math.floor(ms / 86400000) + 1;
}

function calculateFractionalMonths(start, end) {
  let cur = startOfDayUTC(start);
  const endUTC = startOfDayUTC(end);
  let fraction = 0;
  while (cur.getTime() <= endUTC.getTime()) {
    const y = cur.getUTCFullYear();
    const m = cur.getUTCMonth();
    const monthEnd = endOfMonthUTC(cur);
    const intervalEnd = monthEnd.getTime() < endUTC.getTime() ? monthEnd : endUTC;
    const total = daysInMonthUTC(y, m);
    const active = diffDaysInclusiveUTC(cur, intervalEnd);
    fraction += active / total;
    cur = addDaysUTC(monthEnd, 1);
  }
  return fraction;
}

function truncate2(n) {
  const s = n < 0 ? -1 : 1;
  return s * Math.floor(Math.abs(n) * 100) / 100;
}

function formatISO(d) {
  return d.toISOString().slice(0, 10);
}

module.exports = {
  diffDaysInclusiveUTC,
  calculateFractionalMonths,
  truncate2,
  formatISO,
};

