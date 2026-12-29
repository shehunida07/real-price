# The Real Price

**"0% interest" can still cost money. Compare two instalment offers and see what each one really costs.**

![JavaScript](https://img.shields.io/badge/JavaScript-b8124f?style=flat-square)
![No dependencies](https://img.shields.io/badge/runtime_dependencies-none-b8124f?style=flat-square)
![Tests](https://img.shields.io/badge/browser_tests-8-b8124f?style=flat-square)

**[Open the live app](https://shehunida07.github.io/real-price/)** · **[Read the case study](https://shehunida07.github.io/work/real-price.html)**

![Two offers shown as shop tags, with the full amount paid, the extra cost and the true yearly rate](docs/app.png)

## The problem

Shops advertise instalments by the monthly payment. That number hides the two that matter: how much you pay in total, and how expensive the borrowing is. A fee can make a "0% interest" offer cost as much as an ordinary loan.

## The solution

Enter the cash price and the terms of two offers. The app shows:

- the full amount paid and the extra above the cash price
- the true yearly rate, with fees included
- which offer costs less, and why
- how long it would take to save the same money instead

A comparison can be shared as a link. The numbers are stored in the link itself, so there is no server.

## The method

The true yearly rate is the rate at which all later payments are worth exactly what was received at the start:

```text
price - deposit - fee = sum of  payment / (1 + rate) ^ (month / 12)
```

This equation cannot be solved directly for several payments, so the app finds the rate by bisection. The tests check it against cases where the exact answer is known.

## What it leaves out

It assumes equal months and payments on time. Insurance and late charges count only if you enter them as fees. The first examples are invented. This is a calculator, not financial advice.

## Code

| File | Contents |
| --- | --- |
| `js/model.js` | The rate and cost calculations, with no page code |
| `js/app.js` | Inputs, results and share links |
| `test/app.spec.js` | Browser tests |

## Run it

Download the repository and open `index.html`. There is nothing to install or build.

To run the tests (Node.js 20 or newer):

```bash
npm install
npx playwright install chromium
npm test
```

## How it was made

The concept, design and code were developed with AI assistance (Claude).

Font: Bricolage Grotesque, under the SIL Open Font License. The licence is in `fonts/`.

---

© 2026 Nida Shehu
