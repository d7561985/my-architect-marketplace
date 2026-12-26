// Documentation-contract regressions, not an executed agent or server benchmark.
// covers: FR-154
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const flow = read('skills/myarchitect/references/epic-flow.md');
const heading = '### Решение по карте при передаче';
const mapSection = () => {
  assert.ok(flow.includes(heading), `Missing section: ${heading}`);
  return flow.split(heading)[1].split('\n## ')[0].split('\n### ')[0];
};

// The server refuses a hand-over with these codes (my_architect src/epic-flow/map-decisions.ts, app/MCP 1.20.0).
const SERVER_CODES = [
  'EPIC_MAP_DECISION_REQUIRED',
  'EPIC_MAP_LINK_REQUIRED',
  'EPIC_MAP_DECISION_UNLINKED',
  'EPIC_MAP_DECISION_MISMATCH',
  'EPIC_MAP_DECISION_INVALID',
  'EPIC_MAP_SOURCE_UNAVAILABLE',
];

test('the submit_review example carries the map decision', () => {
  const example = flow.split("action: { type: 'submit_review'")[1].split('```')[0];
  assert.match(example, /map: \{ decisions: \[\{ featureId, outcome: 'live' \| 'not-yet', note \}\] \}/);
});

test('the agent finds affected features through catalog impacts and links a changed feature first', () => {
  const section = mapSection();
  assert.match(section, /impact[\s\S]*nodeId[\s\S]*эпика или любой его работы/);
  assert.match(section, /replace_product_catalog/);
  assert.match(section, /Не пропускай фичу/);
});

test('live needs the catalog saved first; not-yet needs a reason; lifecycle is never changed for the gate', () => {
  const section = mapSection();
  assert.match(section, /`live`[\s\S]*Сначала сохрани каталог[\s\S]*`available`[\s\S]*`retired`[\s\S]*summary[\s\S]*Потом передавай/);
  assert.match(section, /`not-yet`[\s\S]*`note` говорит почему/);
  assert.match(section, /Lifecycle ради гейта не меняй/);
});

test('an epic off the map passes outsideMapReason only when it links to nothing', () => {
  const section = mapSection();
  assert.match(section, /decisions: \[\], outsideMapReason/);
  assert.match(section, /Если связи есть, `outsideMapReason` отклоняется/);
});

test('every server refusal code has an action, and confirmation re-checks live decisions', () => {
  const section = mapSection();
  for (const code of SERVER_CODES) assert.match(section, new RegExp(`\\| \`${code}\` \\| \\S`), code);
  assert.match(section, /`confirm_delivery`[\s\S]*`EPIC_REVIEW_STALE`[\s\S]*Верни эпик из review/);
});

test('the guidance names the clients that understand map and how to update an old npx client', () => {
  const section = mapSection();
  assert.match(section, /https:\/\/my-architect\.app\/mcp/);
  assert.match(section, /@my-architect\/mcp` с версии 1\.22\.0/);
  assert.match(section, /старше 1\.22\.0 отклоняет `map`[\s\S]*обнови пакет до последней версии и перезапусти процесс/);
});

test('the close workflow points to the map decision before hand-over', () => {
  const workflows = read('skills/myarchitect/references/workflows.md');
  assert.match(workflows, /`submit_review`[^\n]*решением по карте[^\n]*epic-flow\.md#решение-по-карте-при-передаче/);
});
