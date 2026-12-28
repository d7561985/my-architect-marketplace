// Executable local upgrade checks + documentation contracts, not native agent-evaluation evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync, chmodSync, rmSync, existsSync, symlinkSync, lstatSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
const plugin = fileURLToPath(new URL('../', import.meta.url));
const script = join(plugin, 'scripts/workflow-contract.mjs');
const read = path => readFileSync(join(plugin, path), 'utf8');
const block = '<!-- my-architect:owner-decisions -->\n## Owner decisions\n<!-- my-architect:practices -->\n## Working practices and lessons\n<!-- my-architect:principles -->\n## Architecture principles\n';
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'architect-workflow-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, '.architect'));
  writeFileSync(join(root, '.architect/traceability.json'), JSON.stringify({ projectId: 'sample' }));
  writeFileSync(join(root, 'AGENTS.md'), '# Local rules\nNever publish without permission.\n' + block);
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n@AGENTS.md\n' + block);
  return root;
}
function run(root, ...args) {
  return spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
}
const record = root => run(root, 'record', '--project-id', 'sample', '--authority-source', 'Owner task accepted in current session');
// covers: FR-062 NFR-014 — portable bounded startup review, never an authorization grant.
test('startup check is read-only and an explicit reviewed receipt becomes quiet until local instructions change', t => {
  const root = fixture(t);
  const before = readFileSync(join(root, 'AGENTS.md'), 'utf8');
  const check = run(root, 'check');
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stdout, /work-visibility\.md/);
  assert.equal(existsSync(join(root, '.architect/agent-workflow.json')), false);
  const result = record(root);
  assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(readFileSync(join(root, '.architect/agent-workflow.json'), 'utf8'));
  assert.equal(receipt.projectId, 'sample');
  assert.equal(receipt.contractVersion, 5);
  assert.equal(receipt.authoritySource, 'Owner task accepted in current session');
  assert.equal(receipt.instructionHashes['AGENTS.md'].length, 64);
  assert.equal(run(root, 'check').stdout, '');
  writeFileSync(join(root, 'AGENTS.md'), before + 'A new explicit restriction.\n');
  assert.match(run(root, 'check').stdout, /changed|измен/);
  assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), before + 'A new explicit restriction.\n');
});
test('record requires evidence and matching project identity and never rewrites project instructions', t => {
  const root = fixture(t);
  const before = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  assert.notEqual(run(root, 'record', '--project-id', 'sample').status, 0);
  assert.notEqual(run(root, 'record', '--project-id', 'other', '--authority-source', 'task').status, 0);
  assert.equal(existsSync(join(root, '.architect/agent-workflow.json')), false);
  assert.equal(record(root).status, 0);
  assert.equal(readFileSync(join(root, 'CLAUDE.md'), 'utf8'), before);
});
test('corrupt or future receipts are reported and not overwritten', t => {
  const root = fixture(t);
  assert.equal(record(root).status, 0);
  const valid = JSON.parse(readFileSync(join(root, '.architect/agent-workflow.json'), 'utf8'));
  for (const content of ['{bad', JSON.stringify({ schemaVersion: 2, contractVersion: 99, projectId: 'sample' }),
    JSON.stringify({ ...valid, reviewedAt: undefined }), JSON.stringify({ ...valid, reviewedAt: 'yesterday' }),
    JSON.stringify({ ...valid, instructionHashes: {} }),
    JSON.stringify({ ...valid, instructionHashes: { ...valid.instructionHashes, 'AGENTS.md': 'wrong' } }),
  ]) {
    writeFileSync(join(root, '.architect/agent-workflow.json'), content);
    assert.match(run(root, 'check').stdout, /invalid|unsupported/i);
    assert.notEqual(record(root).status, 0);
    assert.equal(readFileSync(join(root, '.architect/agent-workflow.json'), 'utf8'), content);
  }
});
test('receipt symlinks cannot overwrite a different file', t => {
  const root = fixture(t);
  const original = join(root, 'keep.json');
  writeFileSync(original, 'preserve');
  symlinkSync(original, join(root, '.architect/agent-workflow.json'));
  assert.notEqual(record(root).status, 0);
  assert.equal(readFileSync(original, 'utf8'), 'preserve');
});
test('accepted work has one cross-host procedure, proportional scope and no second owner enqueue gate', () => {
  const reference = read('skills/myarchitect/references/work-visibility.md');
  for (const path of ['skills/myarchitect/SKILL.md', 'skills/myarchitect/references/setup.md', 'skills/myarchitect/references/workflows.md', 'commands/next.md', 'commands/init.md']) assert.match(read(path), /work-visibility\.md/, path);
  for (const word of ['enqueue', 'claim_child', 'update_progress', 'AGENTS.md', 'CLAUDE.md', 'Codex', 'authoritySource', 'read-only', 'чужой', 'микро']) assert.ok(reference.toLowerCase().includes(word.toLowerCase()), word);
  assert.doesNotMatch(read('skills/myarchitect/references/workflows.md'), /Creation in Z\/I\/B does not automatically enqueue/);
  assert.doesNotMatch(read('skills/myarchitect/references/epic-flow.md'), /Onboarding — отдельная явная команда/);
  assert.match(read('commands/next.md'), /coordinator.*claim_child/s);
  assert.doesNotMatch(read('commands/next.md'), /Start only ordinary authorized child work with the supported task tool/);
});

// covers: FR-060 FR-061 NFR-014 — request structure stays compatible with holder-only progress.
test('documented progress payload preserves exact revision, own actor and claim without a transition', () => {
  const section = read('skills/myarchitect/references/epic-flow.md').split('### Прогресс без смены владельца или этапа')[1];
  const code = section.match(/```ts\n([\s\S]*?)\n```/)[1];
  const calls = [];
  vm.runInNewContext(code, {
    pid: 'sample', savedProgressId: 'saved-01', observedFlowRevision: 7, sessionActor: 'session-a',
    ownedWorkId: 'child-c1', currentClaimId: 'claim-a', verifiedNextStep: 'Check the recorded regression result',
    apply_epic_flow_command: request => calls.push(request),
  }, { timeout: 100 });
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [{ pid: 'sample', command: {
    operationId: 'saved-01', expectedRevision: 7, actor: 'session-a',
    action: { type: 'update_progress', nodeId: 'child-c1', claimId: 'claim-a', nextStep: 'Check the recorded regression result' },
  } }]);
});

test('workflow hook recognizes an AGENTS-only binding and stays silent outside Architect projects', t => {
  const root = fixture(t);
  rmSync(join(root, '.architect/traceability.json')); rmSync(join(root, 'CLAUDE.md'));
  const hook = () => spawnSync('bash', [join(plugin, 'hooks/architect-health.sh'), '--workflow'], { cwd: root, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root, CLAUDE_PLUGIN_ROOT: plugin } });
  assert.equal(hook().stdout, '');
  writeFileSync(join(root, 'AGENTS.md'), 'my_architect pid: "sample"\n' + block);
  const output = hook();
  assert.equal(output.status, 0, output.stderr);
  assert.match(JSON.parse(output.stdout).hookSpecificOutput.additionalContext, /work-visibility\.md/);
  assert.equal(record(root).status, 0);
  assert.equal(hook().stdout, '');
  const hooks = JSON.parse(read('hooks/hooks.json'));
  assert.match(hooks.hooks.SessionStart[0].matcher, /resume/);
});

test('written behavior cases cover acceptance, foreign ownership, read-only, reuse and backend boundaries', () => {
  const data = JSON.parse(read('skills/myarchitect/evals/work-visibility-evals.json'));
  assert.match(data.scope, /not.*executed/i);
  const expected = ['accepted-work-empty-board', 'microfix-reuse-coordinator-child', 'stale-generated-owner-gate', 'actual-owner-restriction', 'read-only-missing-receipt', 'foreign-agent-no-forged-claim', 'source-failure-is-not-approval', 'progress-unsupported-or-timeout'];
  assert.deepEqual(data.evals.map(item => item.id), expected);
  for (const item of data.evals) { assert.ok(item.prompt.length > 100); assert.ok(item.assertions.length >= 3); }
});

// covers: FR-103 — contract 2 asks once for the owner-decisions block and keeps reminding while a file lacks it.
test('a version 1 receipt and an instruction file without the owner-decisions block each get a reminder', t => {
  const root = fixture(t);
  assert.equal(record(root).status, 0);
  const path = join(root, '.architect/agent-workflow.json');
  const current = JSON.parse(readFileSync(path, 'utf8'));
  writeFileSync(path, JSON.stringify({ ...current, contractVersion: 1 }));
  assert.match(run(root, 'check').stdout, /contract changed.*owner-decisions/i);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n');
  assert.equal(record(root).status, 0);
  const missing = run(root, 'check').stdout;
  assert.match(missing, /Owner-decisions block is missing in CLAUDE\.md\./);
  assert.doesNotMatch(missing, /missing in AGENTS\.md/);
  assert.match(missing, /never in the user's personal ~\/\.claude\/CLAUDE\.md/);
  assert.equal(readFileSync(join(root, 'CLAUDE.md'), 'utf8'), 'my_architect pid: "sample"\n');
  rmSync(join(root, 'CLAUDE.md'));
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
});

// covers: FR-105 — contract 3 asks once for the practices block and keeps reminding while a file lacks it.
test('a version 2 receipt and an instruction file without the practices block each get a reminder', t => {
  const root = fixture(t);
  assert.equal(record(root).status, 0);
  const path = join(root, '.architect/agent-workflow.json');
  const current = JSON.parse(readFileSync(path, 'utf8'));
  writeFileSync(path, JSON.stringify({ ...current, contractVersion: 2 }));
  assert.match(run(root, 'check').stdout, /contract changed.*version 3.*practices/i);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
  writeFileSync(join(root, 'AGENTS.md'), '# Local rules\n<!-- my-architect:owner-decisions -->\n## Owner decisions\n');
  assert.equal(record(root).status, 0);
  const missing = run(root, 'check').stdout;
  assert.match(missing, /Practices block is missing in AGENTS\.md\./);
  assert.doesNotMatch(missing, /Owner-decisions block is missing/);
  assert.doesNotMatch(missing, /missing in CLAUDE\.md/);
  assert.match(missing, /lesson/i);
});

// covers: FR-110 — AGENTS.md is the project canon: CLAUDE.md imports it, git tracks it, Codex can read all of it.
test('CLAUDE.md that imports AGENTS.md carries its blocks; missing import, ignored or oversized AGENTS.md are reported', t => {
  const root = fixture(t);
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n@AGENTS.md\n');
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '', 'blocks found through the import');
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n' + block);
  assert.equal(record(root).status, 0);
  assert.match(run(root, 'check').stdout, /CLAUDE\.md does not import AGENTS\.md/);
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n@AGENTS.md\n');
  spawnSync('git', ['init', '-q'], { cwd: root });
  writeFileSync(join(root, '.gitignore'), 'AGENTS.md\n');
  assert.equal(record(root).status, 0);
  assert.match(run(root, 'check').stdout, /AGENTS\.md is ignored by git/);
  writeFileSync(join(root, '.gitignore'), '');
  writeFileSync(join(root, 'AGENTS.md'), '# Local rules\n' + block + 'x'.repeat(40 * 1024) + '\n');
  assert.equal(record(root).status, 0);
  const big = run(root, 'check').stdout;
  assert.match(big, /AGENTS\.md is 40 KiB; Codex reads project instructions up to 32 KiB/);
  assert.doesNotMatch(big, /ignored by git/);
  rmSync(join(root, 'AGENTS.md'));
  writeFileSync(join(root, 'CLAUDE.md'), 'my_architect pid: "sample"\n' + block);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '', 'a Claude-only project is not nagged');
});

// Contract 5 asks once for the architecture principles block and keeps reminding while a file lacks it.
test('a version 4 receipt and a rules file without the architecture principles block each get a reminder until blocks and record', t => {
  const root = fixture(t);
  assert.equal(record(root).status, 0);
  const path = join(root, '.architect/agent-workflow.json');
  const current = JSON.parse(readFileSync(path, 'utf8'));
  writeFileSync(path, JSON.stringify({ ...current, contractVersion: 4 }));
  assert.match(run(root, 'check').stdout, /contract changed.*version 5.*architecture-principles/i);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
  writeFileSync(join(root, 'AGENTS.md'), '# Local rules\n' + block.split('<!-- my-architect:principles -->')[0]);
  assert.equal(record(root).status, 0);
  const missing = run(root, 'check').stdout;
  assert.match(missing, /Architecture-principles block is missing in AGENTS\.md\./);
  assert.doesNotMatch(missing, /(?:Owner-decisions|Practices) block is missing|missing in CLAUDE\.md/);
  assert.equal(run(root, 'blocks').status, 0);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
});

// The block texts as a project gets them: the fences of the reference without their indentation.
const canonical = () => ['owner-decisions', 'practices', 'principles'].map(name => {
  const marker = `<!-- my-architect:${name} -->`;
  return marker + read('skills/myarchitect/references/work-visibility.md').split('```markdown\n   ' + marker)[1].split('```')[0].replace(/^ {3}/gm, '');
});
function project(t, files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'architect-blocks-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
  return root;
}
// Every file of the folder, so a second rules file or a forgotten temporary file fails the comparison too.
const contents = root => Object.fromEntries(readdirSync(root).sort().map(name => [name, readFileSync(join(root, name), 'utf8')]));

// A script, not an agent copying text, puts the blocks into the rules file of the project.
test('blocks creates AGENTS.md with the three blocks and a CLAUDE.md that imports it when the project has neither', t => {
  const root = project(t);
  const result = run(root, 'blocks');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(contents(root), { 'AGENTS.md': canonical().join('\n'), 'CLAUDE.md': '@AGENTS.md\n' });
  assert.match(result.stdout, /^Rules file: .*AGENTS\.md \(created\)$/m);
  assert.match(result.stdout, /^Added: Owner-decisions, Practices, Architecture-principles$/m);
  assert.match(result.stdout, /^Kept unchanged: none$/m);
  assert.match(result.stdout, /CLAUDE\.md created with the line `@AGENTS\.md`/);
  assert.notEqual(run(root, 'blocks', '--force').status, 0, 'no option rewrites a block');
});

test('blocks writes to the only rules file the project has and creates no second one', t => {
  for (const name of ['AGENTS.md', 'CLAUDE.md']) {
    const root = project(t, { [name]: '# Local rules\n' });
    const result = run(root, 'blocks');
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(contents(root), { [name]: ['# Local rules\n', ...canonical()].join('\n') });
    assert.ok(result.stdout.includes(`${name}\nAdded: Owner-decisions, Practices, Architecture-principles\n`), result.stdout);
  }
});

// covers: FR-110
test('with both files blocks writes only to AGENTS.md and names a CLAUDE.md that still needs the import', t => {
  const agents = '# Local rules\n';
  for (const claude of ['# Claude only\n@AGENTS.md\n', '# Claude only\n']) {
    const root = project(t, { 'AGENTS.md': agents, 'CLAUDE.md': claude });
    const result = run(root, 'blocks');
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(contents(root), { 'AGENTS.md': [agents, ...canonical()].join('\n'), 'CLAUDE.md': claude });
    const needsImport = /CLAUDE\.md does not import AGENTS\.md: [^\n]*after the owner's yes/;
    if (claude.includes('@AGENTS.md')) assert.doesNotMatch(result.stdout, needsImport);
    else assert.match(result.stdout, needsImport);
  }
});

// covers: FR-110
test('markers in an AGENTS.md that CLAUDE.md imports count for both files', t => {
  const files = { 'AGENTS.md': ['# Local rules\n', ...canonical()].join('\n'), 'CLAUDE.md': 'my_architect pid: "sample"\n@AGENTS.md\n' };
  const root = project(t, files);
  const result = run(root, 'blocks');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(contents(root), files);
  assert.match(result.stdout, /^Added: none$/m);
  assert.match(result.stdout, /^Kept unchanged: Owner-decisions, Practices, Architecture-principles$/m);
  assert.equal(record(root).status, 0);
  assert.equal(run(root, 'check').stdout, '');
});

// A block filled in while the project had only CLAUDE.md must not get a silent twin in AGENTS.md.
test('blocks names the blocks that CLAUDE.md still carries itself and leaves them as they are', t => {
  const claude = '@AGENTS.md\n\n<!-- my-architect:principles -->\n## Architecture principles\nFilled in by the project.\n';
  const root = project(t, { 'AGENTS.md': '# Local rules\n', 'CLAUDE.md': claude });
  const result = run(root, 'blocks');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(root, 'CLAUDE.md'), 'utf8'), claude);
  assert.match(result.stdout, /^CLAUDE\.md keeps its own copy of: Architecture-principles\. [^\n]*after the owner's yes/m);
  assert.doesNotMatch(run(project(t, { 'AGENTS.md': '# Local rules\n', 'CLAUDE.md': '@AGENTS.md\n' }), 'blocks').stdout, /own copy/);
});

test('blocks keeps the text before, its line endings and the file mode, with one empty line before a block', t => {
  const cases = [
    ['LF', '# Rules\n- One.\n', '\n', '\n'],
    ['CRLF', '# Rules\r\n- One.\r\n', '\r\n', '\r\n'],
    ['no final newline', '# Rules\n- One.', '\n\n', '\n'],
    ['CRLF without a final newline', '# Rules\r\n- One.', '\r\n\r\n', '\r\n'],
    ['one line without a newline', '# Rules', '\n\n', '\n'],
    ['an empty line at the end already', '# Rules\n\n', '', '\n'],
    ['a CRLF empty line at the end already', '# Rules\r\n\r\n', '', '\r\n'],
    ['a byte order mark', '\uFEFF# Rules\n', '\n', '\n'],
    ['an empty file', '', '', '\n'],
  ];
  for (const [name, before, gap, eol] of cases) {
    const root = project(t, { 'AGENTS.md': before });
    const path = join(root, 'AGENTS.md');
    chmodSync(path, 0o664);
    const { ino } = statSync(path);
    const result = run(root, 'blocks');
    assert.equal(result.status, 0, `${name}: ${result.stderr}`);
    assert.equal(readFileSync(path, 'utf8'), before + gap + canonical().join('\n').replaceAll('\n', eol), name);
    if (process.platform === 'win32') continue;
    assert.equal(statSync(path).mode & 0o777, 0o664, `${name}: the file mode`);
    assert.notEqual(statSync(path).ino, ino, `${name}: a finished file takes the place of the old one, which is never written into`);
  }
});

test('a block the project has changed stays byte for byte and a second run writes nothing', t => {
  const own = '# Rules\n\n<!-- my-architect:principles -->\n## Architecture principles\n| **KISS** | One file per feature.  | `lint` |\n\n\n## After it\nOur own section.\n';
  const root = project(t, { 'AGENTS.md': own });
  const path = join(root, 'AGENTS.md');
  const first = run(root, 'blocks');
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /^Added: Owner-decisions, Practices$/m);
  assert.match(first.stdout, /^Kept unchanged: Architecture-principles$/m);
  const after = readFileSync(path, 'utf8');
  assert.equal(after, [own, ...canonical().slice(0, 2)].join('\n'));
  const { ino, mtimeMs } = statSync(path);
  const second = run(root, 'blocks');
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /^Added: none$/m);
  assert.equal(readFileSync(path, 'utf8'), after);
  assert.deepEqual([statSync(path).ino, statSync(path).mtimeMs], [ino, mtimeMs], 'the file is not even rewritten');
  assert.deepEqual(readdirSync(root), ['AGENTS.md']);
});

test('blocks refuses a symbolic link, a folder and text that is not UTF-8, names the file and changes nothing', t => {
  const outside = project(t, { 'keep.md': '# Elsewhere\n' });
  const target = join(outside, 'keep.md');
  const refusals = {
    'AGENTS.md': [path => symlinkSync(target, path), path => symlinkSync(join(outside, 'nowhere.md'), path), path => mkdirSync(path), path => writeFileSync(path, Buffer.from([0x23, 0x20, 0xcf, 0xf0, 0xe0, 0x0a]))],
    'CLAUDE.md': [path => symlinkSync(target, path)],
  };
  for (const [name, builders] of Object.entries(refusals)) for (const build of builders) {
    const other = name === 'AGENTS.md' ? 'CLAUDE.md' : 'AGENTS.md';
    const root = project(t, { [other]: '# Rules\n@AGENTS.md\n' });
    const path = join(root, name);
    build(path);
    const seen = () => [lstatSync(path).mode, lstatSync(path).ino, lstatSync(path).isFile() ? readFileSync(path, 'hex') : ''];
    const before = seen();
    const result = run(root, 'blocks');
    assert.notEqual(result.status, 0, `${name}: ${build}`);
    assert.ok(result.stderr.includes(name), result.stderr);
    assert.deepEqual(seen(), before);
    assert.equal(readFileSync(join(root, other), 'utf8'), '# Rules\n@AGENTS.md\n');
    assert.deepEqual(readdirSync(root).sort(), ['AGENTS.md', 'CLAUDE.md']);
  }
  assert.deepEqual(contents(outside), { 'keep.md': '# Elsewhere\n' });
});

// A person saves the file between the read and the write: a preload plays that moment.
test('blocks does not overwrite a rules file saved or created while it runs', t => {
  const tools = project(t, { 'save-meanwhile.cjs': `const fs = require('node:fs');
const write = fs.writeFileSync;
fs.writeFileSync = (path, ...rest) => { write(path, ...rest); write(process.env.SAVED_MEANWHILE, 'A line saved meanwhile.\\n', { flag: 'a' }); };
require('node:module').syncBuiltinESMExports();
` });
  for (const files of [{ 'AGENTS.md': '# Rules\n' }, {}]) {
    const root = project(t, files);
    const result = spawnSync(process.execPath, ['--require', join(tools, 'save-meanwhile.cjs'), script, 'blocks'],
      { cwd: root, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root, SAVED_MEANWHILE: join(root, 'AGENTS.md') } });
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, /AGENTS\.md changed/);
    assert.deepEqual(contents(root), { 'AGENTS.md': `${files['AGENTS.md'] || ''}A line saved meanwhile.\n` });
  }
});

// One source of the texts: another reference gives another block, no reference gives none.
test('blocks takes its texts from the reference of the installed plugin and writes nothing without them', t => {
  const reference = 'skills/myarchitect/references/work-visibility.md';
  const installed = text => {
    const copy = project(t);
    for (const path of ['scripts/workflow-contract.mjs', reference]) mkdirSync(dirname(join(copy, path)), { recursive: true });
    copyFileSync(script, join(copy, 'scripts/workflow-contract.mjs'));
    if (text !== null) writeFileSync(join(copy, reference), text);
    const root = project(t);
    const result = spawnSync(process.execPath, [join(copy, 'scripts/workflow-contract.mjs'), 'blocks'], { cwd: root, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
    return { result, files: contents(root) };
  };
  const changed = installed(read(reference).replace('## Architecture principles', '## Architecture principles, next edition').replaceAll('\n', '\r\n'));
  assert.equal(changed.result.status, 0, changed.result.stderr);
  assert.equal(changed.files['AGENTS.md'], canonical().join('\n').replace('## Architecture principles', '## Architecture principles, next edition'));
  for (const text of [null, read(reference).replace('<!-- my-architect:practices -->\n', '')]) {
    const broken = installed(text);
    assert.notEqual(broken.result.status, 0);
    assert.match(broken.result.stderr, /work-visibility\.md/);
    assert.deepEqual(broken.files, {});
  }
});
