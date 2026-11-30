// Documentation-contract regressions, not an executed agent benchmark.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const design = read('skills/design/SKILL.md');
const discovery = read('skills/myarchitect/references/solution-discovery.md');
const skill = read('skills/myarchitect/SKILL.md');
const workflows = read('skills/myarchitect/references/workflows.md');
const forming = read('skills/myarchitect/references/forming-nodes.md');
const author = read('agents/feature-author.md');
const visibility = read('skills/myarchitect/references/work-visibility.md');
const init = read('commands/init.md');
const marker = '<!-- my-architect:owner-decisions -->';

// covers: FR-101
test('the level and reach of a new setting come from the owner, never from the current code', () => {
  const section = design.split('## 1. ')[1].split('## 2. ')[0];
  assert.match(section, /\*\*Уровень и охват новой настройки\.\*\*/);
  assert.match(section, /существенный scope\/UX, а не техническая развилка/);
  assert.match(section, /только из слов владельца, его записей и принятых спек, не из устройства нынешнего кода/);
  assert.match(section, /один вопрос с вариантами и последствиями до макета/);
  assert.match(section, /отдельным вопросом, а не строкой «как я решил по умолчанию»/);
  assert.match(discovery, /Источник ответа о намерении — слова владельца, его записи и принятые спеки; нынешний код говорит только о том, как есть/);
  const askTwice = skill.split('\n').find(line => line.startsWith('- **Ask twice**'));
  assert.match(askTwice, /Не относится к уровню и охвату новой настройки, видимой пользователю: это не routine/);
  const lane = skill.split('\n').find(line => line.startsWith('| **Реальный смысловой конфликт'));
  assert.match(lane, /уровень и охват новой видимой пользователю настройки без слов владельца/);
});

// covers: FR-102
test('an epic of a new setting carries the owner-quoted level and reach line or an open OQ that holds the mockup', () => {
  const z = workflows.split('## Workflow Z')[1].split('## Workflow D')[0];
  assert.match(z, /`Уровень и охват: <уровень>, <к чему применяется> — «<цитата владельца>»`/);
  assert.match(z, /устройство нынешнего кода цитатой не является/);
  assert.match(z, /type:'OQ', title:'Уровень и охват <настройки>'/);
  assert.match(z, /макет на утверждение не показывается, пока OQ открыт/);
  assert.match(z, /OQ закрывается ответом владельца с цитатой/);
  assert.match(forming, /\*\*Уровень и охват в эпике\.\*\*[^\n]*открытый `OQ` на эпике/);
  assert.match(forming, /«Вне scope» не убирает другой уровень молча/);
  assert.match(author, /level and reach of a new user-visible setting[^\n]*never inferred from how the current code stores it/);
  assert.match(author, /`OQ` requirement «Уровень и охват <setting>»[^\n]*no mockup goes for approval while it is open/);
});

// covers: FR-103
test('init and the contract upgrade put one short owner-decisions block into project instructions only', () => {
  const fence = visibility.split('```markdown\n   ' + marker)[1].split('```')[0];
  assert.match(fence, /## Owner decisions/);
  assert.match(fence, /is the owner's decision/);
  assert.match(fence, /never a "decided by default" line/);
  assert.match(fence, /Canonical rule: my-architect skills/);
  assert.ok(fence.split('\n').filter(line => line.trim()).length <= 6, 'the project gets a short reference, not a copy of the skill');
  assert.match(visibility, /В личный `~\/\.claude\/CLAUDE\.md` пользователя ни плагин, ни агент ничего не пишут/);
  assert.match(visibility, /Договор версии 2 добавил блок «Owner decisions»/);
  assert.match(init, /owner-decisions block[^\n]*AGENTS\.md and CLAUDE\.md[^\n]*at first init and when the workflow contract is upgraded/);
  assert.match(init, /nothing is written to the user's personal `~\/\.claude\/CLAUDE\.md`/);
  assert.match(read('scripts/workflow-contract.mjs'), new RegExp(`const ownerDecisionsMarker = '${marker}'`));
});
