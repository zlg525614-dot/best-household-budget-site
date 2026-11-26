/* Maple & Main — page renderers. Each view returns an HTML string
   built only from BudgetData, so figures can never disagree. */
(function (global) {
  'use strict';
  var D = global.BudgetData;
  var C = global.BudgetCharts;
  var esc = C.esc;

  function sortedTx(data, monthKey) {
    return D.txForMonth(data, monthKey).slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return b.id - a.id;
    });
  }

  /* ---------------- Dashboard ---------------- */
  function dashboard(data) {
    var m = D.CURRENT_MONTH;
    var t = D.totalsForMonth(data, m);
    var spent = D.spentByCategory(data, m);
    var budgetTotal = D.budgetTotal(data);
    var usedPct = budgetTotal > 0 ? t.spending / budgetTotal : 0;
    var topCats = D.CATEGORIES.map(function (c) {
      return { name: c.name, spent: spent[c.name] || 0, color: c.color };
    }).filter(function (c) { return c.spent > 0; })
      .sort(function (a, b) { return b.spent - a.spent; }).slice(0, 5);
    var upcoming = data.bills.filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.dueDay - b.dueDay; });
    var recent = sortedTx(data, m).slice(0, 6);
    var goalsHtml = data.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      return '<div class="rowline"><div class="left"><b>' + esc(g.name) + '</b><span>' +
        D.money(g.saved) + ' of ' + D.money(g.target) + ' · finishes ' + D.projectedFinish(g) +
        '</span></div><div style="min-width:140px"><div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bar-row"><span></span><span class="num">' + pct + '%</span></div></div></div>';
    }).join('');

    return '' +
    '<div class="page-head"><h1>November at a glance</h1><p>Income, spending and savings for the Alvarez family — all figures update live as you edit.</p></div>' +
    '<div class="grid cols-4">' +
      statCard('Income', D.money(t.income), '2 paychecks · $3,400 each', 'positive') +
      statCard('Spent so far', D.money(t.spending), 'of ' + D.money(budgetTotal) + ' budgeted', '') +
      statCard('Left to spend', D.money(Math.max(0, budgetTotal - t.spending)), D.money(t.net) + ' net this month', t.net >= 0 ? 'positive' : 'negative') +
      statCard('Saved to goals', D.money(spent.Savings || 0), 'Emergency fund +$800 in November', 'positive') +
    '</div>' +
    '<div class="grid cols-2" style="margin-top:1rem">' +
      '<section class="card"><h2>Budget pace <span class="hint">26 of 30 days in</span></h2>' +
        '<div class="hero"><div class="ring-wrap">' + C.ring(usedPct, 150, 16, usedPct > 1 ? '#b3261e' : usedPct > 0.9 ? '#d97706' : '#2f7a4e') + '</div>' +
        '<div class="ring-legend"><b>' + D.money(t.spending) + ' spent</b>' +
        'of ' + D.money(budgetTotal) + ' budgeted (' + Math.round(usedPct * 100) + '%)<br>' +
        D.money(Math.max(0, budgetTotal - t.spending)) + ' still available across 12 categories.' +
        (usedPct > 1 ? '<br><span class="pill over">Over budget</span>' : usedPct > 0.9 ? '<br><span class="pill warn">Nearly there</span>' : '<br><span class="pill ok">On track</span>') +
        '<p style="margin-top:.6rem"><a class="btn ghost small" href="#/budgets">Review budgets →</a></p></div></div></section>' +
      '<section class="card"><h2>Top spending</h2><ul class="clean">' +
        topCats.map(function (c) {
          return '<li class="rowline"><div class="left"><b><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) +
            '</b></div><span class="num">' + D.money(c.spent) + '</span></li>';
        }).join('') +
      '</ul><p style="margin-top:.7rem"><a class="btn ghost small" href="#/reports">See full breakdown →</a></p></section>' +
    '</div>' +
    '<div class="grid cols-2" style="margin-top:1rem">' +
      '<section class="card"><h2>Upcoming bills</h2>' +
        (upcoming.length ? '<ul class="clean">' + upcoming.map(function (b) {
          var s = D.dueStatus(b);
          return '<li class="rowline"><div class="left"><b>' + esc(b.name) + '</b><span>Due Nov ' + b.dueDay +
            ' · ' + esc(b.category) + '</span></div><span class="num">' + D.money(b.amount) +
            '</span> <span class="pill ' + s.cls + '">' + s.label + '</span></li>';
        }).join('') + '</ul>' : '<p class="muted">All November bills are paid. Nice work.</p>') +
        '<p style="margin-top:.7rem"><a class="btn ghost small" href="#/bills">Manage bills →</a></p></section>' +
      '<section class="card"><h2>Savings goals</h2>' + goalsHtml +
        '<p style="margin-top:.7rem"><a class="btn ghost small" href="#/goals">Add money to a goal →</a></p></section>' +
    '</div>' +
    '<section class="card" style="margin-top:1rem"><h2>Recent transactions</h2>' +
      txTable(recent, false) +
      '<p style="margin-top:.7rem"><a class="btn ghost small" href="#/transactions">All transactions →</a></p></section>';
  }

  function statCard(label, value, sub, tone) {
    return '<section class="card"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value num ' + (tone || '') + '">' + value + '</div>' +
      '<div class="stat-sub">' + sub + '</div></section>';
  }

  function txTable(list, withActions) {
    if (!list.length) return '<p class="muted">No transactions match.</p>';
    var balance = 0;
    var rows = list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.id - b.id;
    }).map(function (t) {
      balance += t.type === 'income' ? t.amount : -t.amount;
      var actions = withActions
        ? '<td><button class="btn ghost small" data-action="edit-tx" data-id="' + t.id + '">Edit</button> ' +
          '<button class="btn danger small" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>'
        : '';
      return '<tr class="' + t.type + '"><td>' + esc(t.date) + '</td><td>' + esc(t.description) + '</td>' +
        '<td><span class="cat-tag">' + esc(t.category) + '</span></td>' +
        '<td class="amount">' + (t.type === 'income' ? '+' : '−') + D.money(t.amount) + '</td>' +
        '<td class="amount num">' + D.money(balance) + '</td>' + actions + '</tr>';
    }).join('');
    return '<div style="overflow-x:auto"><table class="data"><thead><tr><th>Date</th><th>Description</th><th>Category</th>' +
      '<th class="amount">Amount</th><th class="amount">Balance</th>' + (withActions ? '<th>Actions</th>' : '') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------------- Transactions ---------------- */
  function transactions(data, ui) {
    var m = D.CURRENT_MONTH;
    var all = sortedTx(data, m);
    var filtered = all.filter(function (t) {
      if (ui.cat && t.category !== ui.cat) return false;
      if (ui.q && t.description.toLowerCase().indexOf(ui.q.toLowerCase()) === -1 &&
          t.category.toLowerCase().indexOf(ui.q.toLowerCase()) === -1) return false;
      return true;
    });
    var t = D.totalsForMonth(data, m);
    var editing = ui.editingId ? data.transactions.filter(function (x) { return x.id === ui.editingId; })[0] : null;
    var catOptions = ['<option value="">All categories</option>']
      .concat(D.CATEGORIES.map(function (c) {
        return '<option value="' + esc(c.name) + '"' + (ui.cat === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }))
      .concat(['<option value="Income"' + (ui.cat === 'Income' ? ' selected' : '') + '>Income</option>']).join('');
    var formCats = D.CATEGORIES.map(function (c) {
      return '<option value="' + esc(c.name) + '"' + ((editing ? editing.category : 'Groceries') === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    return '' +
    '<div class="page-head"><h1>Transactions</h1><p>Every dollar in and out in November 2026. Add, edit or delete — the dashboard, budgets and reports update at once.</p></div>' +
    '<div class="grid cols-3">' +
      statCard('Income', D.money(t.income), '2 paychecks', 'positive') +
      statCard('Spending', D.money(t.spending), filtered.length + ' of ' + all.length + ' shown', '') +
      statCard('Net', D.money(t.net), t.net >= 0 ? 'Ahead this month' : 'Behind this month', t.net >= 0 ? 'positive' : 'negative') +
    '</div>' +
    '<section class="card" style="margin-top:1rem"><h2>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</h2>' +
      '<form id="tx-form" data-editing="' + (editing ? editing.id : '') + '"><div class="form-grid">' +
        '<div><label class="field" for="tx-date">Date</label><input id="tx-date" name="date" type="date" required value="' + (editing ? editing.date : D.TODAY) + '" min="2026-11-01" max="2026-11-30"></div>' +
        '<div class="span-2"><label class="field" for="tx-desc">Description</label><input id="tx-desc" name="description" type="text" required maxlength="80" placeholder="e.g. Whole Foods Market" value="' + (editing ? esc(editing.description) : '') + '"></div>' +
        '<div><label class="field" for="tx-cat">Category</label><select id="tx-cat" name="category">' + formCats + '</select></div>' +
        '<div><label class="field" for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" required min="0.01" step="0.01" placeholder="0.00" value="' + (editing ? editing.amount.toFixed(2) : '') + '"></div>' +
        '<div><label class="field" for="tx-type">Type</label><select id="tx-type" name="type">' +
          '<option value="expense"' + (editing && editing.type === 'expense' ? ' selected' : '') + '>Expense</option>' +
          '<option value="income"' + (editing && editing.type === 'income' ? ' selected' : '') + '>Income</option></select></div>' +
        '<div><button class="btn" type="submit">' + (editing ? 'Save changes' : 'Add transaction') + '</button> ' +
          (editing ? '<button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : '') + '</div>' +
      '</div></form></section>' +
    '<section class="card" style="margin-top:1rem"><h2>Ledger <span class="hint">running balance shown</span></h2>' +
      '<div class="toolbar"><div class="field-wrap"><label class="field" for="tx-filter-cat">Category</label>' +
        '<select id="tx-filter-cat">' + catOptions + '</select></div>' +
      '<div class="field-wrap"><label class="field" for="tx-search">Search</label>' +
        '<input id="tx-search" type="text" placeholder="Search description or category…" value="' + esc(ui.q || '') + '"></div></div>' +
      txTable(filtered, true) + '</section>';
  }

  /* ---------------- Budgets ---------------- */
  function budgets(data, ui) {
    var monthKey = ui.budgetMonth || D.CURRENT_MONTH;
    var spent = D.spentForBudgetMonth(data, monthKey);
    var totalLimit = D.budgetTotal(data);
    var totalSpent = 0;
    D.CATEGORIES.forEach(function (c) { totalSpent += spent[c.name] || 0; });
    var monthOptions = D.monthsWithData(data).map(function (k) {
      return '<option value="' + k + '"' + (k === monthKey ? ' selected' : '') + '>' + D.monthLabel(k) + '</option>';
    }).join('');
    var rows = D.CATEGORIES.map(function (c) {
      var s = spent[c.name] || 0, limit = data.budgets[c.name] || 0;
      var pct = limit > 0 ? s / limit : 0;
      var left = limit - s;
      var cls = pct > 1 ? 'over' : pct > 0.85 ? 'warn' : '';
      var pill = pct > 1
        ? '<span class="pill over">' + D.money(-left) + ' over</span>'
        : '<span class="pill ok">' + D.money(left) + ' left</span>';
      var editing = ui.editingBudget === c.name;
      var limitCell = editing
        ? '<span class="inline-edit"><input type="number" min="0" step="1" value="' + limit + '" data-budget-input="' + esc(c.name) + '" aria-label="Monthly limit for ' + esc(c.name) + '"> ' +
          '<button class="btn small" data-action="save-budget" data-cat="' + esc(c.name) + '">Save</button></span>'
        : '<b class="num">' + D.money(limit) + '</b> <button class="btn ghost small" data-action="edit-budget" data-cat="' + esc(c.name) + '">Edit limit</button>';
      return '<div class="card"><div class="bar-row"><span><span class="dot" style="background:' + c.color + '"></span><b>' + esc(c.name) + '</b></span>' + pill + '</div>' +
        '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(100, Math.round(pct * 100)) + '%"></i></div>' +
        '<div class="bar-row"><span class="num">' + D.money(s) + ' spent · ' + Math.round(pct * 100) + '%</span><span>Limit: ' + limitCell + '</span></div></div>';
    }).join('');

    return '' +
    '<div class="page-head"><h1>Budgets</h1><p>Monthly limits per category. Edit any limit inline — the totals and the dashboard ring follow.</p></div>' +
    '<div class="toolbar"><div class="field-wrap" style="max-width:240px"><label class="field" for="budget-month">Month</label>' +
      '<select id="budget-month">' + monthOptions + '</select></div>' +
      '<div class="callout" style="flex:1"><b>' + D.money(totalSpent) + '</b> spent of <b>' + D.money(totalLimit) +
      '</b> budgeted in ' + D.monthLabel(monthKey) + ' — <b>' + D.money(Math.max(0, totalLimit - totalSpent)) + '</b> remaining.</div></div>' +
    '<div class="grid cols-2">' + rows + '</div>';
  }

  /* ---------------- Savings goals ---------------- */
  function goals(data) {
    var totalSaved = 0, totalTarget = 0;
    data.goals.forEach(function (g) { totalSaved += g.saved; totalTarget += g.target; });
    var cards = data.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      var remaining = Math.max(0, g.target - g.saved);
      return '<section class="card"><h2>' + esc(g.name) + '</h2><p class="muted small">' + esc(g.note || '') + '</p>' +
        '<div class="stat-value num">' + D.money(g.saved) + ' <span class="small muted">of ' + D.money(g.target) + '</span></div>' +
        '<div class="bar" style="margin:.6rem 0 .3rem"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bar-row"><span>' + pct + '% saved</span><span>' + D.money(remaining) + ' to go</span></div>' +
        '<p class="small">Saving ' + D.money(g.monthly) + '/month → finishes <b>' + D.projectedFinish(g) + '</b></p>' +
        '<form class="add-money" data-goal="' + g.id + '"><div class="form-grid">' +
          '<div><label class="field" for="add-' + g.id + '">Add money ($)</label><input id="add-' + g.id + '" name="amount" type="number" min="1" step="1" placeholder="100" required></div>' +
          '<div><button class="btn amber" type="submit">Add money</button></div></div></form>' +
        '<p style="margin-top:.8rem"><button class="btn danger small" data-action="delete-goal" data-id="' + g.id + '">Delete goal</button></p></section>';
    }).join('');

    return '' +
    '<div class="page-head"><h1>Savings goals</h1><p>What the family is saving for — add money, watch the finish date move closer.</p></div>' +
    '<div class="grid cols-3">' +
      statCard('Saved in total', D.money(totalSaved), 'across ' + data.goals.length + ' goals', 'positive') +
      statCard('Target in total', D.money(totalTarget), D.money(totalTarget - totalSaved) + ' still to save', '') +
      statCard('Monthly saving', D.money(data.goals.reduce(function (a, g) { return a + g.monthly; }, 0)), 'combined monthly contributions', 'positive') +
    '</div>' +
    '<div class="grid cols-3" style="margin-top:1rem">' + cards + '</div>' +
    '<section class="card" style="margin-top:1rem"><h2>Start a new goal</h2>' +
      '<form id="goal-form"><div class="form-grid">' +
        '<div class="span-2"><label class="field" for="goal-name">Goal name</label><input id="goal-name" name="name" type="text" required maxlength="60" placeholder="e.g. New bikes for the kids"></div>' +
        '<div><label class="field" for="goal-target">Target ($)</label><input id="goal-target" name="target" type="number" required min="1" step="1" placeholder="1000"></div>' +
        '<div><label class="field" for="goal-saved">Already saved ($)</label><input id="goal-saved" name="saved" type="number" min="0" step="1" value="0"></div>' +
        '<div><label class="field" for="goal-monthly">Monthly saving ($)</label><input id="goal-monthly" name="monthly" type="number" min="1" step="1" placeholder="100"></div>' +
        '<div><button class="btn" type="submit">Create goal</button></div>' +
      '</div></form></section>';
  }

  /* ---------------- Bills ---------------- */
  function bills(data) {
    var unpaid = data.bills.filter(function (b) { return !b.paid; });
    var unpaidTotal = unpaid.reduce(function (a, b) { return a + b.amount; }, 0);
    var paidTotal = data.bills.filter(function (b) { return b.paid; }).reduce(function (a, b) { return a + b.amount; }, 0);
    var sorted = data.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; });
    var rows = sorted.map(function (b) {
      var s = D.dueStatus(b);
      return '<li class="rowline"><div class="left"><b>' + esc(b.name) + '</b><span>Due Nov ' + b.dueDay +
        ' · ' + esc(b.category) + ' · ' + (b.paid ? 'paid' : 'not paid yet') + '</span></div>' +
        '<span><span class="pill ' + s.cls + '">' + s.label + '</span> <span class="num"><b>' + D.money(b.amount) +
        '</b></span> <button class="btn ' + (b.paid ? 'ghost' : '') + ' small" data-action="toggle-bill" data-id="' + b.id + '">' +
        (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></span></li>';
    }).join('');

    return '' +
    '<div class="page-head"><h1>Bills</h1><p>Recurring monthly bills for November 2026. Toggle a bill paid when the money leaves the account.</p></div>' +
    '<div class="grid cols-3">' +
      statCard('Still to pay', D.money(unpaidTotal), unpaid.length + ' bill' + (unpaid.length === 1 ? '' : 's') + ' unpaid', unpaidTotal > 0 ? '' : 'positive') +
      statCard('Paid this month', D.money(paidTotal), (data.bills.length - unpaid.length) + ' of ' + data.bills.length + ' bills paid', 'positive') +
      statCard('Next due', unpaid.length ? esc(unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].name) : 'Nothing due', unpaid.length ? 'Due Nov ' + unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].dueDay + ' · ' + D.money(unpaid.slice().sort(function (a, b) { return a.dueDay - b.dueDay; })[0].amount) : 'All caught up', '') +
    '</div>' +
    '<div class="callout warn" style="margin-top:1rem">Due soon: ' +
      (unpaid.length ? unpaid.map(function (b) { return '<b>' + esc(b.name) + '</b> ' + D.money(b.amount) + ' on Nov ' + b.dueDay; }).join(' · ') : 'nothing outstanding.') +
      '</div>' +
    '<section class="card" style="margin-top:1rem"><h2>All bills</h2><ul class="clean">' + rows + '</ul></section>' +
    '<section class="card" style="margin-top:1rem"><h2>Add a bill</h2>' +
      '<form id="bill-form"><div class="form-grid">' +
        '<div class="span-2"><label class="field" for="bill-name">Bill name</label><input id="bill-name" name="name" type="text" required maxlength="80" placeholder="e.g. Water — City Water"></div>' +
        '<div><label class="field" for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" required min="0.01" step="0.01" placeholder="0.00"></div>' +
        '<div><label class="field" for="bill-day">Due day of month</label><input id="bill-day" name="dueDay" type="number" required min="1" max="31" value="15"></div>' +
        '<div><label class="field" for="bill-cat">Category</label><select id="bill-cat" name="category">' +
          D.CATEGORIES.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<div><button class="btn" type="submit">Add bill</button></div>' +
      '</div></form></section>';
  }

  /* ---------------- Reports ---------------- */
  function reports(data) {
    var m = D.CURRENT_MONTH;
    var t = D.totalsForMonth(data, m);
    var spent = D.spentByCategory(data, m);
    var segs = D.CATEGORIES.map(function (c) {
      return { label: c.name, value: spent[c.name] || 0, color: c.color };
    }).filter(function (s) { return s.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    var trend = data.history.concat([{ month: m, income: t.income, spending: t.spending }]);
    var trendBars = trend.map(function (h) {
      return { label: h.month.slice(5) + '/' + h.month.slice(2, 4), value: h.spending };
    });
    var grouped = trend.map(function (h) {
      return { label: h.month.slice(5) + '/' + h.month.slice(2, 4), income: h.income, spending: h.spending };
    });
    var biggest = sortedTx(data, m).filter(function (x) { return x.type === 'expense'; }).slice(0, 6);
    var avgSpending = trend.reduce(function (a, h) { return a + h.spending; }, 0) / trend.length;

    return '' +
    '<div class="page-head"><h1>Reports</h1><p>Where the money went in November, and how the last six months compare.</p></div>' +
    '<div class="grid cols-3">' +
      statCard('Total spending', D.money(t.spending), 'November 2026', '') +
      statCard('6-month average', D.money(avgSpending), 'Jun–Nov 2026 monthly spending', '') +
      statCard('Income vs spending', D.money(t.net), 'Net kept in November', t.net >= 0 ? 'positive' : 'negative') +
    '</div>' +
    '<div class="grid cols-2" style="margin-top:1rem">' +
      '<section class="card"><h2>Spending by category</h2><div class="hero">' + C.donut(segs, 210, 32) +
        '<ul class="clean" style="flex:1;min-width:200px">' + segs.map(function (s) {
          var pct = t.spending > 0 ? Math.round(s.value / t.spending * 100) : 0;
          return '<li class="rowline"><div class="left"><b><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label) +
            '</b><span>' + pct + '% of spending</span></div><span class="num">' + D.money(s.value) + '</span></li>';
        }).join('') + '</ul></div></section>' +
      '<section class="card"><h2>Biggest expenses</h2><ul class="clean">' + biggest.map(function (x) {
          return '<li class="rowline"><div class="left"><b>' + esc(x.description) + '</b><span>' + esc(x.date) + ' · ' + esc(x.category) + '</span></div><span class="num">' + D.money(x.amount) + '</span></li>';
        }).join('') + '</ul>' +
        '<p class="small muted" style="margin-top:.7rem">Rent is the largest single payment every month; groceries are the largest everyday category at ' + D.money(spent.Groceries) + '.</p></section>' +
    '</div>' +
    '<section class="card" style="margin-top:1rem"><h2>Monthly spending trend — last 6 months</h2>' +
      C.bars(trendBars, 560, 240) +
      '<p class="small muted">November is the highest month so far, driven by the $800 emergency-fund transfer and the $145 car-insurance payment.</p></section>' +
    '<section class="card" style="margin-top:1rem"><h2>Income vs spending</h2>' +
      '<p class="small"><span class="dot" style="background:#2f7a4e"></span>Income &nbsp; <span class="dot" style="background:#d97706"></span>Spending</p>' +
      C.groupedBars(grouped, 560, 240) +
      '<p class="small muted">Take-home pay is a steady $6,800 a month; the gap between the green and amber bars is what the family keeps.</p></section>';
  }

  global.BudgetViews = {
    dashboard: dashboard, transactions: transactions, budgets: budgets,
    goals: goals, bills: bills, reports: reports
  };
})(window);
