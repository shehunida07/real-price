import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

const APP = new URL("../index.html", import.meta.url).href;

test.beforeEach(async ({ page }) => { await page.goto(APP); });

test("the yearly rate is right where the exact answer is known", async ({ page }) => {
  const rate = (received, payments) => page.evaluate(([r, p]) => yearlyRate(r, p), [received, payments]);
  // One payment: rate = (paid / received) ^ (1 / years) - 1
  expect(await rate(1000, [{ year: 1, amount: 1100 }])).toBeCloseTo(0.1, 8);
  expect(await rate(1000, [{ year: 1.5, amount: 1200 }])).toBeCloseTo((1200 / 1000) ** (1 / 1.5) - 1, 8);
  // A standard loan at 1% a month must give 1.01 ^ 12 - 1
  const payment = (1000 * 0.01) / (1 - 1.01 ** -12);
  expect(await rate(1000, Array.from({ length: 12 }, (_, i) => ({ year: (i + 1) / 12, amount: payment })))).toBeCloseTo(1.01 ** 12 - 1, 8);
});

test("shows the full cost of the first example", async ({ page }) => {
  await expect(page.locator("#atotal")).toHaveText("€630");
  await expect(page.locator("#btotal")).toHaveText("€720");
  await expect(page.locator("#verdict")).toHaveText("Offer A costs €90 less.");
  const rate = parseFloat(await page.locator("#arate").innerText());
  expect(rate).toBeGreaterThan(18); // the page text says "close to 20%"
  expect(rate).toBeLessThan(21);
});

test("a free offer is shown as free", async ({ page }) => {
  await page.locator("#afee").fill("0");
  await expect(page.locator("#aextra")).toHaveText("€0");
  await expect(page.locator("#arate")).toHaveText("0.0%");
  await expect(page.locator("#asave")).toContainText("No extra cost");
});

test("deposits and monthly fees are counted", async ({ page }) => {
  await page.locator("#adeposit").fill("100");
  await page.locator("#apayment").fill("90");
  await page.locator("#amonthlyFee").fill("2.50");
  await expect(page.locator("#atotal")).toHaveText("€685"); // 100 + 30 + 6 x 92.50
});

test("numbers that make no sense get an explanation, not a result", async ({ page }) => {
  await page.locator("#apayment").fill("10");
  await expect(page.locator("#aproblem")).toContainText("less than the price");
  await page.locator("#adeposit").fill("600");
  await expect(page.locator("#aproblem")).toContainText("already cover the price");
  await page.locator("#price").fill("");
  await expect(page.locator("#aproblem")).toContainText("cash price");
  await expect(page.locator("#verdict")).toHaveText("Check the numbers.");
});

test("a shared link opens the same comparison", async ({ page, context }) => {
  await page.locator("#price").fill("90000");
  await page.locator("#currency").selectOption("lek");
  await page.locator("#apayment").fill("16000");
  await page.locator("#bpayment").fill("4500");
  await page.getByRole("button", { name: "Copy a link" }).click();
  await expect(page.locator("#shared")).not.toBeEmpty();
  const copy = await context.newPage();
  await copy.goto(page.url());
  await expect(copy.locator("#btotal")).toHaveText("108,000 lek");
  await expect(copy.locator("#verdict")).toHaveText(await page.locator("#verdict").innerText());
});

test("a damaged link is ignored safely", async ({ page }) => {
  await page.goto(APP + "#price=-5&apayment=<b>x</b>&bmonths=NaN&currency=99");
  await page.reload();
  await expect(page.locator("#verdict")).toHaveText("Offer A costs €90 less.");
});

test("accessible, and fits a small phone", async ({ page }) => {
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  }
});
