// Executable checks of the personal-rules delivery script, run against a temporary HOME.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const plugin = fileURLToPath(new URL('../', import.meta.url));
const script = join(plugin, 'scripts/personal-rules.mjs');
const begin = '<!-- my-architect:personal-rules begin';
const end = '<!-- my-architect:personal-rules end -->';

function home(t, { codex = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'personal-rules-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, '.claude'));
  writeFileSync(join(root, '.claude/CLAUDE.md'), '# Mine\n- An older rule I keep.\n');
  if (codex) { mkdirSync(join(root, '.codex')); writeFileSync(join(root, '.codex/AGENTS.md'), '- A rule.\n\n## Private context\n- Never move this section.\n'); }
  mkdirSync(join(root, 'agent-rules'));
  writeFileSync(join(root, 'agent-rules/personal.md'), '- Answer in the user\'s language.\n- Paid calls run on the subscription.\n');
  return root;
}
const run = (root, ...args) => spawnSync(process.execPath, [script, ...args, '--source', join(root, 'agent-rules/personal.md')],
  { cwd: root, encoding: 'utf8', env: { ...process.env, HOME: root, CODEX_HOME: '' } });

// covers: FR-108 — personal rules reach both agents by one command, only inside the plugin's marked block, only after an explicit yes.
test('check and diff are read-only; apply needs --yes and writes only its own block with a backup', t => {
  const root = home(t);
  const claudeBefore = readFileSync(join(root, '.claude/CLAUDE.md'), 'utf8');
  const codexBefore = readFileSync(join(root, '.codex/AGENTS.md'), 'utf8');
  const check = run(root, 'check');
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stdout, /\.claude\/CLAUDE\.md: missing/);
  assert.match(check.stdout, /\.codex\/AGENTS\.md: missing/);
  const diff = run(root, 'diff');
  assert.equal(diff.status, 0, diff.stderr);
  assert.match(diff.stdout, /\+ - Paid calls run on the subscription\./);
  const refused = run(root, 'apply');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /--yes/);
  assert.equal(readFileSync(join(root, '.claude/CLAUDE.md'), 'utf8'), claudeBefore);
  assert.equal(readFileSync(join(root, '.codex/AGENTS.md'), 'utf8'), codexBefore);

  const applied = run(root, 'apply', '--yes');
  assert.equal(applied.status, 0, applied.stderr);
  for (const [file, before] of [['.claude/CLAUDE.md', claudeBefore], ['.codex/AGENTS.md', codexBefore]]) {
    const text = readFileSync(join(root, file), 'utf8');
    assert.ok(text.startsWith(before), `${file} keeps its own text`);
    assert.equal(text.split(begin).length, 2, `${file} has one block`);
    assert.match(text, /- Answer in the user's language\./);
    assert.match(text, /# Ядро общих практик/, `${file} carries the always-on core of the general practices`);
    assert.ok(text.trimEnd().endsWith(end));
  }
  assert.match(readFileSync(join(root, '.codex/AGENTS.md'), 'utf8'), /## Private context\n- Never move this section\./);
  assert.ok(readdirSync(join(root, '.claude')).some(name => name.startsWith('CLAUDE.md.bak-my-architect-')), 'backup written');
  assert.match(run(root, 'check').stdout, /\.claude\/CLAUDE\.md: current/);
});

test('a changed source makes the block stale and apply replaces only the block', t => {
  const root = home(t);
  assert.equal(run(root, 'apply', '--yes').status, 0);
  writeFileSync(join(root, 'agent-rules/personal.md'), '- Answer in the user\'s language.\n');
  assert.match(run(root, 'check').stdout, /\.codex\/AGENTS\.md: stale/);
  assert.equal(run(root, 'apply', '--yes').status, 0);
  const text = readFileSync(join(root, '.codex/AGENTS.md'), 'utf8');
  assert.doesNotMatch(text, /subscription/);
  assert.equal(text.split(begin).length, 2);
  assert.match(text, /## Private context/);
});

test('a malformed block or a missing host is reported and never rewritten', t => {
  const root = home(t, { codex: false });
  const broken = `# Mine\n${begin} sha256=0 -->\nhalf a block\n`;
  writeFileSync(join(root, '.claude/CLAUDE.md'), broken);
  const check = run(root, 'check');
  assert.match(check.stdout, /\.claude\/CLAUDE\.md: malformed/);
  assert.match(check.stdout, /codex: not installed/);
  assert.notEqual(run(root, 'apply', '--yes').status, 0);
  assert.equal(readFileSync(join(root, '.claude/CLAUDE.md'), 'utf8'), broken);
  assert.equal(existsSync(join(root, '.codex')), false, 'no Codex folder is created');
});

// covers: FR-108 FR-110 — the command and the init contract say the same thing the scripts enforce.
test('the personal-rules command and init describe show-then-yes delivery and the AGENTS.md canon', () => {
  const read = rel => readFileSync(join(plugin, rel), 'utf8');
  const command = read('commands/personal-rules.md');
  assert.match(command, /^description: /m);
  assert.match(command, /one file in a private git repository/);
  assert.match(command, /Only after the user says yes to the shown change, run the same command with `apply --yes`/);
  assert.match(command, /Never from hooks/);
  assert.match(command, /An agent that is not installed is skipped, never created/);
  const routing = read('skills/practices/references/lesson-routing.md');
  assert.match(routing, /доставляет `\/my-architect:personal-rules`/);
  assert.match(routing, /Правило проекта пишется в `AGENTS\.md`; `CLAUDE\.md` подключает его строкой `@AGENTS\.md`/);
  const visibility = read('skills/myarchitect/references/work-visibility.md');
  assert.match(visibility, /\*\*Канон правил проекта — `AGENTS\.md` в git \(договор версии 4\)\.\*\*/);
  assert.match(visibility, /Если оба файла есть и расходятся, не сливай молча/);
  assert.match(read('commands/init.md'), /Contract 4 makes `AGENTS\.md`, tracked by git, the project rules canon/);
});

// covers: FR-108 — the always-on practices core comes from the installed plugin; a plugin update makes the block stale.
test('the block carries the plugin core and goes stale when the core changes', t => {
  const root = home(t);
  const core = join(root, 'core.md');
  writeFileSync(core, '# Ядро общих практик\n- One rule.\n');
  const withCore = (...args) => spawnSync(process.execPath, [script, ...args, '--source', join(root, 'agent-rules/personal.md'), '--core', core],
    { cwd: root, encoding: 'utf8', env: { ...process.env, HOME: root, CODEX_HOME: '' } });
  assert.equal(withCore('apply', '--yes').status, 0);
  assert.match(readFileSync(join(root, '.claude/CLAUDE.md'), 'utf8'), /- One rule\./);
  writeFileSync(core, '# Ядро общих практик\n- One rule, refined.\n');
  assert.match(withCore('check').stdout, /\.claude\/CLAUDE\.md: stale/);
});
