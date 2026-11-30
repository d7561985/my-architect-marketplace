#!/usr/bin/env node
// Delivers one personal-rules file into the user's agent instruction files inside a marked block.
// check and diff are read-only; apply writes only with --yes, only between its own markers, with a backup.
// It never runs from hooks and never touches text outside its block. No network.
// The block also carries the always-on core of the general practices from the installed plugin
// (skills/practices/core.md next to this script, or --core <file>), so a plugin update makes the block stale.
// Usage: personal-rules.mjs check|diff|apply --source <file> [--yes] [--claude <file>] [--codex <file>] [--core <file>]
import { lstatSync, readFileSync, writeFileSync, renameSync, unlinkSync, realpathSync, existsSync } from 'node:fs';
import { join, dirname, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { createHash, randomUUID } from 'node:crypto';

const BEGIN = '<!-- my-architect:personal-rules begin';
const END = '<!-- my-architect:personal-rules end -->';
const home = homedir();
const shown = path => (path.startsWith(home + '/') ? '~/' + relative(home, path) : path);

function parse(argv) {
  const [action, ...rest] = argv;
  const options = { yes: false };
  while (rest.length) {
    const flag = rest.shift();
    if (flag === '--yes') { options.yes = true; continue; }
    if (!['--source', '--claude', '--codex', '--core'].includes(flag)) throw new Error(`unknown option ${flag}`);
    const value = rest.shift();
    if (!value || value.startsWith('--')) throw new Error(`${flag} needs a value`);
    options[flag.slice(2)] = value;
  }
  if (!['check', 'diff', 'apply'].includes(action)) throw new Error('Usage: personal-rules.mjs check|diff|apply --source <file> [--yes] [--claude <file>] [--codex <file>] [--core <file>]');
  if (!options.source) throw new Error('--source <personal rules file> is required');
  return { action, options };
}

function readBounded(path, limit) {
  const stat = lstatSync(path);
  if (!stat.isFile() && !stat.isSymbolicLink()) throw new Error(`${shown(path)} is not a file`);
  const text = readFileSync(path, 'utf8');
  if (Buffer.byteLength(text) > limit) throw new Error(`${shown(path)} is larger than ${limit} bytes`);
  return text;
}

function targets(options) {
  const codexHome = process.env.CODEX_HOME || join(home, '.codex');
  const list = [{ host: 'claude', path: options.claude || join(home, '.claude', 'CLAUDE.md'), folder: options.claude ? null : join(home, '.claude') },
    { host: 'codex', path: options.codex || join(codexHome, 'AGENTS.md'), folder: options.codex ? null : codexHome }];
  return list.map(t => ({ ...t, installed: t.folder === null || existsSync(t.folder) }));
}

function locate(text) {
  const starts = []; let at = text.indexOf(BEGIN);
  while (at !== -1) { starts.push(at); at = text.indexOf(BEGIN, at + 1); }
  const ends = text.split(END).length - 1;
  if (starts.length === 0 && ends === 0) return { kind: 'missing' };
  if (starts.length !== 1 || ends !== 1) return { kind: 'malformed' };
  const stop = text.indexOf(END);
  if (stop < starts[0]) return { kind: 'malformed' };
  const block = text.slice(starts[0], stop + END.length);
  const sha = /sha256=([a-f0-9]{64})/.exec(block)?.[1];
  return { kind: 'present', from: starts[0], to: stop + END.length, block, sha };
}

function plan(target, source) {
  if (!target.installed) return { ...target, status: 'not installed' };
  const real = existsSync(target.path) ? realpathSync(target.path) : target.path;
  const current = existsSync(real) ? readBounded(real, 1024 * 1024) : '';
  const found = locate(current);
  const block = `${BEGIN} sha256=${source.sha} source=${shown(source.path)} -->\n${source.text.trimEnd()}\n${END}`;
  if (found.kind === 'malformed') return { ...target, real, current, status: 'malformed' };
  const next = found.kind === 'present'
    ? current.slice(0, found.from) + block + current.slice(found.to)
    : current + (current === '' ? '' : current.endsWith('\n') ? '\n' : '\n\n') + block + '\n';
  const status = found.kind === 'missing' ? 'missing' : found.sha === source.sha && found.block === block ? 'current' : 'stale';
  return { ...target, real, current, next, status, old: found.block || '', block };
}

function write(item) {
  const backup = `${item.real}.bak-my-architect-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  if (item.current !== '') writeFileSync(backup, item.current, { flag: 'wx', mode: 0o600 });
  const temporary = join(dirname(item.real), `.personal-rules-${randomUUID()}.tmp`);
  try {
    writeFileSync(temporary, item.next, { flag: 'wx', mode: 0o600 });
    const now = existsSync(item.real) ? readFileSync(item.real, 'utf8') : '';
    if (now !== item.current) throw new Error(`${shown(item.real)} changed while planning; run again`);
    renameSync(temporary, item.real);
  } finally { try { unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; } }
  return backup;
}

try {
  const { action, options } = parse(process.argv.slice(2));
  const sourcePath = isAbsolute(options.source) ? options.source : join(process.cwd(), options.source);
  const corePath = options.core ? (isAbsolute(options.core) ? options.core : join(process.cwd(), options.core)) : join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'practices', 'core.md');
  const core = existsSync(corePath) ? readBounded(corePath, 16 * 1024) : '';
  const text = readBounded(sourcePath, 64 * 1024).trimEnd() + (core ? '\n\n' + core.trimEnd() : '') + '\n';
  const source = { path: sourcePath, text, sha: createHash('sha256').update(text.trimEnd()).digest('hex') };
  const items = targets(options).map(target => plan(target, source));
  if (action === 'check') {
    for (const item of items) console.log(item.status === 'not installed' ? `${item.host}: not installed` : `${shown(item.path)}: ${item.status}`);
  } else if (action === 'diff') {
    for (const item of items) {
      if (item.status === 'not installed') { console.log(`${item.host}: not installed, skipped`); continue; }
      if (item.status === 'malformed') { console.log(`${shown(item.path)}: malformed block, fix it by hand first`); continue; }
      if (item.status === 'current') { console.log(`${shown(item.path)}: current, no change`); continue; }
      console.log(`--- ${shown(item.path)} (${item.status})`);
      for (const line of item.old.split('\n').filter(Boolean)) console.log(`- ${line}`);
      for (const line of item.block.split('\n')) console.log(`+ ${line}`);
    }
  } else {
    if (!options.yes) throw new Error('apply writes only after the user has seen the diff and said yes; pass --yes');
    const bad = items.filter(item => item.status === 'malformed');
    if (bad.length) throw new Error(`malformed block in ${bad.map(item => shown(item.path)).join(', ')}; nothing written`);
    for (const item of items) {
      if (item.status === 'not installed') { console.log(`${item.host}: not installed, skipped`); continue; }
      if (item.status === 'current') { console.log(`${shown(item.path)}: already current`); continue; }
      const backup = write(item);
      console.log(`${shown(item.path)}: block ${item.status === 'missing' ? 'added' : 'updated'}${item.current !== '' ? `; backup ${shown(backup)}` : ''}`);
    }
  }
} catch (error) {
  console.error(`Personal rules: ${error.message}`);
  process.exitCode = 1;
}
