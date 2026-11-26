# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zlg525614-dot/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zlg525614-dot/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Maple & Main** is a household budget site for the fictional Alvarez family. It runs entirely offline in the browser: six working pages (Dashboard, Transactions, Budgets, Savings Goals, Bills, Reports), seeded with self-consistent November 2026 example data, and every edit is saved to localStorage — the dashboard, budgets and reports always agree because they all read the same store.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external fonts or libraries. Charts are hand-drawn inline SVG.

## Pages

- **Dashboard** — income vs spending vs saved, budget pace ring, top categories, upcoming bills, savings goals, recent transactions
- **Transactions** — full ledger with add / edit / delete, category filter, search, running balance
- **Budgets** — monthly limit per category with progress bars, inline limit editing, month switcher (October / November 2026)
- **Savings goals** — targets, progress, add money, create / delete goals, projected finish month
- **Bills** — recurring bills with due dates, due-soon highlighting, paid toggle, add-bill form
- **Reports** — category donut, six-month spending trend, income vs spending, biggest expenses

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3p1xdg1h&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
