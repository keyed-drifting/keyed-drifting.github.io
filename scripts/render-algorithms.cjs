// Generate static, selectable algorithms from the paper's unchanged LaTeX.
// KaTeX is a build-time dependency only: the website loads no math JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const katex = require(process.argv[2] || 'katex');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(__dirname, 'algorithms.tex'), 'utf8');
const colors = { poscolor: '#0072B2', negcolor: '#D55E00', keycolor: '#009E73', gencolor: '#000000' };
// Every expression is already rendered in math mode, so ensuremath is an identity.
const macros = { '\\ensuremath': '#1' };

for (const line of source.split('\n')) {
  const match = line.match(/^\\newcommand\{(\\\w+)\}\{(.*)\}\s*$/);
  if (!match) continue;
  macros[match[1]] = match[2].replace(/\\textcolor\{(\w+)\}/g, (_, name) => `\\textcolor{${colors[name]}}`);
}

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(text) {
  const expression = /\\\((.*?)\\\)|\$([^$]*?)\$/g;
  let result = '', cursor = 0, match;
  while ((match = expression.exec(text))) {
    result += escape(text.slice(cursor, match.index));
    const tex = match[1] ?? match[2];
    const after = match.index + match[0].length;
    const punctuation = text.slice(after).match(/^[.,;:]/)?.[0] || '';
    result += `<span class="algorithm-math">${katex.renderToString(tex, {
      macros, output: 'htmlAndMathml', throwOnError: true, strict: 'error', trust: false
    })}${escape(punctuation)}</span>`;
    cursor = after + punctuation.length;
    expression.lastIndex = cursor;
  }
  return result + escape(text.slice(cursor));
}

const algorithms = [...source.matchAll(/\\caption\{([^\n]*)\}\s*\\begin\{algorithmic\}\[1\]([\s\S]*?)\\end\{algorithmic\}/g)];
if (algorithms.length !== 2) throw new Error('Expected exactly two original algorithms.');
const html = algorithms.map((algorithm, index) => {
  const title = algorithm[1];
  const commands = [...algorithm[2].matchAll(/\\(Require|State|For|EndFor|If|Else|EndIf)\b([\s\S]*?)(?=\\(?:Require|State|For|EndFor|If|Else|EndIf)\b|$)/g)];
  let input = '', depth = 0;
  const lines = [];
  for (const command of commands) {
    const type = command[1];
    const text = command[2].trim().replace(/\s+/g, ' ');
    if (type === 'Require') { input = `<strong>Input:</strong> ${inline(text)}`; continue; }
    if (type === 'EndFor' || type === 'EndIf' || type === 'Else') depth--;
    let content;
    if (type === 'For') content = `<strong>for</strong> ${inline(text.slice(1, -1))} <strong>do</strong>`;
    else if (type === 'If') content = `<strong>if</strong> ${inline(text.slice(1, -1))} <strong>then</strong>`;
    else if (type === 'EndFor') content = '<strong>end for</strong>';
    else if (type === 'EndIf') content = '<strong>end if</strong>';
    else if (type === 'Else') content = '<strong>else</strong>';
    else content = inline(text);
    lines.push(`<li${depth ? ' class="indented"' : ''}>${content}</li>`);
    if (type === 'For' || type === 'If' || type === 'Else') depth++;
  }
  if (lines.length !== [16, 8][index]) throw new Error(`Algorithm ${index + 1}: unexpected line count.`);
  const caption = `Algorithm ${index + 1}: ${title}`;
  return `<details class="algorithm">
          <summary><span class="algorithm-summary"><span class="detail-index">Algorithm ${index + 1}:</span> <span class="algorithm-caption">${escape(title)}</span></span><span class="disclosure-icon" aria-hidden="true"></span></summary>
          <div class="algorithm-body" role="region" aria-label="${escape(caption)}" tabindex="0">
            <p class="algorithm-input">${input}</p>
            <ol class="algorithm-lines">
              ${lines.join('\n              ')}
            </ol>
          </div>
        </details>`;
}).join('\n        ');

const file = path.join(root, 'index.html');
let page = fs.readFileSync(file, 'utf8');
const start = '<!-- GENERATED ALGORITHMS: scripts/algorithms.tex -->';
const end = '<!-- END GENERATED ALGORITHMS -->';
const generated = `${start}\n        <div class="algorithms">${html}</div>\n        ${end}`;
if (page.includes(start)) {
  page = page.slice(0, page.indexOf(start)) + generated + page.slice(page.indexOf(end) + end.length);
} else {
  const original = /<div class="algorithms">[\s\S]*?<\/details><\/div>/;
  if (!original.test(page)) throw new Error('Cannot locate the original algorithm blocks.');
  page = page.replace(original, generated);
}
fs.writeFileSync(file, page);
console.log('Rendered 16 training steps and 8 planning steps from the original LaTeX.');
