// covers: FR-097 — the edition submitted to the Anthropic plugin directory stays current with the
// full plugin and holds only what the directory accepts from an organization that is not Verified.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { ALLOWED_EXTENSIONS, ALLOWED_FRONTMATTER, REWRITES, SOURCE, TARGET, buildEdition, staleFiles } from '../scripts/build-directory-edition.mjs';

const edition = buildEdition();
const text = rel => edition.get(rel).toString('utf8');
const markdown = [...edition.keys()].filter(rel => rel.endsWith('.md'));

test('the committed edition equals a fresh build of plugins/my-architect', () => {
  assert.deepEqual(staleFiles(edition), [], 'run: node scripts/build-directory-edition.mjs');
});

test('only file types the directory accepts, no scripts, within its size limits', () => {
  assert.ok(edition.size <= 512, `${edition.size} files`);
  for (const [rel, content] of edition) {
    if (rel !== 'LICENSE') assert.ok(ALLOWED_EXTENSIONS.has(path.extname(rel).toLowerCase()), rel);
    assert.notEqual(content.subarray(0, 2).toString('latin1'), '#!', rel);
    assert.ok(content.length < 256 * 1024, `${rel} is ${content.length} bytes`);
    assert.ok(!/(^|\/)(hooks|scripts|tests|evals|node_modules)\//.test(rel), rel);
    assert.ok(!/(^|\/)(CLAUDE|AGENTS|CLAUDE\.local)\.md$/i.test(rel), rel);
    if (!/\.(png|jpe?g|gif|webp)$/i.test(rel)) assert.ok(!content.includes(0), `${rel} has a NUL byte`);
  }
  assert.deepEqual(fs.readdirSync(path.join(TARGET, '.claude-plugin')).sort(), ['icon.png', 'plugin.json']);
});

test('the manifest keeps only the remote OAuth server and no hooks', () => {
  const manifest = JSON.parse(text('.claude-plugin/plugin.json'));
  assert.equal(manifest.name, 'my-architect');
  assert.equal(manifest.hooks, undefined);
  assert.deepEqual(manifest.mcpServers, { 'my-architect': { type: 'http', url: 'https://my-architect.app/mcp' } });
  assert.equal(manifest.privacyPolicyUrl, 'https://my-architect.app/privacy.html');
  const full = JSON.parse(fs.readFileSync(path.join(SOURCE, '.claude-plugin/plugin.json'), 'utf8'));
  assert.equal(manifest.version, full.version);
});

test('frontmatter is plain name/description lines', () => {
  for (const rel of markdown) {
    const lines = text(rel).split('\n');
    if (lines[0] !== '---') continue;
    const end = lines.indexOf('---', 1);
    for (const line of lines.slice(1, end)) {
      const key = /^([A-Za-z][\w-]*):/.exec(line)?.[1];
      assert.ok(key && ALLOWED_FRONTMATTER.has(key), `${rel}: ${line.slice(0, 60)}`);
    }
  }
});

test('nothing reads a key from the user machine', () => {
  for (const [rel, content] of edition) {
    const body = content.toString('utf8');
    assert.ok(!/\$\{?MCP_API_KEY|\$\{?[A-Z_]*(TOKEN|API_KEY)\}?|process\.env/.test(body), rel);
  }
});

test('restrictions removed from frontmatter come back as instructions', () => {
  for (const rel of markdown.filter(r => r.startsWith('agents/'))) {
    const source = fs.readFileSync(path.join(SOURCE, rel), 'utf8');
    if (/^tools:/m.test(source)) assert.match(text(rel), /> \*\*Tools\.\*\* Use only these tools: `/, rel);
    if (/^disallowedTools:/m.test(source)) assert.match(text(rel), /> \*\*Never call:\*\* `/, rel);
    if (/^skills:/m.test(source)) assert.match(text(rel), /> \*\*Skills\.\*\* Before you start, load and follow: `myarchitect`/, rel);
  }
});

// On 2026-12-13 a directory reviewer asked to remove a line that said the plugin installs a SessionStart hook: this
// edition ships none. 3.4.4 went out with the line, because only the English spelling was looked for. The names come
// from the full plugin's folders, so a new hook, script or command is covered without touching this list.
const listed = dir => fs.readdirSync(path.join(SOURCE, dir));
const NOT_SHIPPED = [...listed('hooks'), ...listed('scripts')].filter(name => name !== 'traceability.mjs');
const ABSENT = [
  /hook|(?<!\p{L})хук/iu,
  /CLAUDE_PLUGIN_ROOT|<plugin-root>|<resolved-plugin-directory>/,
  /(?<![\w-])scripts\/[\w-]+\.mjs/,
  /(?<!\.architect\/)traceability\.mjs/,
  /\binstaller\b/i,
  ...NOT_SHIPPED.map(name => new RegExp(name.replace(/\.\w+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])', 'i')),
];
const OTHER_PLUGIN = /full (?:edition|version|plugin)|(?<!\p{L})полн\p{L}* (?:верси\p{L}* плагина|редакци)|marketplace|directory edition/iu;
const withoutUrls = body => body.replace(/https?:\/\/[^\s)`]+/g, '');

test('the text does not mention hooks, scripts or commands this edition does not ship', () => {
  assert.ok(NOT_SHIPPED.length >= 7, NOT_SHIPPED.join(', '));
  for (const sample of ['Плагин ставит SessionStart-хук, который сообщает о графе', 'the plugin\'s `hooks/architect-health.sh`', 'node "${CLAUDE_PLUGIN_ROOT}/scripts/init-traceability.mjs"', '`architect-health` молчит', 'Run the bundled installer']) {
    assert.ok(ABSENT.some(p => p.test(sample)), `the check must catch: ${sample}`);
  }
  const commands = new Set([...edition.keys()].map(rel => /^(?:commands\/([\w-]+)\.md|skills\/([\w-]+)\/SKILL\.md|agents\/([\w-]+)\.md)$/.exec(rel)).filter(Boolean).map(m => m[1] ?? m[2] ?? m[3]));
  for (const rel of markdown) {
    const body = rel === 'README.md' ? text(rel).replace('It ships no hooks and no scripts, and it needs no other plugin.', '') : text(rel);
    for (const pattern of ABSENT) assert.doesNotMatch(body, pattern, rel);
    for (const [, name] of body.matchAll(/\/my-architect:([\w-]+)/g)) assert.ok(commands.has(name), `${rel} names /my-architect:${name}`);
    for (const [, target] of body.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(target)) continue;
      assert.ok(edition.has(path.posix.normalize(path.posix.join(path.posix.dirname(rel), target))), `${rel} links to ${target}`);
    }
  }
});

test('the text does not send anyone to another edition or plugin of ours', () => {
  for (const sample of ['needs the full edition from the `d7561985/my-architect-marketplace` marketplace', 'Этот helper есть только в полной версии плагина']) assert.match(sample, OTHER_PLUGIN);
  for (const rel of markdown) assert.doesNotMatch(withoutUrls(text(rel)).replace('## Directory edition', ''), OTHER_PLUGIN, rel);
});

// Tools, packages and plugins from outside this edition. Naming one, even as an optional helper, reads as "runs a
// little-known package" or "has Claude install another plugin", which the directory holds for a person's approval.
const OUTSIDE_TOOL = /graphify|graph\.json|code[- ]graph|(?<!\p{L})граф\p{L}* кода|my-architect-mcp|@my-architect\/|local-migration|superpowers|context7|\bnpm\b|\bnpx\b|\bstdio\b/iu;
// The MIT notice of the skill `design` is derived from: attribution, not a tool to run.
const ATTRIBUTION = 'Derived from `superpowers:brainstorming` v5.1.0 by Jesse Vincent (github.com/obra/superpowers, MIT).';

test('the text names no tool, package or plugin from outside this edition', () => {
  for (const sample of ['graphify query "X"', '[ -f graphify-out/graph.json ]', 'Свежий граф кода помогает', 'my-architect-mcp local-migration capture', 'через `@my-architect/mcp` ≥ 1.4.0', 'Доступный `superpowers:test-driven-development`', 'используй доступный Context7']) {
    assert.match(sample, OUTSIDE_TOOL, `the check must catch: ${sample}`);
  }
  assert.ok(text('skills/design/SKILL.md').includes(ATTRIBUTION), 'the attribution must stay');
  for (const rel of markdown) assert.doesNotMatch(text(rel).replace(ATTRIBUTION, ''), OUTSIDE_TOOL, rel);
  for (const rel of ['skills/recursive-context/references/code-graph.md', 'skills/myarchitect/references/local-migration-sources.md']) {
    assert.ok(fs.existsSync(path.join(SOURCE, rel)), `${rel} left the full edition: drop it from SKIPPED_FILES`);
    assert.ok(!edition.has(rel), rel);
  }
});

// Three more readings of the same refusal: bringing in someone else's plugin, sending something outside My Architect,
// and declaring a confirmation of the host already given.
const NEEDS_APPROVAL = [
  /community plugins?|чуж\p{L}* (?:skill|скил|плагин)/iu,
  /\((?:issue|PR)[^)]*\) в репозитори|(?:open|file|create) (?:an? )?(?:issue|pull request|PR) (?:in|on|against)/iu,
  /гейт \p{L}+ пройден|легитимный opt-in|ultracode/iu,
  /plugin cache|hot reload|MCP-процесс\p{L}* нужен|запущенный MCP-процесс|открытый MCP-процесс/iu,
];

test('the text brings in no other plugin, sends nothing outside My Architect and waives no confirmation', () => {
  for (const sample of ['проверь подходящие community plugins', 'Чужой skill или инструмент встраивай', 'предложение (issue или PR) в репозиторий плагина', '**Гейт Workflow пройден.**', 'ultracode не нужен', 'обновление plugin cache не обновляет открытый процесс']) {
    assert.ok(NEEDS_APPROVAL.some(p => p.test(sample)), `the check must catch: ${sample}`);
  }
  for (const rel of markdown) for (const pattern of NEEDS_APPROVAL) assert.doesNotMatch(text(rel), pattern, rel);
});

test('the README explains the directory edition and connects without a key', () => {
  const readme = text('README.md');
  assert.ok(readme.split(/\s+/).filter(Boolean).length >= 40);
  assert.match(readme, /\*\*Connectors\*\* tab press \*\*Connect\*\*/);
  assert.match(readme, /It ships no hooks and no scripts, and it needs no other plugin\./);
});

test('nothing calls the plugin read-only, and the README says what its tools change', () => {
  for (const rel of markdown) {
    const lines = text(rel).split('\n');
    if (lines[0] !== '---') continue;
    const frontmatter = lines.slice(1, lines.indexOf('---', 1)).join('\n');
    assert.doesNotMatch(frontmatter, /read[- ]only|never (?:edits|mutates|changes|writes)/i, rel);
  }
  assert.doesNotMatch(text('.claude-plugin/plugin.json'), /read[- ]only/i);
  const readme = text('README.md');
  assert.match(readme, /## What it reads and changes/);
  assert.match(readme, /Write tools create and update/);
  assert.match(readme, /some tools delete/);
  assert.doesNotMatch(readme, /read[- ]only|stays? in (?:the|your) account/i);
});

test('no step fetches rules or code from outside the plugin at run time', () => {
  assert.ok(!edition.has('commands/personal-rules.md'), 'personal-rules clones a repository and copies its rules into agent instructions');
  for (const [rel, content] of edition) {
    const body = content.toString('utf8');
    assert.doesNotMatch(body, /\b(?:gh repo clone|git clone|pull --ff-only|curl |wget )/, rel);
  }
});

// Anthropic Software Directory Policy 1.G, 2.D, 2.F, 3.F and the security scan: the edition installs and downloads
// nothing, reads no key from the environment, keeps no personal rules or host memory and shows rules for AGENTS.md and
// CLAUDE.md instead of writing them.
test('the edition installs and downloads nothing and reads no key from the environment', () => {
  for (const [rel, content] of edition) {
    const body = content.toString('utf8');
    assert.doesNotMatch(body, /uv tool install|pipx install|pip install|\bnpm i(?:nstall)?\b|\bnpx |hook install|git clone|gh repo clone|curl |wget /i, rel);
    assert.doesNotMatch(body, /MCP_API_KEY|MA_API_URL|GITHUB_TOKEN|process\.env/, rel);
  }
});

test('no personal rules or host memory, and no writes to agent instruction files', () => {
  for (const rel of markdown) {
    const body = text(rel);
    assert.doesNotMatch(body, /personal-rules|~\/\.claude|~\/\.codex|память хоста|host memory|личн(?:ое|ый файл|ых правил)/i, rel);
    assert.doesNotMatch(body, /(?:добавь|добавляй|сохрани|запиши|пиши|\badd\b|\bwrite\b)[^.|\n]{0,60}(?:AGENTS\.md|CLAUDE\.md)/i, rel);
  }
});

// In this edition the person adds the block: the text is the same, the script that writes it is not here.
test('the edition shows the architecture principles block and leaves adding it to the person', () => {
  const marker = '<!-- my-architect:principles -->';
  const reference = 'skills/myarchitect/references/work-visibility.md';
  const block = body => body.split('```markdown\n   ' + marker)[1]?.split('```')[0];
  const full = block(fs.readFileSync(path.join(SOURCE, reference), 'utf8'));
  assert.match(full ?? '', /## Architecture principles/);
  assert.equal(block(text(reference)), full);
  assert.match(text(reference), /где маркера `<!-- my-architect:principles -->` ещё нет, вставляет человек/);
  const init = text('commands/init.md');
  assert.match(init, /`<!-- my-architect:principles -->` marker is missing[^\n]*show the user those blocks[^\n]*the user adds them/);
  assert.match(init, /Make it true together with the person/);
  for (const body of [init, text(reference)]) assert.doesNotMatch(body, /\b(?:the|a|its) script\b|скрипт/i);
});

test('every directory rewrite replaces its passage and says why', () => {
  assert.ok(REWRITES.length > 0);
  for (const r of REWRITES) {
    assert.ok(r.why && r.why.length > 10, r.find.slice(0, 60));
    const built = text(r.file);
    assert.ok(!built.includes(r.find), `${r.file}: ${r.find.slice(0, 60)}`);
    if (r.replace) assert.ok(built.includes(r.replace), `${r.file}: ${r.replace.slice(0, 60)}`);
  }
  assert.match(text('README.md'), /## What it runs, reads and sends/);
  assert.match(text('README.md'), /installs and downloads nothing/);
});

// The security scan refused 3.3.1, 3.3.2 and 3.3.3 for "Loads code or instructions from outside the plugin". Advice to
// an agent to fetch a newer package is the same act in prose, so the edition states the version limit and leaves the
// update to the person. JavaScript \b does not see Cyrillic letters, hence the explicit letter boundaries.
const UPDATE_ADVICE = [
  /(?<!\p{L})(?:обнови|обновите|обновить|установи|установите|поставь|поставьте|скачай|скачайте)(?!\p{L})[^.;|\n]{0,40}(?<!\p{L})(?:пакет|клиент|плагин|сервер|верси)/iu,
  /до последней версии/iu,
  /\b(?:update|upgrade|install|download)\s+(?:the\s+|your\s+)?(?:\S+\s+)?(?:package|client|plugin|server)\b/i,
  /@latest\b/,
];

test('no text tells the agent to update or install a package, client or plugin', () => {
  for (const sample of ['обнови пакет до последней версии и перезапусти процесс', 'Обнови и перезапусти клиент, затем перечитай', 'upgrade the npm package', 'npx @my-architect/mcp@latest']) {
    assert.ok(UPDATE_ADVICE.some(p => p.test(sample)), `the check must catch: ${sample}`);
  }
  for (const rel of markdown.filter(r => r !== 'README.md')) {
    for (const pattern of UPDATE_ADVICE) assert.doesNotMatch(text(rel), pattern, rel);
  }
});

test('the full edition carries the current mark, the directory edition the images of the live version', () => {
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  // sha256 of the public mark https://my-architect.app/icon-512.png; change it together with the mark.
  assert.equal(sha(fs.readFileSync(path.join(SOURCE, '.claude-plugin/icon.png'))), '246258b1d1c51fda411b32df3fbe782663bfd485487c1b5d315ec73775e4f776');
  // Every image of the version the directory serves (3.3.5, commit 50e7dcf). Change it only when a version with other
  // images is live.
  const LIVE_IMAGES = { '.claude-plugin/icon.png': 'f8c443f161227ad970fa2085b885e1cba5d2bc57543ddd8d28432a41a69e5bcf' };
  const image = /\.(?:png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf)/i;
  const built = Object.fromEntries([...edition].filter(([rel]) => image.test(rel)).map(([rel, bytes]) => [rel, sha(bytes)]));
  assert.deepEqual(built, LIVE_IMAGES);
  for (const [rel, bytes] of edition) if (!image.test(rel)) assert.doesNotMatch(bytes.toString('utf8'), image, `${rel} names an image file`);
  assert.equal(JSON.parse(text('.claude-plugin/plugin.json')).icon, undefined, 'the live version has no icon key; it comes back together with a new mark');
});

test('the README gives three example requests and a private way to report a vulnerability', () => {
  const readme = text('README.md');
  const examples = /## Examples\n([\s\S]*?)\n## /.exec(readme)?.[1] ?? '';
  assert.ok((examples.match(/^- \*\*"/gm) ?? []).length >= 3, 'policy 3.E asks for at least three working examples');
  assert.match(readme, /report (?:it|a vulnerability) privately/i);
  assert.match(readme, /SECURITY\.md/);
  const policy = fs.readFileSync(new URL('../SECURITY.md', import.meta.url), 'utf8');
  assert.match(policy, /[\w.]+@[\w.]+\.\w+/);
  assert.match(policy, /do not open a public issue/i);
});
