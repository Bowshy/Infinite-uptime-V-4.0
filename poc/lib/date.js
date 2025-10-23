function utcDate(y, m, d) {
  return new Date(Date.UTC(y, m, d));
}

function startOfDayUTC(d) {
  return utcDate(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function addDaysUTC(d, days) {
  return utcDate(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + days);
}

function daysInMonthUTC(year, monthIndex) {
  const start = utcDate(year, monthIndex, 1);
  const next = monthIndex === 11 ? utcDate(year + 1, 0, 1) : utcDate(year, monthIndex + 1, 1);
  return Math.round((next - start) / 86400000);
}

function endOfMonthUTC(d) {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const dim = daysInMonthUTC(y, m);
  return utcDate(y, m, dim);
}

function clampToMonthDayUTC(year, monthIndex, billingDay) {
  const dim = daysInMonthUTC(year, monthIndex);
  const dom = Math.min(billingDay, dim);
  return utcDate(year, monthIndex, dom);
}

function addMonthsKeepBillingDay(anchor, monthsToAdd, billingDay) {
  const y = anchor.getUTCFullYear();
  const m = anchor.getUTCMonth();
  const t = m + monthsToAdd;
  const targetYear = y + Math.floor(t / 12);
  const targetMonth = ((t % 12) + 12) % 12;
  return clampToMonthDayUTC(targetYear, targetMonth, billingDay);
}

function nextBillingAnchorAfter(date, billingDay) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const candidate = clampToMonthDayUTC(y, m, billingDay);
  if (candidate.getTime() > date.getTime()) return candidate;
  return addMonthsKeepBillingDay(candidate, 1, billingDay);
}

function quarterIndex(monthIndex) {
  return Math.floor(monthIndex / 3); // 0..3
}

function quarterStart(date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const qi = quarterIndex(m);
  const qm = qi * 3; // 0,3,6,9
  return utcDate(y, qm, 1);
}

function quarterEnd(date) {
  const qs = quarterStart(date);
  const qe = addDaysUTC(addMonthsKeepBillingDay(qs, 3, 1), -1); // end of quarter
  return qe;
}

function halfStart(date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const hm = m < 6 ? 0 : 6;
  return utcDate(y, hm, 1);
}

function halfEnd(date) {
  const hs = halfStart(date);
  const he = addDaysUTC(addMonthsKeepBillingDay(hs, 6, 1), -1);
  return he;
}

function isSameDay(a, b) {
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate();
}

module.exports = {
  utcDate,
  startOfDayUTC,
  addDaysUTC,
  daysInMonthUTC,
  endOfMonthUTC,
  clampToMonthDayUTC,
  addMonthsKeepBillingDay,
  nextBillingAnchorAfter,
  quarterStart,
  quarterEnd,
  halfStart,
  halfEnd,
  isSameDay,
};

