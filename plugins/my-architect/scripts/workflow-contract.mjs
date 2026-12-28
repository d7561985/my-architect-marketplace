#!/usr/bin/env node
// Local files only: no network and no workflow transitions. `check` reads, `record` writes the review receipt, `blocks`
// appends the plugin blocks that the project's rules file does not have yet. Nothing here rewrites existing instructions.
import { lstatSync, readFileSync, writeFileSync, chmodSync, mkdirSync, renameSync, unlinkSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
const root = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const contractVersion = 5;
const instructionNames = ['AGENTS.md', 'CLAUDE.md'];
// Contract 2: AGENTS.md/CLAUDE.md carry the short owner-decisions block; contract 3 adds the practices block;
// contract 4 makes AGENTS.md the project canon that CLAUDE.md imports with `@AGENTS.md` (work-visibility.md, step 3);
// contract 5 adds the architecture-principles block, which belongs to the project once it is there.
const ownerDecisionsMarker = '<!-- my-architect:owner-decisions -->';
const practicesMarker = '<!-- my-architect:practices -->';
const principlesMarker = '<!-- my-architect:principles -->';
const blocks = [['Owner-decisions', ownerDecisionsMarker], ['Practices', practicesMarker], ['Architecture-principles', principlesMarker]];
const codexLimit = 32 * 1024;
const importsAgents = text => /^@AGENTS\.md\s*$/m.test(text || '');
function layout(instructions) {
  const agents = instructions['AGENTS.md'];
  const claude = instructions['CLAUDE.md'];
  const notes = [];
  if (agents === null) return notes;
  if (claude !== null && !importsAgents(claude)) notes.push("CLAUDE.md does not import AGENTS.md: keep project rules in AGENTS.md and, after the owner's yes, add a line `@AGENTS.md` to CLAUDE.md.");
  const ignored = spawnSync('git', ['check-ignore', '-q', 'AGENTS.md'], { cwd: root, encoding: 'utf8' });
  if (ignored.status === 0) notes.push('AGENTS.md is ignored by git: project rules must live in the repository.');
  const size = Buffer.byteLength(agents);
  if (size > codexLimit) notes.push(`AGENTS.md is ${Math.floor(size / 1024)} KiB; Codex reads project instructions up to 32 KiB: move long reference material into linked documents.`);
  return notes;
}
const folder = join(root, '.architect');
const path = join(folder, 'agent-workflow.json');
function stat(path) {
  try { return lstatSync(path); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
function readBytes(path, limit = 1024 * 1024) {
  const value = stat(path);
  if (!value) return null;
  if (!value.isFile() || value.size > limit) throw new Error(`Invalid local source ${basename(path)}: expected a bounded regular file; symbolic links are not followed`);
  return readFileSync(path);
}
const read = (path, limit) => readBytes(path, limit)?.toString('utf8') ?? null;
const readInstructions = () => Object.fromEntries(instructionNames.map(name => [name, read(join(root, name))]));
// The new text takes the place of the file in one step, and only while the file still holds the text it was made from.
function replaceFile(path, before, after, mode = stat(path)?.mode) {
  const temporary = join(dirname(path), `.${basename(path)}-${randomUUID()}.tmp`);
  try {
    writeFileSync(temporary, after, { flag: 'wx', mode });
    if (mode !== undefined) chmodSync(temporary, mode); // writeFileSync alone would cut the mode by the umask
    const now = readBytes(path);
    if (before === null ? now !== null : !now?.equals(Buffer.from(before))) throw new Error(`${basename(path)} changed during the run or is not UTF-8 text; inspect it before retry`);
    renameSync(temporary, path);
  } finally { try { unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; } }
}
// The texts of the blocks live once, in the fences of work-visibility.md, step 3; this script knows only their markers.
function canonicalBlocks() {
  const reference = read(join(dirname(fileURLToPath(import.meta.url)), '../skills/myarchitect/references/work-visibility.md')) ?? '';
  const fences = [...reference.replaceAll('\r\n', '\n').matchAll(/^( *)```markdown\n([^]*?)^\1```$/gm)]
    .map(([, indent, text]) => text.replace(new RegExp(`^${indent}`, 'gm'), ''));
  return blocks.map(([label, marker]) => {
    const text = fences.find(fence => fence.startsWith(`${marker}\n`));
    if (!text) throw new Error(`The installed plugin has no text of the ${label} block in work-visibility.md, step 3; no file was changed`);
    return { label, marker, text };
  });
}
// Blocks follow the old text after one empty line, in the line endings of the file.
function append(text, added) {
  const eol = /\r?\n/.exec(text)?.[0] ?? '\n';
  const gap = text === '' || /(^|\n)\r?\n$/.test(text) ? '' : text.endsWith('\n') ? eol : eol + eol;
  return text + gap + added.map(item => item.text).join('\n').replaceAll('\n', eol);
}
function inspect() {
  const directory = stat(folder);
  if (directory && !directory.isDirectory()) throw new Error('Invalid .architect directory; symbolic links are not followed');
  const config = read(join(folder, 'traceability.json'));
  const projectId = config ? JSON.parse(config).projectId : undefined;
  const instructions = readInstructions();
  const instructionHashes = Object.fromEntries(instructionNames.map(name => [name, instructions[name] === null ? null : createHash('sha256').update(instructions[name]).digest('hex')]));
  const raw = read(path, 64 * 1024);
  let receipt = null;
  if (raw !== null) {
    try { receipt = JSON.parse(raw); } catch { throw new Error('Invalid workflow receipt JSON; preserve it for review'); }
    const hashes = receipt?.instructionHashes;
    const validHashes = hashes && typeof hashes === 'object' && !Array.isArray(hashes)
      && Object.keys(hashes).length === instructionNames.length
      && instructionNames.every(name => Object.hasOwn(hashes, name) && (hashes[name] === null || typeof hashes[name] === 'string' && /^[a-f0-9]{64}$/.test(hashes[name])));
    const validDate = typeof receipt?.reviewedAt === 'string' && Number.isFinite(Date.parse(receipt.reviewedAt))
      && new Date(receipt.reviewedAt).toISOString() === receipt.reviewedAt;
    if (!receipt || receipt.schemaVersion !== 1 || !Number.isInteger(receipt.contractVersion) || receipt.contractVersion < 1 || receipt.contractVersion > contractVersion || typeof receipt.projectId !== 'string' || !receipt.projectId.trim() || typeof receipt.authoritySource !== 'string' || !receipt.authoritySource.trim() || !validHashes || !validDate) throw new Error('Invalid or unsupported workflow receipt; preserve it for review');
  }
  return { projectId, instructions, instructionHashes, receipt, raw };
}
function context(reason) {
  const message = `<architect-workflow>\n${reason}\nRead myarchitect references/work-visibility.md. Reconcile only stale agent-generated AGENTS.md/CLAUDE.md rules against evidenced current owner instructions; preserve real restrictions. Accepted work must become visible through proportional work, enqueue/claim and truthful progress without another permission round. Keep project rules in AGENTS.md (tracked by git, imported by CLAUDE.md with an @AGENTS.md line) with the owner-decisions, practices and architecture-principles blocks (work-visibility.md, step 3; the blocks action of workflow-contract.mjs adds the missing ones), never in the user's personal ~/.claude/CLAUDE.md; a new lesson or rule is routed by level under the practices skill and written only after the owner's yes. Record .architect/agent-workflow.json only after this review. This check is read-only; a receipt is not authorization or proof of live board state.\n</architect-workflow>`;
  if (process.env.CURSOR_PLUGIN_ROOT) console.log(JSON.stringify({ additional_context: message }));
  else if (process.env.CLAUDE_PLUGIN_ROOT && !process.env.COPILOT_CLI) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: message } }));
  else console.log(message);
}
const [action, ...args] = process.argv.slice(2);
try {
  if (action === 'check') {
    if (args.length) throw new Error('check takes no arguments');
    try {
      const { projectId, instructions, instructionHashes, receipt } = inspect();
      const effective = name => name === 'CLAUDE.md' && importsAgents(instructions[name]) ? instructions[name] + (instructions['AGENTS.md'] || '') : instructions[name];
      const missing = blocks.map(([label, marker]) => [label, instructionNames.filter(name => instructions[name] !== null && !effective(name).includes(marker))])
        .filter(([, names]) => names.length).map(([label, names]) => `${label} block is missing in ${names.join(', ')}.`);
      if (!receipt) context('Workflow review receipt is missing.');
      else if (receipt.contractVersion !== contractVersion) context('Workflow contract changed (version 5 adds the architecture-principles block, version 4 makes AGENTS.md the project rules canon imported by CLAUDE.md, version 3 adds the practices block, version 2 the owner-decisions block); review the upgrade delta.');
      else if (projectId && receipt.projectId !== projectId) context('Project identity changed; reconcile the binding before writes.');
      else if (instructionNames.some(name => receipt.instructionHashes[name] !== instructionHashes[name])) context('Local instructions changed since their workflow review.');
      else if (missing.length || layout(instructions).length) context([...missing, ...layout(instructions)].join(' '));
    } catch (error) { context(`Invalid or unsupported local workflow state: ${error.message}`); }
  } else if (action === 'record') {
    const options = {};
    while (args.length) {
      const flag = args.shift(); const value = args.shift();
      if (!['--project-id', '--authority-source'].includes(flag) || options[flag] !== undefined || !value?.trim() || value.startsWith('--') || value.length > 2000) throw new Error('record requires --project-id <verified pid> --authority-source <reviewed owner instruction reference>');
      options[flag] = value;
    }
    if (!options['--project-id'] || !options['--authority-source']) throw new Error('Verified project identity and reviewed owner instruction reference are required');
    const state = inspect();
    if ((state.projectId && state.projectId !== options['--project-id']) || (state.receipt && state.receipt.projectId !== options['--project-id'])) throw new Error('Project identity differs; refusing to replace the workflow receipt');
    const receipt = { schemaVersion: 1, contractVersion, projectId: options['--project-id'], authoritySource: options['--authority-source'], reviewedAt: new Date().toISOString(), instructionHashes: state.instructionHashes };
    mkdirSync(folder, { recursive: true });
    replaceFile(path, state.raw, JSON.stringify(receipt, null, 2) + '\n', 0o600);
    console.log('Recorded local workflow review; instructions and live project data were not modified.');
  } else if (action === 'blocks') {
    if (args.length) throw new Error('blocks takes no arguments');
    const canonical = canonicalBlocks();
    const rules = readInstructions();
    const name = rules['AGENTS.md'] === null && rules['CLAUDE.md'] !== null ? 'CLAUDE.md' : 'AGENTS.md';
    const before = rules[name];
    const created = before === null;
    const missing = canonical.filter(({ marker }) => !before?.includes(marker));
    if (missing.length) {
      rules[name] = append(before ?? '', missing);
      replaceFile(join(root, name), before, rules[name]);
    }
    if (created) {
      rules['CLAUDE.md'] = '@AGENTS.md\n';
      replaceFile(join(root, 'CLAUDE.md'), null, rules['CLAUDE.md']);
    }
    const labels = items => items.map(({ label }) => label).join(', ') || 'none';
    console.log(`Rules file: ${join(root, name)}${created ? ' (created)' : ''}`);
    console.log(`Added: ${labels(missing)}`);
    console.log(`Kept unchanged: ${labels(canonical.filter(item => !missing.includes(item)))}`);
    if (created) console.log('CLAUDE.md created with the line `@AGENTS.md`');
    const copies = name === 'AGENTS.md' ? canonical.filter(({ marker }) => rules['CLAUDE.md']?.includes(marker)) : [];
    if (copies.length) console.log(`CLAUDE.md keeps its own copy of: ${labels(copies)}. The project needs one copy, in AGENTS.md: merge them after the owner's yes.`);
    for (const note of layout(rules)) console.log(note);
  } else throw new Error('Usage: workflow-contract.mjs check | blocks | record --project-id <pid> --authority-source <reference>');
} catch (error) {
  console.error(`Architect workflow: ${error.message}`);
  process.exitCode = 1;
}
