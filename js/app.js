const byId = (id) => document.getElementById(id);
const FIELDS = ["deposit", "fee", "months", "payment", "monthlyFee"];
const CURRENCIES = ["€", "lek", "$", "£"];

function money(amount) {
  const currency = byId("currency").value;
  const digits = Math.abs(amount - Math.round(amount)) < 0.005 ? 0 : 2;
  const number = amount.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return currency === "lek" ? `${number} lek` : currency + number;
}
const percent = (rate) => (rate >= 10 ? "over 1,000%" : `${(rate * 100).toFixed(1)}%`);
const months = (count) => `${count} month${count === 1 ? "" : "s"}`;
const amount = (id) => Math.max(0, Number(byId(id).value) || 0);

function readOffer(letter) {
  const offer = Object.fromEntries(FIELDS.map((field) => [field, amount(letter + field)]));
  offer.months = Math.min(120, Math.max(1, Math.round(offer.months)));
  return offer;
}

function showOffer(letter, result, scale) {
  const box = byId(`${letter}result`);
  box.classList.toggle("has-problem", Boolean(result.problem));
  byId(`${letter}problem`).textContent = result.problem ?? "";
  if (result.problem) return;
  byId(`${letter}total`).textContent = money(result.total);
  byId(`${letter}extra`).textContent = money(result.extra);
  byId(`${letter}rate`).textContent = percent(result.rate);
  byId(`${letter}priceBar`).style.width = `${((result.total - result.extra) / scale) * 100}%`;
  byId(`${letter}extraBar`).style.width = `${(result.extra / scale) * 100}%`;
  byId(`${letter}save`).textContent = result.extra < 0.005
    ? "No extra cost if every payment is on time."
    : `Or save ${money(result.monthly)} a month yourself. After ${months(result.monthsToSave)} you could pay in cash and keep ${money(result.extra)}.`;
}

function compare(a, b) {
  if (a.problem || b.problem) return ["Check the numbers.", "One of the offers can't be calculated yet."];
  const gap = Math.abs(a.total - b.total);
  if (gap < 0.005) return ["Both cost the same.", `Each adds ${money(a.extra)} to the price.`];
  const [cheap, dear, cheapName, dearName] = a.total < b.total ? [a, b, "A", "B"] : [b, a, "B", "A"];
  const details = dear.monthly < cheap.monthly
    ? `Offer ${dearName} looks easier at ${money(dear.monthly)} a month, but it costs more in the end.`
    : `Offer ${dearName} also asks for more each month.`;
  const rates = Math.abs(cheap.rate - dear.rate) < 0.02
    ? " Their yearly rates are almost equal, so the difference comes from paying for longer."
    : cheap.rate > dear.rate ? ` Its yearly rate is lower, but you pay it for longer or on more money.` : "";
  return [`Offer ${cheapName} costs ${money(gap)} less.`, details + rates];
}

function update() {
  const price = amount("price");
  const a = evaluateOffer(price, readOffer("a"));
  const b = evaluateOffer(price, readOffer("b"));
  const scale = Math.max(a.total ?? 0, b.total ?? 0);
  showOffer("a", a, scale);
  showOffer("b", b, scale);
  [byId("verdict").textContent, byId("why").textContent] = compare(a, b);
}

/* The numbers can be kept in the address, so a comparison can be shared without a server. */
const allFields = ["price", ...["a", "b"].flatMap((letter) => FIELDS.map((field) => letter + field))];

function linkToThis() {
  const values = new URLSearchParams(allFields.map((id) => [id, byId(id).value]));
  values.set("currency", CURRENCIES.indexOf(byId("currency").value));
  return `${location.href.split("#")[0]}#${values}`;
}

function readLink() {
  const values = new URLSearchParams(location.hash.slice(1));
  for (const id of allFields) {
    const value = Number(values.get(id));
    if (values.has(id) && values.get(id) !== "" && Number.isFinite(value) && value >= 0) byId(id).value = value;
  }
  const currency = CURRENCIES[Number(values.get("currency") ?? NaN)];
  if (currency) byId("currency").value = currency;
}

byId("offers").addEventListener("input", update);
byId("share").addEventListener("click", async () => {
  const link = linkToThis();
  history.replaceState(null, "", link);
  try {
    await navigator.clipboard.writeText(link);
    byId("shared").textContent = "Link copied.";
  } catch {
    byId("shared").textContent = "Copy the link from the address bar.";
  }
});
window.addEventListener("hashchange", () => { readLink(); update(); });

byId("offers").reset(); // some browsers restore old values, which would not match the link
readLink();
update();
