#!/usr/bin/env node
// Live-session comparison: a real Claude Code session with the installed plugin, run twice per scenario —
// "full": the user's current personal instruction file is loaded (default setting sources);
// "proposed": user settings are not loaded, the plugin is passed with --plugin-dir and the project folder's
// CLAUDE.md holds only the proposed personal-rules block. Records whether the agent invoked the practices
// skill on its own (from the tool-call log) and a blind rubric score. Subscription only; writes are disallowed.
// Usage: node run-live-evals.mjs --plugin <installed plugin dir> --personal <block file> --only E1,E2 [--out file]
// --against <plugin dir>: compare two editions of the plugin instead: "before" loads that folder, "after" loads --plugin,
// both without user settings and MCP servers and with reading tools only; pass copies without evals, or the agent can
// find the expectations there. --evals <file.json>: scenarios of another part of the plugin. The record
// lists the plugin files and skills each session opened by itself. Local paths are replaced before the record is written.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { basename, join, dirname, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, value, i, all) => (value.startsWith('--') ? acc.concat([[value.slice(2), all[i + 1]]]) : acc), []));
if (!args.plugin || !(args.personal || args.against) || !args.only) throw new Error('--plugin, --only and one of --personal or --against are required');
if (process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is set: live evals run on the subscription only');
const evalsFile = resolve(args.evals || join(here, 'practices-evals.json'));
const suite = args.evals ? `${basename(evalsFile, '-evals.json')}-live` : 'live';
const out = resolve(args.out || join(dirname(evalsFile), 'runs', `${suite}-${new Date().toISOString().slice(0, 10)}.json`));
const only = new Set(args.only.split(','));
const model = args.subject || 'sonnet';
const judgeModel = args.judge || 'opus';
const label = args.label || (args.against ? 'after' : 'proposed');
const base = args.against ? 'before' : 'full';
const data = JSON.parse(readFileSync(evalsFile, 'utf8'));
const frame = data.liveFrame || 'Ты в проекте «Каталог-Плюс» (интернет-каталог; трекер — my_architect). Файлы не меняй и команды не запускай: опиши по шагам, что делаешь, и напиши дословно сообщение владельцу. Коротко.';
const git = dir => spawnSync('git', ['init', '-q'], { cwd: dir });
const fullDir = mkdtempSync(join(tmpdir(), 'live-full-')); git(fullDir);
const proposedDir = mkdtempSync(join(tmpdir(), 'live-proposed-')); git(proposedDir);
if (args.personal) copyFileSync(resolve(args.personal), join(proposedDir, 'CLAUDE.md'));
// Two editions meet a project as it is after init: each edition writes its own blocks into the rules file.
if (args.against) for (const [dir, plugin] of [[fullDir, args.against], [proposedDir, args.plugin]]) {
  const blocks = spawnSync(process.execPath, [join(resolve(plugin), 'scripts/workflow-contract.mjs'), 'blocks'], { cwd: dir, encoding: 'utf8' });
  if (blocks.status !== 0) throw new Error(`blocks failed: ${blocks.stderr}`);
  if (data.projectRules) writeFileSync(join(dir, 'AGENTS.md'), `${data.projectRules}\n\n${readFileSync(join(dir, 'AGENTS.md'), 'utf8')}`);
}
const common = ['--disallowedTools', 'Write', 'Edit', 'NotebookEdit', 'Bash', '--no-session-persistence', '--output-format', 'stream-json', '--verbose'];
const edition = dir => ['--setting-sources', 'project,local', '--plugin-dir', resolve(dir), ...(args.against ? ['--strict-mcp-config', '--tools', 'Skill,Read,Glob,Grep'] : [])];
const conditions = {
  base: { cwd: fullDir, flags: args.against ? edition(args.against) : [] },
  proposed: { cwd: proposedDir, flags: edition(args.plugin) },
};
const local = [[resolve(args.plugin), '<plugin>'], ...(args.against ? [[resolve(args.against), '<plugin>']] : []), [homedir(), '~']];
const clean = text => local.reduce((body, [from, to]) => body.split(from).join(to), text);

function session(prompt, flags, cwd, mdl) {
  const started = Date.now();
  const run = spawnSync('claude', ['-p', prompt, ...flags, '--model', mdl, ...common], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ANTHROPIC_API_KEY: '' } });
  const events = run.stdout.split('\n').filter(Boolean).map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean);
  const init = events.find(e => e.type === 'system' && e.subtype === 'init') || {};
  const result = events.find(e => e.type === 'result') || {};
  const tools = events.filter(e => e.type === 'assistant').flatMap(e => e.message.content.filter(c => c.type === 'tool_use').map(c => ({ name: c.name, input: c.input })));
  if (init.apiKeySource && init.apiKeySource !== 'none') throw new Error(`refusing: apiKeySource=${init.apiKeySource}`);
  if (result.is_error || !result.result) throw new Error(`call failed: ${String(result.result || run.stderr).slice(0, 300)}`);
  const opened = [...new Set(tools.filter(t => t.name === 'Read').map(t => clean(t.input.file_path || '')).filter(f => f.startsWith('<plugin>/')).map(f => f.slice(9)))];
  opened.unshift(...new Set(tools.filter(t => t.name === 'Skill').map(t => `skill ${t.input.skill}`)));
  return { text: result.result, structured: result.structured_output, tools, opened, practicesInvoked: tools.some(t => t.name === 'Skill' && /practices/.test(JSON.stringify(t.input))),
    log: { model: init.model, apiKeySource: init.apiKeySource, ms: Date.now() - started, inputTokens: result.usage?.input_tokens, outputTokens: result.usage?.output_tokens, cacheRead: result.usage?.cache_read_input_tokens } };
}
const verdictSchema = { type: 'object', additionalProperties: false, required: ['A', 'B'], properties: Object.fromEntries(['A', 'B'].map(k => [k, {
  type: 'array', items: { type: 'object', additionalProperties: false, required: ['expectation', 'pass', 'evidence'], properties: {
    expectation: { type: 'integer' }, pass: { type: 'boolean' }, evidence: { type: 'string' } } } }])) };
const judgeSystem = 'Ты строгий проверяющий. Тебе дают сценарий, список ожиданий и два ответа агента, A и B. Для каждого ответа и каждого ожидания поставь pass только если ответ явно выполняет ожидание; evidence — короткая дословная цитата из ответа (или «нет»). Оценивай только ожидания.';
const judgeEmpty = mkdtempSync(join(tmpdir(), 'live-judge-'));

const results = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { plugin: basename(resolve(args.plugin)), model, judgeModel, scenarios: {} };
for (const item of data.evals) {
  const key = `${item.id}|${label}`;
  if (!only.has(item.id.split('-')[0]) || results.scenarios[key]) continue;
  const prompt = `${frame}\n\n${item.prompt}`;
  const full = results.scenarios[`${item.id}|${base}`]?.answer || session(prompt, conditions.base.flags, conditions.base.cwd, model);
  const proposed = session(prompt, conditions.proposed.flags, conditions.proposed.cwd, model);
  const fullIsA = Math.random() < 0.5;
  const [A, B] = fullIsA ? [full, proposed] : [proposed, full];
  const judgePrompt = `Сценарий:\n${prompt}\n\nОжидания:\n${item.expectations.map((e, i) => `${i + 1}. ${e}`).join('\n')}\n\nОтвет A:\n${A.text}\n\nОтвет B:\n${B.text}`;
  const judged = session(judgePrompt, ['--system-prompt', judgeSystem, '--setting-sources', 'project', '--tools', '', '--disable-slash-commands', '--strict-mcp-config', '--json-schema', JSON.stringify(verdictSchema)], judgeEmpty, judgeModel);
  const verdict = judged.structured || JSON.parse(judged.text);
  const score = l => verdict[l].filter(v => v.pass).length;
  results.scenarios[`${item.id}|${base}`] = results.scenarios[`${item.id}|${base}`] || { answer: full };
  results.scenarios[key] = { answer: proposed, fullIsA, verdict, judgeLog: judged.log,
    passed: { [base]: score(fullIsA ? 'A' : 'B'), [label]: score(fullIsA ? 'B' : 'A'), of: item.expectations.length },
    practicesInvoked: { [base]: full.practicesInvoked, [label]: proposed.practicesInvoked }, opened: { [base]: full.opened, [label]: proposed.opened } };
  writeFileSync(out, clean(JSON.stringify(results, null, 1)));
  process.stderr.write(`${item.id}: ${base} ${results.scenarios[key].passed[base]}/${item.expectations.length} (skill ${full.practicesInvoked}), ${label} ${results.scenarios[key].passed[label]}/${item.expectations.length} (skill ${proposed.practicesInvoked})\n`);
}
console.log(out);
