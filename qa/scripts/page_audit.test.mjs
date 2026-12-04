// Self-check for page_audit.js: runs it in headless Chrome against a page with known defects.
//   node scripts/page_audit.test.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const audit = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'page_audit.js'), 'utf8');
const og = {
  title: 'Original title', breadcrumb: 'Home / Blog / Articles',
  controls: ['Save', 'Export CSV'], headings: ['Profile'], tableHeaders: ['Avg. UVM'],
  inputs: [{ label: 'First name', tag: 'input', type: 'text', maxlength: '30', required: true, value: '' }],
  newTab: ['Export CSV'], sticky: [],
};
const html = `<!doctype html><title>Clone title</title>
<body style="margin:0;height:3000px">
<nav class="breadcrumb">Home / Blog</nav>
<h1>Profile</h1><h2>Up next</h2>
<a href="https://facebook.com/x">Facebook</a>
<a href="https://help.example.com" style="cursor:not-allowed">Help Center</a>
<a href="/trends">Trends</a>
<a href="#">Dead link</a>
<button id="save">Save</button>
<button id="logout" style="cursor:pointer">Log out</button>
<div style="cursor:pointer"><span>Looks clickable</span></div>
<form><label for="fn">First name</label><input id="fn" maxlength="50">
<select aria-label="State"><option>NY</option></select><input type="date" aria-label="Start"><textarea aria-label="Notes"></textarea></form>
<table><tr><th>UVM</th></tr></table>
<p>Internal Server Error</p><p>Test User</p><p>aaaaa</p><p>As of Oct-24-2026 5:30:00AM GMT+5:30</p>
<div style="width:140px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">A very long label that will certainly be clipped here</div>
<div style="width:5000px;height:1px"></div>
<div role="dialog" style="position:fixed;top:10px;left:10px;width:200px;height:100px">Currency</div>
<pre id="out"></pre>
<script>
document.getElementById('save')['__reactProps$t'] = { onClick() {} };
document.getElementById('out').textContent = JSON.stringify((${audit})(${JSON.stringify(og)}));
</script></body>`;

const dir = mkdtempSync(join(tmpdir(), 'qa-audit-'));
const page = join(dir, 'fixture.html');
writeFileSync(page, html);
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(dir, 'profile')}`, '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const r = JSON.parse(unescape(dom.match(/<pre id="out">([\s\S]*?)<\/pre>/)[1]));
const texts = (list) => list.map((x) => x.text);

assert.deepEqual(texts(r.externalLinks.filter((l) => !l.disabledLike)), ['Facebook'], 'live external link');
assert.deepEqual(texts(r.authControls.filter((c) => !c.blocked)), ['Log out'], 'unblocked logout');
assert.ok(texts(r.deadControls).includes('Dead link'), 'dead anchor');
assert.ok(!texts(r.deadControls).includes('Save'), 'handled button is not dead');
assert.ok(texts(r.pointerNoControl).includes('Looks clickable'), 'pointer on a non-control');
assert.deepEqual(r.nativeControls.map((n) => n.label), ['State', 'Start'], 'native select + date');
assert.equal(r.inputs.find((i) => i.label === 'Notes').resize, 'both', 'resizable textarea');
assert.equal(r.layout.horizontalScroll, true, 'page-level horizontal scroll');
assert.equal(r.layout.modalWithoutScrollLock, true, 'background scrolls under dialog');
assert.ok(r.truncated.some((t) => t.text.startsWith('A very long label')), 'clipped text');
assert.deepEqual([...new Set(r.suspectText.map((s) => s.kind))].sort(), ['backend-leak', 'repeated-letters', 'test-data']);
assert.equal(r.timeStrings.length, 1, 'time zone string');
assert.deepEqual(r.ogDiff.title, { og: 'Original title', clone: 'Clone title' });
assert.deepEqual(r.ogDiff.breadcrumb, { og: 'Home / Blog / Articles', clone: 'Home / Blog' });
assert.deepEqual(r.ogDiff.missingControls, ['Export CSV']);
assert.ok(r.ogDiff.extraControls.includes('Dead link'));
assert.deepEqual(r.ogDiff.extraHeadings, ['Up next']);
assert.deepEqual(r.ogDiff.missingTableHeaders, ['Avg. UVM']);
assert.ok(r.ogDiff.inputMismatches.some((m) => m.field === 'maxlength' && m.og === '30' && m.clone === '50'));
assert.deepEqual(r.ogDiff.newTabOnlyInOg, ['Export CSV']);
console.log('page_audit.js ok');
