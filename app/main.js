/* Maple & Main — hash router + event wiring.
   One state object (BudgetData.load) is re-rendered on every change,
   so all six pages always show the same figures. */
(function () {
  'use strict';
  var D = window.BudgetData;
  var V = window.BudgetViews;

  var data = D.load();
  var ui = { route: 'dashboard', cat: '', q: '', editingId: null, editingBudget: null, budgetMonth: D.CURRENT_MONTH };

  var app = document.getElementById('app');
  var monthPill = document.getElementById('month-pill');

  function routeFromHash() {
    var h = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0];
    var known = ['dashboard', 'transactions', 'budgets', 'goals', 'bills', 'reports'];
    if (!h) return 'dashboard';
    return known.indexOf(h) === -1 ? 'dashboard' : h;
  }

  function render() {
    ui.route = routeFromHash();
    var html;
    if (ui.route === 'transactions') html = V.transactions(data, ui);
    else if (ui.route === 'budgets') html = V.budgets(data, ui);
    else if (ui.route === 'goals') html = V.goals(data);
    else if (ui.route === 'bills') html = V.bills(data);
    else if (ui.route === 'reports') html = V.reports(data);
    else html = V.dashboard(data);
    app.innerHTML = html;
    document.querySelectorAll('.mainnav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === ui.route);
    });
    if (monthPill) monthPill.textContent = D.monthLabel(D.CURRENT_MONTH);
    var search = document.getElementById('tx-search');
    if (search) search.addEventListener('input', function () { ui.q = search.value; renderLedgerOnly(); });
    var catSel = document.getElementById('tx-filter-cat');
    if (catSel) catSel.addEventListener('change', function () { ui.cat = catSel.value; render(); });
    var monthSel = document.getElementById('budget-month');
    if (monthSel) monthSel.addEventListener('change', function () { ui.budgetMonth = monthSel.value; ui.editingBudget = null; render(); });
    wireForms();
  }

  /* Re-render only the ledger section while typing a search, so the
     search box keeps focus instead of being rebuilt on every keystroke. */
  function renderLedgerOnly() {
    var html = V.transactions(data, ui);
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    // The ledger is the last card on the Transactions page (after the
    // three stat cards and the add-transaction form card).
    var tmpCards = tmp.querySelectorAll('section.card');
    var newCard = tmpCards[tmpCards.length - 1];
    var cards = app.querySelectorAll('section.card');
    var liveCard = cards[cards.length - 1];
    if (newCard && liveCard) {
      liveCard.replaceWith(newCard);
      var search = document.getElementById('tx-search');
      if (search) {
        search.focus();
        search.setSelectionRange(search.value.length, search.value.length);
        search.addEventListener('input', function () { ui.q = search.value; renderLedgerOnly(); });
      }
      var catSel = document.getElementById('tx-filter-cat');
      if (catSel) catSel.addEventListener('change', function () { ui.cat = catSel.value; render(); });
    } else {
      render();
    }
  }

  function wireForms() {
    var txForm = document.getElementById('tx-form');
    if (txForm) txForm.addEventListener('submit', onTxSubmit);
    var goalForm = document.getElementById('goal-form');
    if (goalForm) goalForm.addEventListener('submit', onGoalSubmit);
    var billForm = document.getElementById('bill-form');
    if (billForm) billForm.addEventListener('submit', onBillSubmit);
    document.querySelectorAll('form.add-money').forEach(function (f) {
      f.addEventListener('submit', onAddMoney);
    });
  }

  function onTxSubmit(e) {
    e.preventDefault();
    var f = e.target;
    var amount = Math.round(parseFloat(f.amount.value) * 100) / 100;
    if (!amount || amount <= 0) { alert('Enter an amount greater than zero.'); return; }
    var editingId = f.getAttribute('data-editing');
    if (editingId) {
      var t = data.transactions.filter(function (x) { return x.id === Number(editingId); })[0];
      if (t) {
        t.date = f.date.value; t.description = f.description.value.trim();
        t.category = f.category.value; t.amount = amount; t.type = f.type.value;
      }
      ui.editingId = null;
    } else {
      data.transactions.push({
        id: D.nextId(data), date: f.date.value, description: f.description.value.trim(),
        category: f.category.value, amount: amount, type: f.type.value
      });
    }
    D.save(data);
    render();
  }

  function onGoalSubmit(e) {
    e.preventDefault();
    var f = e.target;
    data.goals.push({
      id: D.nextGoalId(data), name: f.name.value.trim(),
      target: Math.round(parseFloat(f.target.value) * 100) / 100,
      saved: Math.round(parseFloat(f.saved.value || '0') * 100) / 100,
      monthly: Math.round(parseFloat(f.monthly.value) * 100) / 100,
      note: 'Created in November 2026.'
    });
    D.save(data);
    render();
  }

  function onBillSubmit(e) {
    e.preventDefault();
    var f = e.target;
    data.bills.push({
      id: D.nextBillId(data), name: f.name.value.trim(),
      amount: Math.round(parseFloat(f.amount.value) * 100) / 100,
      dueDay: Number(f.dueDay.value), category: f.category.value, paid: false
    });
    D.save(data);
    render();
  }

  function onAddMoney(e) {
    e.preventDefault();
    var f = e.target;
    var amount = Math.round(parseFloat(f.amount.value) * 100) / 100;
    if (!amount || amount <= 0) { alert('Enter an amount greater than zero.'); return; }
    var g = data.goals.filter(function (x) { return x.id === f.getAttribute('data-goal'); })[0];
    if (g) { g.saved = Math.round((g.saved + amount) * 100) / 100; }
    D.save(data);
    render();
  }

  app.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'delete-tx') {
      var id = Number(btn.getAttribute('data-id'));
      if (confirm('Delete this transaction?')) {
        data.transactions = data.transactions.filter(function (t) { return t.id !== id; });
        if (ui.editingId === id) ui.editingId = null; // never keep editing a deleted row
        D.save(data);
        render();
      }
    } else if (action === 'edit-tx') {
      ui.editingId = Number(btn.getAttribute('data-id'));
      render();
      var desc = document.getElementById('tx-desc');
      if (desc) desc.focus();
    } else if (action === 'cancel-edit') {
      ui.editingId = null;
      render();
    } else if (action === 'edit-budget') {
      ui.editingBudget = btn.getAttribute('data-cat');
      render();
      var input = document.querySelector('[data-budget-input]');
      if (input) { input.focus(); input.select(); }
    } else if (action === 'save-budget') {
      var cat = btn.getAttribute('data-cat');
      var input = document.querySelector('[data-budget-input="' + cat + '"]');
      var val = input ? Math.round(parseFloat(input.value) * 100) / 100 : NaN;
      if (!isNaN(val) && val >= 0) { data.budgets[cat] = val; D.save(data); }
      ui.editingBudget = null;
      render();
    } else if (action === 'toggle-bill') {
      var b = data.bills.filter(function (x) { return x.id === btn.getAttribute('data-id'); })[0];
      if (b) { b.paid = !b.paid; D.save(data); render(); }
    } else if (action === 'delete-goal') {
      var gid = btn.getAttribute('data-id');
      var g = data.goals.filter(function (x) { return x.id === gid; })[0];
      if (g && confirm('Delete the "' + g.name + '" goal?')) {
        data.goals = data.goals.filter(function (x) { return x.id !== gid; });
        D.save(data);
        render();
      }
    }
  });

  var resetBtn = document.getElementById('reset-data');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (confirm('Restore the November 2026 example data? Your edits will be lost.')) {
      data = D.reset();
      ui.editingId = null; ui.editingBudget = null; ui.cat = ''; ui.q = '';
      render();
    }
  });

  window.addEventListener('hashchange', function () {
    ui.editingId = null; ui.editingBudget = null;
    render();
  });

  render();
})();
