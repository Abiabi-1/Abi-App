// Round 64 (one whole app): prepares the scripts of an embedded page so they run inside the main page as if they were
// still the page's own globals. Reads JSON {scripts:[source...]} on stdin, writes JSON {code, names} on stdout.
//  - top-level `function f(){}` becomes `f = (function f(){});` at the start of its script (same hoisting as before, and
//    the global binding can still be replaced later by `window.f = …`, exactly like in the old embedded page);
//  - the names of every global `var` / function are listed, so the page's global object can claim them.
const path = require('path');
const parser = require(require.resolve('@babel/parser', { paths: [path.join(__dirname, '..', '..', 'app')] }));
let input = '';
process.stdin.on('data', d => { input += d; });
process.stdin.on('end', () => {
  const { scripts } = JSON.parse(input);
  const names = new Set();
  const out = scripts.map((src, i) => {
    let ast;
    try { ast = parser.parse(src, { sourceType: 'script', allowReturnOutsideFunction: false, errorRecovery: false }); }
    catch (e) { throw new Error('script ' + i + ': ' + e.message); }
    const fns = [];
    // collect global `var` names (anywhere outside functions) and top-level function declarations
    const walk = (node, top) => {
      if (!node || typeof node.type !== 'string') return;
      if (/Function/.test(node.type) && node.type !== 'FunctionDeclaration') return;   // own scope
      if (node.type === 'FunctionDeclaration') { if (top) { names.add(node.id.name); fns.push(node); } return; }
      if (node.type === 'VariableDeclaration' && node.kind === 'var') node.declarations.forEach(d => ids(d.id).forEach(n => names.add(n)));
      if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') return;
      for (const k of Object.keys(node)) {
        if (k === 'loc' || k === 'start' || k === 'end' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments') continue;
        const v = node[k];
        if (Array.isArray(v)) v.forEach(c => walk(c, false)); else if (v && typeof v.type === 'string') walk(v, false);
      }
    };
    const ids = p => { if (!p) return []; if (p.type === 'Identifier') return [p.name]; if (p.type === 'ObjectPattern') return p.properties.flatMap(q => ids(q.value || q.argument)); if (p.type === 'ArrayPattern') return p.elements.flatMap(ids); if (p.type === 'AssignmentPattern') return ids(p.left); if (p.type === 'RestElement') return ids(p.argument); return []; };
    ast.program.body.forEach(n => walk(n, true));
    // move the top-level function declarations to the start of their script, as assignments
    let s = src; const hoisted = [];
    fns.slice().sort((a, b) => b.start - a.start).forEach(f => {
      const txt = src.slice(f.start, f.end);
      hoisted.unshift(f.id.name + ' = (' + txt + ');');
      s = s.slice(0, f.start) + txt.replace(/[^\n]/g, ' ') + s.slice(f.end);   // keep line numbers
    });
    return hoisted.join('\n') + (hoisted.length ? '\n' : '') + s;
  });
  process.stdout.write(JSON.stringify({ code: out, names: Array.from(names) }));
});
