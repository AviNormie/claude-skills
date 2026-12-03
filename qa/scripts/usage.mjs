// Token and cost summary for one /qa run, read from Claude Code's own transcripts.
//   node scripts/usage.mjs --since <ISO time the run started> [--session <id>] [--json]
// Counts the main session and every subagent it spawned. Cost is an estimate at API list prices
// (on a subscription nothing is billed per token); the last reply of the run is not in the
// transcript yet when this runs, so totals come out slightly low.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// USD per million tokens: [input, output, cache read]. Cache writes are 1.25x input (5 min) and 2x input (1 h).
// First matching prefix wins. Cached 2026-10-06 from the claude-api skill; update when prices change.
const PRICES = [
  ['claude-fable-5-1', [10, 50, 0.25]],
  ['claude-fable-5-', [10, 50, 0.25]], // later Fable 5.x: assumed at 5.1 rates
  ['claude-fable-5', [10, 50, 1]],
  ['claude-opus-5-5', [4, 20, 0.2]],
  ['claude-opus', [5, 25, 0.5]],
  ['claude-sonnet-5', [2, 10, 0.2]],
  ['claude-sonnet', [3, 15, 0.3]],
  ['claude-haiku-5-5', [0.1, 0.5, 0.01]],
  ['claude-haiku', [1, 5, 0.1]],
];
const priceOf = (model) => (PRICES.find(([prefix]) => model.startsWith(prefix)) || [])[1] || null;

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const session = arg('session') || process.env.CLAUDE_CODE_SESSION_ID;
const since = arg('since') ? new Date(arg('since')) : new Date(0);
if (!session || Number.isNaN(since.getTime())) {
  console.error('usage: node usage.mjs --since <ISO time> [--session <id>] [--json]');
  process.exit(1);
}

// Locate <projects>/<slug>/<session>.jsonl plus everything under <session>/ (subagent transcripts).
const projects = join(homedir(), '.claude', 'projects');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.jsonl') ? [p] : [];
});
const files = [];
for (const slug of readdirSync(projects)) {
  const main = join(projects, slug, `${session}.jsonl`);
  if (!existsSync(main)) continue;
  files.push({ path: main, sub: false });
  const dir = join(projects, slug, session);
  if (existsSync(dir)) files.push(...walk(dir).map((path) => ({ path, sub: true })));
}
if (!files.length) {
  console.error(`no transcript found for session ${session}`);
  process.exit(1);
}

// One API response is logged once per content block with the same usage: keep one per message id.
const messages = new Map();
const sessionTotal = { tokens: 0 };
for (const { path, sub } of files) {
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(line); } catch { continue; }
    const m = d.message;
    if (d.type !== 'assistant' || !m || !m.usage || !m.id) continue;
    messages.set(m.id, { model: m.model || 'unknown', usage: m.usage, sub, inRun: new Date(d.timestamp) >= since });
  }
}

const empty = () => ({ input: 0, write5m: 0, write1h: 0, read: 0, output: 0, cost: 0, requests: 0 });
const byModel = new Map();
const split = { main: empty(), subagents: empty() };
let unpriced = false;
for (const { model, usage: u, sub, inRun } of messages.values()) {
  const write = u.cache_creation || {};
  const row = {
    input: u.input_tokens || 0,
    write1h: write.ephemeral_1h_input_tokens || 0,
    write5m: write.ephemeral_5m_input_tokens ?? (u.cache_creation_input_tokens || 0),
    read: u.cache_read_input_tokens || 0,
    output: u.output_tokens || 0,
  };
  const tokens = row.input + row.write5m + row.write1h + row.read + row.output;
  sessionTotal.tokens += tokens;
  if (!inRun || tokens === 0) continue; // zero-token rows are the engine's own "<synthetic>" messages
  const price = priceOf(model);
  if (!price) unpriced = true;
  const [pin, pout, pread] = price || [0, 0, 0];
  row.cost = (row.input * pin + row.write5m * pin * 1.25 + row.write1h * pin * 2 + row.read * pread + row.output * pout) / 1e6;
  row.requests = 1;
  for (const target of [byModel.get(model) || byModel.set(model, empty()).get(model), sub ? split.subagents : split.main]) {
    for (const key of Object.keys(row)) target[key] += row[key];
  }
}

const total = empty();
for (const row of byModel.values()) for (const key of Object.keys(row)) total[key] += row[key];
const all = (r) => r.input + r.write5m + r.write1h + r.read + r.output;
const result = {
  session, since: since.toISOString(),
  byModel: Object.fromEntries(byModel), main: split.main, subagents: split.subagents, total,
  totalTokens: all(total), sessionTokens: sessionTotal.tokens,
  shareOfSessionPercent: sessionTotal.tokens ? Math.round((all(total) / sessionTotal.tokens) * 1000) / 10 : 0,
  unpricedModels: unpriced,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(result, null, 1));
} else {
  const n = (x) => x.toLocaleString('en-US');
  const line = (label, r) => `| ${label} | ${n(r.requests)} | ${n(r.input + r.write5m + r.write1h)} | ${n(r.read)} | ${n(r.output)} | ${n(all(r))} | $${r.cost.toFixed(2)} |`;
  console.log('| Model | Requests | Input (new) | Input (cached) | Output | Total tokens | Approx. cost |');
  console.log('|---|---|---|---|---|---|---|');
  for (const [model, r] of [...byModel].sort((a, b) => b[1].cost - a[1].cost)) console.log(line(model, r));
  console.log(line('**Total**', total));
  console.log(`\nMain session $${split.main.cost.toFixed(2)} · subagents $${split.subagents.cost.toFixed(2)} (${n(split.subagents.requests)} requests)`);
  console.log(`This run is ${result.shareOfSessionPercent}% of the tokens this Claude Code session has used so far.`);
  if (unpriced) console.log('Some models had no price in the table and are counted as $0: update PRICES in usage.mjs.');
}
