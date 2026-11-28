// Round 47: sample data has no deals/tasks behind phone numbers any more, so tests that need "some deals + tasks" seed them (names only, no numbers).
(function () {
  try {
    if (localStorage.getItem('__seed47d')) return; localStorage.setItem('__seed47d', '1');
    var o = {}; try { o = JSON.parse(localStorage.getItem('deals_v1') || '{}') || {}; } catch (e) {}
    var man = (o.manual || []).slice(), now = Date.now();
    ['Int Co', 'Demo Co', 'Quiet Co', 'Lead Co'].forEach(function (n, i) { man.push({ id: 'sd' + i, name: n, number: '', email: '', plan: i === 3 ? '' : (i % 2 ? 'Starter' : 'Professional'), billing: i === 3 ? '' : 'Monthly', regs: '1', price: i === 3 ? '' : '29', mvr: '', pipeline: 'sales', stage: ['Interested', 'Demo Completed', 'Interested', 'Lead'][i], notes: '', ts: now - i * 1000 }); });
    o.v = 1; o.pipelines = o.pipelines || []; o.place = o.place || {}; o.notes = o.notes || {}; o.manual = man;
    localStorage.setItem('deals_v1', JSON.stringify(o));
    var t = {}; try { t = JSON.parse(localStorage.getItem('followTasks_v1') || '{}') || {}; } catch (e) {}
    var d = new Date(), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    t.tasks = (t.tasks || []).concat([{ id: 'st1', title: 'Seed task one', due: ds }, { id: 'st2', title: 'Seed task two', due: ds }, { id: 'st3', title: 'Seed task three', due: ds }]);
    localStorage.setItem('followTasks_v1', JSON.stringify(t));
  } catch (e) {}
})();
