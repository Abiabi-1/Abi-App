// Round 47: one open deal (Interested) in Day End for tests that need a non-won deal
(function () {
  try {
    if (localStorage.getItem('__seed47o')) return; localStorage.setItem('__seed47o', '1');
    var R = null; try { R = JSON.parse(localStorage.getItem('dayEndReport_v6')); } catch (e) {}
    if (!R || !R.days) R = { v: 6, days: {} };
    var dk = '2026-11-10'; R.days[dk] = R.days[dk] || { shiftStart: '09:00', shiftEnd: '21:00', hours: {} };
    var h = R.days[dk].hours['10:00'] = R.days[dk].hours['10:00'] || { tasks: [], calls: [], whatsapp: [], tickets: [], other: [] };
    (h.tasks = h.tasks || []).unshift({ number: 'https://app.hubspot.com/contacts/1/deal/102', deal: 'Seed Open Co', notes: 'asked about plan', stage: 'Interested' });
    localStorage.setItem('dayEndReport_v6', JSON.stringify(R));
  } catch (e) {}
})();
