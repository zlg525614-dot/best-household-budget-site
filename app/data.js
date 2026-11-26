/* Maple & Main — data layer.
   Seed data for the fictional Alvarez family, November 2026 (USD).
   Everything the site shows is derived from this one store and saved
   to localStorage, so every page always agrees with every other. */
(function (global) {
  'use strict';

  var STORE_KEY = 'maple-main-budget-v1';
  // The demo snapshot is "today", 26 November 2026: bill due-soon flags
  // and "days left" are computed against this date, not the viewer's clock,
  // so the figures stay stable and self-consistent.
  var TODAY = '2026-11-26';
  var CURRENT_MONTH = '2026-11';

  var CATEGORIES = [
    { name: 'Housing',       color: '#1d4d33' },
    { name: 'Groceries',     color: '#2f7a4e' },
    { name: 'Transport',     color: '#0e7490' },
    { name: 'Utilities',     color: '#b45309' },
    { name: 'Dining Out',    color: '#d97706' },
    { name: 'Entertainment', color: '#7c3aed' },
    { name: 'Health',        color: '#be185d' },
    { name: 'Kids',          color: '#ca8a04' },
    { name: 'Clothing',      color: '#475569' },
    { name: 'Subscriptions', color: '#059669' },
    { name: 'Savings',       color: '#14532d' },
    { name: 'Misc',          color: '#78716c' }
  ];
  var INCOME_CATEGORY = 'Income';

  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return '$' + Math.round(Number(n)).toLocaleString('en-US');
  }
  function monthLabel(key) {
    var parts = key.split('-');
    var names = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return names[Number(parts[1]) - 1] + ' ' + parts[0];
  }
  function monthOf(dateStr) { return dateStr.slice(0, 7); }
  function dayOf(dateStr) { return Number(dateStr.slice(8, 10)); }
  function daysInMonth(key) {
    var parts = key.split('-');
    return new Date(Number(parts[0]), Number(parts[1]), 0).getDate();
  }

  var _uid = 1000;
  function tx(id, date, desc, category, amount, type) {
    return { id: id, date: date, description: desc, category: category, amount: amount, type: type };
  }

  function seed() {
    return {
      month: CURRENT_MONTH,
      transactions: [
        tx(1,  '2026-11-01', 'Paycheck — Alvarez Household', INCOME_CATEGORY, 3400.00, 'income'),
        tx(2,  '2026-11-01', 'Rent — Maple Court Apartments', 'Housing', 1850.00, 'expense'),
        tx(3,  '2026-11-02', 'Whole Foods Market', 'Groceries', 96.40, 'expense'),
        tx(4,  '2026-11-03', 'Shell — Gas', 'Transport', 42.00, 'expense'),
        tx(5,  '2026-11-04', 'Netflix', 'Subscriptions', 15.49, 'expense'),
        tx(6,  '2026-11-05', 'Chipotle', 'Dining Out', 28.75, 'expense'),
        tx(7,  '2026-11-05', 'Piano lessons — Sofia', 'Kids', 60.00, 'expense'),
        tx(8,  '2026-11-06', "Trader Joe's", 'Groceries', 88.20, 'expense'),
        tx(9,  '2026-11-07', 'CVS Pharmacy', 'Health', 34.60, 'expense'),
        tx(10, '2026-11-08', 'Internet — BrightFiber', 'Utilities', 65.00, 'expense'),
        tx(11, '2026-11-09', 'AMC Theatres — family movie', 'Entertainment', 46.00, 'expense'),
        tx(12, '2026-11-10', 'Gym — IronWorks Fitness', 'Health', 39.00, 'expense'),
        tx(13, '2026-11-11', 'Target — kids shoes', 'Kids', 58.40, 'expense'),
        tx(14, '2026-11-12', 'Electric — City Power', 'Utilities', 132.00, 'expense'),
        tx(15, '2026-11-13', 'Costco', 'Groceries', 124.85, 'expense'),
        tx(16, '2026-11-14', 'Uber', 'Transport', 23.50, 'expense'),
        tx(17, '2026-11-15', 'Paycheck — Alvarez Household', INCOME_CATEGORY, 3400.00, 'income'),
        tx(18, '2026-11-15', 'Olive Garden — dinner out', 'Dining Out', 64.30, 'expense'),
        tx(19, '2026-11-16', 'Amazon — household supplies', 'Misc', 47.99, 'expense'),
        tx(20, '2026-11-17', 'Safeway', 'Groceries', 71.55, 'expense'),
        tx(21, '2026-11-18', 'Water — City Water', 'Utilities', 48.00, 'expense'),
        tx(22, '2026-11-18', 'Doctor visit copay', 'Health', 45.00, 'expense'),
        tx(23, '2026-11-19', 'Spotify', 'Subscriptions', 11.99, 'expense'),
        tx(24, '2026-11-20', 'Phone — T-Mobile', 'Utilities', 110.00, 'expense'),
        tx(25, '2026-11-20', 'Whole Foods Market', 'Groceries', 78.90, 'expense'),
        tx(26, '2026-11-21', 'Regal Cinema', 'Entertainment', 32.00, 'expense'),
        tx(27, '2026-11-22', 'H&M', 'Clothing', 42.30, 'expense'),
        tx(28, '2026-11-23', 'Farmers Market', 'Groceries', 38.60, 'expense'),
        tx(29, '2026-11-24', "Trader Joe's", 'Groceries', 52.30, 'expense'),
        tx(30, '2026-11-24', "Pizza night — Domino's", 'Dining Out', 31.20, 'expense'),
        tx(31, '2026-11-25', 'Car insurance — SafeDrive', 'Transport', 145.00, 'expense'),
        tx(32, '2026-11-25', 'Transfer to emergency fund', 'Savings', 800.00, 'expense')
      ],
      budgets: {
        'Housing': 1850, 'Groceries': 720, 'Transport': 380, 'Utilities': 380,
        'Dining Out': 300, 'Entertainment': 180, 'Health': 220, 'Kids': 260,
        'Clothing': 120, 'Subscriptions': 85, 'Savings': 800, 'Misc': 150
      },
      // Per-category spending for October, so the Budgets month switcher
      // shows real figures for both months we seed.
      priorMonthSpent: {
        '2026-10': {
          'Housing': 1850, 'Groceries': 668.40, 'Transport': 296.10, 'Utilities': 341.00,
          'Dining Out': 214.55, 'Entertainment': 96.00, 'Health': 142.75, 'Kids': 185.20,
          'Clothing': 88.00, 'Subscriptions': 27.48, 'Savings': 800.00, 'Misc': 63.25
        }
      },
      goals: [
        { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, monthly: 400, note: 'Six months of essentials, kept in a high-yield savings account.' },
        { id: 'g2', name: 'Family vacation', target: 2400, saved: 1150, monthly: 150, note: 'A week at the Oregon coast next summer.' },
        { id: 'g3', name: 'New car down payment', target: 8000, saved: 2600, monthly: 300, note: 'Replace the 2014 sedan before next winter.' }
      ],
      bills: [
        { id: 'b1', name: 'Rent — Maple Court Apartments', amount: 1850.00, dueDay: 1,  category: 'Housing', paid: true },
        { id: 'b2', name: 'Streaming — Netflix', amount: 15.49, dueDay: 5, category: 'Subscriptions', paid: true },
        { id: 'b3', name: 'Internet — BrightFiber', amount: 65.00, dueDay: 8, category: 'Utilities', paid: true },
        { id: 'b4', name: 'Gym — IronWorks Fitness', amount: 39.00, dueDay: 10, category: 'Health', paid: true },
        { id: 'b5', name: 'Electric — City Power', amount: 132.00, dueDay: 12, category: 'Utilities', paid: true },
        { id: 'b6', name: 'Water — City Water', amount: 48.00, dueDay: 18, category: 'Utilities', paid: true },
        { id: 'b7', name: 'Phone — T-Mobile', amount: 110.00, dueDay: 20, category: 'Utilities', paid: true },
        { id: 'b8', name: 'Car insurance — SafeDrive', amount: 145.00, dueDay: 25, category: 'Transport', paid: true },
        { id: 'b9', name: 'Credit card — Chase', amount: 210.00, dueDay: 28, category: 'Misc', paid: false },
        { id: 'b10', name: 'Home insurance', amount: 95.00, dueDay: 30, category: 'Housing', paid: false }
      ],
      // Monthly income/spending history (Jun–Oct) for the Reports trend.
      // November is computed live from the transactions above.
      history: [
        { month: '2026-06', income: 6800, spending: 4120.45 },
        { month: '2026-07', income: 6800, spending: 4380.10 },
        { month: '2026-08', income: 6800, spending: 4050.75 },
        { month: '2026-09', income: 6800, spending: 4290.30 },
        { month: '2026-10', income: 6800, spending: 4772.73 }
      ]
    };
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(STORE_KEY);
      if (raw) {
        var data = JSON.parse(raw);
        // Every collection must be present and well-formed, or the seed wins:
        // a half-written store must never render a half-empty site.
        if (data && Array.isArray(data.transactions) && data.budgets &&
            Array.isArray(data.goals) && Array.isArray(data.bills) &&
            Array.isArray(data.history)) return data;
      }
    } catch (e) { /* corrupted storage: fall through to seed */ }
    var fresh = seed();
    save(fresh);
    return fresh;
  }
  function save(data) {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage full/blocked: in-memory only */ }
  }
  function reset() {
    var fresh = seed();
    save(fresh);
    return fresh;
  }
  function nextId(data) {
    var max = 0;
    data.transactions.forEach(function (t) { if (t.id > max) max = t.id; });
    return max + 1;
  }
  function nextBillId(data) {
    return 'b' + (data.bills.length + 1) + '-' + (++_uid);
  }
  function nextGoalId(data) {
    return 'g' + (data.goals.length + 1) + '-' + (++_uid);
  }

  /* ---- derived figures: every page uses these, so nothing can drift ---- */
  function txForMonth(data, monthKey) {
    return data.transactions.filter(function (t) { return monthOf(t.date) === monthKey; });
  }
  function totalsForMonth(data, monthKey) {
    var income = 0, spending = 0;
    txForMonth(data, monthKey).forEach(function (t) {
      if (t.type === 'income') income += t.amount; else spending += t.amount;
    });
    return { income: income, spending: spending, net: income - spending };
  }
  function spentByCategory(data, monthKey) {
    var out = {};
    CATEGORIES.forEach(function (c) { out[c.name] = 0; });
    txForMonth(data, monthKey).forEach(function (t) {
      if (t.type === 'expense' && out.hasOwnProperty(t.category)) out[t.category] += t.amount;
    });
    return out;
  }
  function spentForBudgetMonth(data, monthKey) {
    if (monthKey === CURRENT_MONTH) return spentByCategory(data, monthKey);
    if (data.priorMonthSpent && data.priorMonthSpent[monthKey]) return data.priorMonthSpent[monthKey];
    var empty = {};
    CATEGORIES.forEach(function (c) { empty[c.name] = 0; });
    return empty;
  }
  function budgetTotal(data) {
    var total = 0;
    CATEGORIES.forEach(function (c) { total += data.budgets[c.name] || 0; });
    return total;
  }
  function categoryColor(name) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].name === name) return CATEGORIES[i].color;
    return '#78716c';
  }
  function monthsWithData(data) {
    var keys = ['2026-10', '2026-11'];
    if (data.priorMonthSpent) Object.keys(data.priorMonthSpent).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
    return keys.sort();
  }
  function projectedFinish(goal) {
    if (goal.saved >= goal.target) return 'Reached';
    var monthly = goal.monthly > 0 ? goal.monthly : 100;
    var months = Math.ceil((goal.target - goal.saved) / monthly);
    var d = new Date(2026, 10 + months, 1); // from November 2026
    return monthLabel(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
  }
  function dueStatus(bill) {
    var today = dayOf(TODAY);
    var daysLeft = bill.dueDay - today;
    if (bill.paid) return { label: 'Paid', cls: 'paid', daysLeft: daysLeft };
    if (daysLeft < 0) return { label: 'Overdue', cls: 'over', daysLeft: daysLeft };
    if (daysLeft === 0) return { label: 'Due today', cls: 'due', daysLeft: 0 };
    if (daysLeft <= 7) return { label: 'Due in ' + daysLeft + 'd', cls: 'soon', daysLeft: daysLeft };
    return { label: 'Due ' + monthLabel(CURRENT_MONTH).split(' ')[0] + ' ' + bill.dueDay, cls: '', daysLeft: daysLeft };
  }

  global.BudgetData = {
    STORE_KEY: STORE_KEY, TODAY: TODAY, CURRENT_MONTH: CURRENT_MONTH,
    CATEGORIES: CATEGORIES, INCOME_CATEGORY: INCOME_CATEGORY,
    money: money, money0: money0, monthLabel: monthLabel, monthOf: monthOf,
    dayOf: dayOf, daysInMonth: daysInMonth,
    load: load, save: save, reset: reset, nextId: nextId,
    nextBillId: nextBillId, nextGoalId: nextGoalId,
    txForMonth: txForMonth, totalsForMonth: totalsForMonth,
    spentByCategory: spentByCategory, spentForBudgetMonth: spentForBudgetMonth,
    budgetTotal: budgetTotal, categoryColor: categoryColor,
    monthsWithData: monthsWithData, projectedFinish: projectedFinish,
    dueStatus: dueStatus
  };
})(window);
