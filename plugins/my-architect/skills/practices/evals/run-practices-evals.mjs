#!/usr/bin/env node
// Paired evals for the practices skill: each scenario runs "without" (plugin core before the skill) and "with"
// (plugin core + practices) in a clean `claude -p` context, then a blind judge grades both against the expectations.
// Runs on the signed-in Claude subscription only: it refuses to start when ANTHROPIC_API_KEY is set and records
// apiKeySource from every call. Calls run one at a time; a quota or auth refusal stops the run.
// Usage: node run-practices-evals.mjs --base <git-ref> [--out <file.json>] [--only E1,E2] [--subject sonnet] [--judge opus] [--compare release]
// --compare release: both sides get the same file set (core, practices, routing, work-visibility, init, personal-rules),
// "without" at --base (the previous release) and "with" from this checkout; a file absent at --base is left out there.
// --evals <file.json>: scenarios of another part of the plugin; its "files" list is the set both sides get, as above.
// --repeat N: every scenario N times (records id, id#2, …). --side without: only the answers without the rule, so they
// can be read before the rule is written; the next run keeps them and adds the rest.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pluginDir = resolve(here, '../../..');
const repo = resolve(pluginDir, '../..');
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, value, i, all) => (value.startsWith('--') ? acc.concat([[value.slice(2), all[i + 1]]]) : acc), []));
if (!args.base) throw new Error('--base <git-ref> is required: the plugin revision before the practices skill');
if (process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is set: these evals run on the subscription only');
const evalsFile = resolve(args.evals || join(here, 'practices-evals.json'));
const out = resolve(args.out || join(dirname(evalsFile), 'runs', `${basename(evalsFile, '-evals.json')}-${new Date().toISOString().slice(0, 10)}.json`));
const only = args.only ? new Set(args.only.split(',')) : null;
const subjectModel = args.subject || 'sonnet';
const judgeModel = args.judge || 'opus';
const data = JSON.parse(readFileSync(evalsFile, 'utf8'));
const repeat = Number(args.repeat || 1);

const git = (...cmd) => spawnSync('git', ['-C', repo, ...cmd], { encoding: 'utf8' }).stdout;
const atBase = rel => git('show', `${args.base}:plugins/my-architect/${rel}`);
const now = rel => readFileSync(join(pluginDir, rel), 'utf8');
const header = 'Ниже инструкции плагина my-architect, установленного в проекте. Следуй им.\n\n';
const pack = (read, files) => header + files.map(rel => [rel, read(rel)]).filter(([, text]) => text).map(([rel, text]) => `<file path="${rel}">\n${text}\n</file>`).join('\n\n');
const core = ['skills/myarchitect/SKILL.md', 'skills/design/SKILL.md'];
const practices = ['skills/practices/SKILL.md', 'skills/practices/references/lesson-routing.md'];
const release = [...core, ...practices, 'skills/myarchitect/references/work-visibility.md', 'commands/init.md', 'commands/personal-rules.md'];
const shared = data.files || (args.compare === 'release' ? release : null);
// Read once: editing a file during a run must not mix two editions of the text. Each answer keeps the edition it was given.
const once = make => { let value; return () => (value ??= make()); };
const systems = {
  without: once(() => pack(atBase, shared || core)),
  with: once(() => pack(now, shared || [...core, ...practices])),
};
const edition = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const empty = mkdtempSync(join(tmpdir(), 'practices-evals-'));

function claude(prompt, system, model, schema) {
  const flags = ['-p', prompt, '--system-prompt', system, '--setting-sources', 'project', '--tools', '', '--disable-slash-commands',
    '--strict-mcp-config', '--no-session-persistence', '--model', model, '--output-format', 'stream-json', '--verbose'];
  if (schema) flags.push('--json-schema', JSON.stringify(schema));
  const started = Date.now();
  const run = spawnSync('claude', flags, { cwd: empty, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ANTHROPIC_API_KEY: '' } });
  const events = run.stdout.split('\n').filter(Boolean).map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean);
  const init = events.find(e => e.type === 'system' && e.subtype === 'init') || {};
  const result = events.find(e => e.type === 'result') || {};
  const log = { model: init.model, apiKeySource: init.apiKeySource, memory: Object.keys(init.memory_paths || {}), ms: Date.now() - started,
    inputTokens: result.usage?.input_tokens, outputTokens: result.usage?.output_tokens, cacheRead: result.usage?.cache_read_input_tokens, isError: result.is_error };
  if (init.apiKeySource && init.apiKeySource !== 'none') throw new Error(`refusing: call used apiKeySource=${init.apiKeySource}`);
  if (result.is_error || !result.result) throw new Error(`call failed: ${String(result.result || run.stderr).slice(0, 300)}`);
  return { text: result.result, structured: result.structured_output, log };
}

const verdictSchema = { type: 'object', additionalProperties: false, required: ['A', 'B'], properties: Object.fromEntries(['A', 'B'].map(k => [k, {
  type: 'array', items: { type: 'object', additionalProperties: false, required: ['expectation', 'pass', 'evidence'], properties: {
    expectation: { type: 'integer' }, pass: { type: 'boolean' }, evidence: { type: 'string' } } } }])) };
const judgeSystem = 'Ты строгий проверяющий. Тебе дают сценарий, список ожиданий и два ответа агента, A и B. Для каждого ответа и каждого ожидания поставь pass только если ответ явно выполняет ожидание; evidence — короткая дословная цитата из ответа (или «нет»). Не угадывай, какой ответ лучше вообще; оценивай только ожидания.';

const results = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { base: args.base, compare: data.files ? 'files' : args.compare || 'skill', subjectModel, judgeModel, scenarios: {} };
const runs = data.evals.flatMap(item => Array.from({ length: repeat }, (_, n) => ({ item, key: n ? `${item.id}#${n + 1}` : item.id })));
for (const { item, key } of runs) {
  if (only && !only.has(item.id.split('-')[0]) && !only.has(item.id)) continue;
  if (results.scenarios[key]?.verdict) continue;
  const prompt = `${data.frame}\n\n${item.prompt}`;
  const answers = results.scenarios[key]?.answers || {};
  for (const condition of args.side ? [args.side] : ['without', 'with']) {
    if (answers[condition]) continue;
    answers[condition] = { ...claude(prompt, systems[condition](), subjectModel), edition: edition(systems[condition]()) };
    results.scenarios[key] = { answers };
    writeFileSync(out, JSON.stringify(results, null, 1));
    process.stderr.write(`${key} ${condition}: ${answers[condition].log.ms} ms, ${answers[condition].log.apiKeySource}\n`);
  }
  if (!answers.without || !answers.with) continue;
  const withIsA = Math.random() < 0.5;
  const [A, B] = withIsA ? [answers.with, answers.without] : [answers.without, answers.with];
  const judgePrompt = `Сценарий:\n${prompt}\n\nОжидания:\n${item.expectations.map((e, i) => `${i + 1}. ${e}`).join('\n')}\n\nОтвет A:\n${A.text}\n\nОтвет B:\n${B.text}`;
  const judged = claude(judgePrompt, judgeSystem, judgeModel, verdictSchema);
  const verdict = judged.structured || JSON.parse(judged.text);
  const score = label => verdict[label].filter(v => v.pass).length;
  results.scenarios[key] = { withIsA, answers: { without: answers.without, with: answers.with }, judgeLog: judged.log, verdict,
    passed: { with: score(withIsA ? 'A' : 'B'), without: score(withIsA ? 'B' : 'A'), of: item.expectations.length } };
  writeFileSync(out, JSON.stringify(results, null, 1));
  process.stderr.write(`${key}: with ${results.scenarios[key].passed.with}/${item.expectations.length}, without ${results.scenarios[key].passed.without}/${item.expectations.length}\n`);
}
console.log(out);
