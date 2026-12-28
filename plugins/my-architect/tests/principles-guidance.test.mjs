// Documentation-contract regressions for the architecture principles block, not an executed agent benchmark.
// The `blocks` action that puts it into a project is executed in work-visibility.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const visibility = read('skills/myarchitect/references/work-visibility.md');
const init = read('commands/init.md');
const markers = ['<!-- my-architect:owner-decisions -->', '<!-- my-architect:practices -->', '<!-- my-architect:principles -->'];
const marker = markers[2];
const fence = (visibility.split('```markdown\n   ' + marker)[1] || '').split('```')[0];

test('the architecture principles block is a short English text with six principles, a meaning and a guard for each', () => {
  assert.match(fence, /^\n {3}## Architecture principles\n/);
  assert.ok(fence.split('\n').length < 40, 'a project reads it before every change');
  assert.doesNotMatch(fence, /\p{Script=Cyrillic}/u);
  assert.match(fence, /^ {3}\| Principle \| What it means \| Guarded by \|$/m);
  const rows = [...fence.matchAll(/^ {3}\| \*\*([^*|]+)\*\* \| ([^|]+) \| ([^|]+) \|$/gm)];
  assert.deepEqual(rows.map(row => row[1]), ['Clean architecture', 'SOLID', 'KISS', 'DRY', 'YAGNI', 'TDD']);
  for (const [, name, meaning, guard] of rows) { assert.ok(meaning.length > 60, name); assert.ok(guard.trim(), name); }
  assert.match(fence, /Make it true for this\s+project: write what each principle means here and name the check that guards it/);
  assert.match(fence, /Leave a principle only openly: a short decision record/);
});

test('the reference gives the block to the project and the plugin only adds it where the marker is missing', () => {
  const [ownerDecisions, practices, principles] = markers.map(item => visibility.indexOf('```markdown\n   ' + item));
  assert.ok(ownerDecisions > 0 && ownerDecisions < practices && practices < principles, 'the fences keep the order of the contracts');
  const about = visibility.split('\n').find(line => line.includes('«Architecture principles» (договор версии 5)')) || '';
  assert.match(about, /блок принадлежит проекту/);
  assert.match(about, /что каждый принцип значит здесь и какая проверка его держит/);
  assert.match(about, /Плагин только добавляет его там, где маркера `<!-- my-architect:principles -->` ещё нет, и потом не правит/);
  assert.match(visibility, /Договор версии 5 добавил блок «Architecture principles»/);
  assert.match(visibility, /node "<resolved-plugin-directory>\/scripts\/workflow-contract\.mjs" blocks/);
  assert.match(read('scripts/workflow-contract.mjs'), new RegExp(`const principlesMarker = '${marker}'`));
});

test('init lets the script add the blocks, makes the principles true with the person and records the review last', () => {
  const section = init.split('## Workflow upgrade across hosts')[1];
  const steps = [/node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/workflow-contract\.mjs" blocks/, /Make it true together with the person/, /Persist `\.architect\/agent-workflow\.json`/];
  const places = steps.map(step => section.search(step));
  for (const [index, place] of places.entries()) assert.ok(place > (places[index - 1] ?? -1), `${steps[index]} is missing or out of order`);
  for (const item of markers) assert.ok(section.includes(item), item);
  const principles = section.split('\n').find(line => line.includes('Make it true together with the person')) || '';
  assert.match(principles, /what each principle means here and which check guards it/);
  assert.match(principles, /TDD points to the `covers:` tests of the traceability gate/);
  assert.match(section, /byte for byte/);
  const report = init.split('7. **Report the actual result.**')[1].split('\n')[0];
  assert.match(report, /where the owner-decisions, practices and architecture principles blocks were added/);
});

test('the practices send a change to the principles of its project instead of repeating them', () => {
  const [first] = read('skills/practices/SKILL.md').split('## 5. Архитектура\n')[1].trim().split('\n');
  assert.match(first, /^- \*\*Принципы архитектуры проекта/);
  assert.ok(first.includes(marker), first);
  assert.match(first, /Изменение им следует/);
  assert.match(first, /запись решения[^.]*в том же изменении/);
  for (const name of ['SOLID', 'KISS', 'YAGNI']) assert.doesNotMatch(read('skills/practices/SKILL.md'), new RegExp(name), `${name}: the table lives in the project`);
});
