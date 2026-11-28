// Round 47: the sample data no longer has deal names behind phone numbers, so tests that need "the first deal" seed one.
(function () {
  try {
    if (localStorage.getItem('__seed47')) return;
    localStorage.setItem('__seed47', '1');
    var t = new Date(); var d = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    var cur = null; try { cur = JSON.parse(localStorage.getItem('dealsTracker_v1')); } catch (e) {}
    if (!Array.isArray(cur)) cur = [];
    cur.unshift({ id: 'seed47a', day: d, number: 'https://app.hubspot.com/contacts/1/deal/101', deal: 'Seed Cafe', notes: 'seed', plan: 'Starter', price: '29', stage: 'Closed Won All' });
    localStorage.setItem('dealsTracker_v1', JSON.stringify(cur));
  } catch (e) {}
})();
