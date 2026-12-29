// The money maths. No page code here, so it can be tested on its own.

/**
 * The yearly rate at which everything paid later is worth exactly what was received at the start.
 * payments: [{ year, amount }]. There is no direct formula for several payments, so the rate is
 * found by halving the search range until it is precise.
 */
function yearlyRate(received, payments) {
  const worthToday = (rate) => payments.reduce((sum, { year, amount }) => sum + amount / (1 + rate) ** year, 0);
  if (worthToday(0) <= received) return 0;
  let low = 0, high = 1;
  while (worthToday(high) > received && high < 1e6) high *= 2;
  for (let step = 0; step < 100; step++) {
    const middle = (low + high) / 2;
    if (worthToday(middle) > received) low = middle;
    else high = middle;
  }
  return high;
}

/** What an instalment offer really costs. */
function evaluateOffer(price, { deposit, fee, months, payment, monthlyFee }) {
  const monthly = payment + monthlyFee;
  const today = deposit + fee;           // money that leaves your pocket at the start
  const received = price - today;        // so this is what the seller really lends you
  const total = today + monthly * months;
  const extra = total - price;

  if (price <= 0) return { problem: "Enter the cash price first." };
  if (received <= 0) return { problem: "The deposit and fee already cover the price." };
  if (extra < -0.005) return { problem: "These payments add up to less than the price. Check the numbers." };

  return {
    monthly, today, total,
    extra: Math.max(0, extra),
    rate: yearlyRate(received, Array.from({ length: months }, (_, index) => ({ year: (index + 1) / 12, amount: monthly }))),
    monthsToSave: Math.ceil(received / monthly - 1e-9),
  };
}
