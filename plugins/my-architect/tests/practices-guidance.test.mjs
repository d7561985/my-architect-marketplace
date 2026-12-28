// Documentation-contract regressions for the practices skill, not an executed agent benchmark.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const skill = read('skills/practices/SKILL.md');
const routing = read('skills/practices/references/lesson-routing.md');
const visibility = read('skills/myarchitect/references/work-visibility.md');
const init = read('commands/init.md');
const marker = '<!-- my-architect:practices -->';

// covers: FR-104
test('the practices skill carries actionable general practices and the lifecycle links to it', () => {
  const front = skill.split('---')[1];
  assert.match(front, /^name: practices$/m);
  assert.match(front, /description: Use when [^\n]*(lesson|запомни)/);
  for (const heading of ['## 1. Размер и темп', '## 2. Владелец: вопросы, решения, сообщения', '## 3. Проверка и приёмка', '## 4. Факты и числа', '## 5. Архитектура', '## 6. Уроки и правила — маршрут']) assert.ok(skill.includes(heading), heading);
  assert.match(skill, /\*\*Приоритет:\*\* прямые слова владельца в текущем разговоре → правила проекта/);
  assert.match(skill, /Свободный текст человека недетерминирован\.\*\* Его понимает модель, а код проверяет то, что она вернула/);
  assert.match(skill, /«Готово» = выкачено \+ принято запуском \+ трекер и документы обновлены/);
  assert.match(skill, /\*\*Мёрж — только после прочитанного зелёного CI на тот же коммит\.\*\* Ожидание CI и мёрж — отдельные шаги/);
  assert.match(skill, /Не сцепляй ожидание CI и мёрж в одну команду без проверки результата/);
  assert.match(skill, /«Этого нет», «не умеет», «единственный» — после прямого запроса к источнику/);
  assert.ok(skill.split('\n').length <= 200, 'core stays compact');
  assert.match(read('skills/design/SKILL.md'), /\*\*Показ и интерфейс\.\*\*[^\n]*\[practices\]\(\.\.\/practices\/SKILL\.md\)/);
  assert.match(read('skills/myarchitect/references/workflows.md'), /Готовность для человека — по \[practices\]/);
  assert.match(read('skills/myarchitect/references/traceability.md'), /перед слиянием — полный набор; правка после полного прогона, даже в одну строку, — снова прогон/);
  assert.match(read('skills/myarchitect/SKILL.md'), /\*\*`practices` \(этот же плагин\)\*\*/);
  assert.match(read('skills/myarchitect/references/solution-discovery.md'), /подтверждай числами: звёзды, число авторов, коммиты за последний месяц/);
});

// covers: FR-104 — the owner made «срок и показ» a general rule (30.11.2026).
test('work longer than about two hours gets one deadline line in the person\'s clock and an early first show', () => {
  const pace = skill.split('## 1. Размер и темп')[1].split('## 2.')[0];
  assert.match(pace, /\*\*Срок и показ — для работы дольше ~2 ч\.\*\*/);
  assert.match(pace, /по часам человека[^\n]*первый показ[^\n]*сверх просьбы[^\n]*во сколько часов/);
  assert.match(pace, /вилку «глубже \/ быстрее» — только при разнице больше часа/);
  assert.match(pace, /Срок = работа \+ тесты \+ выкатка/);
  assert.match(pace, /статус с остатком времени — на смене этапа/);
  const design = read('skills/design/SKILL.md');
  assert.doesNotMatch(design, /не выдумывай календарное обязательство или новую дату первого показа/);
  assert.match(design, /Срок и первый показ для работы дольше ~2 ч — одной строкой по \[practices\]/);
});

// covers: FR-104 — the owner moved the general part of the money rule into the plugin (30.11.2026).
test('paid calls name who pays first, never borrow a production key for local runs and stop on a quarter overrun', () => {
  const pace = skill.split('## 1. Размер и темп')[1].split('## 2.')[0];
  assert.match(pace, /\*\*Деньги на вызовы\.\*\*/);
  assert.match(pace, /До первого платного вызова[^\n]*назови, с чьего счёта/);
  assert.match(pace, /Ключ, общий с рабочей средой, для локальных прогонов не бери/);
  assert.match(pace, /факт дороже сметы больше чем на четверть — остановись и сообщи/);
  assert.match(pace, /При согласованном бюджете каждый шаг не согласуй/);
  assert.doesNotMatch(skill, /по подписке|подписк/i);
});

// covers: FR-104 — the owner moved git isolation and delegation into the plugin (30.11.2026).
test('code work runs in its own copy with only its own files, and the main thread delegates and verifies', () => {
  const pace = skill.split('## 1. Размер и темп')[1].split('## 2.')[0];
  assert.match(pace, /\*\*Своя рабочая копия\.\*\*[^\n]*git worktree/);
  assert.match(pace, /только свои файлы/);
  assert.match(pace, /абсолютн/);
  assert.match(pace, /\*\*Основной разговор сводит и проверяет\.\*\*[^\n]*субагент/);
  assert.match(pace, /Большие файлы субагент пишет на диск/);
});

// covers: FR-105
test('a lesson is routed by level, proposed in one line and written only after the owner says yes', () => {
  for (const group of ['**Общая практика**', '**Личное**', '**Проект**', '**Инструмент**']) assert.ok(routing.includes(group), group);
  assert.match(routing, /«этого нет в общих практиках|в общих практиках этого нет — предлагаю добавить/);
  assert.match(routing, /Пиши только в согласованное место и только после «да» владельца в текущем разговоре/);
  assert.match(routing, /общее «запомни» разрешает запомнить, но не выбирает место за него/);
  assert.match(routing, /Признаки указывают на две группы — раздели правило/);
  assert.match(routing, /Память хоста[^\n]*не заменяет место правила/);
  assert.match(routing, /Урок проекта \(правило из прошлого инцидента\) — в файл уроков проекта[^\n]*`@docs\/agent-lessons\.md`/);
  assert.match(skill, /пиши только после «да» владельца/);
  const fence = visibility.split('```markdown\n   ' + marker)[1].split('```')[0];
  assert.match(fence, /## Working practices and lessons/);
  assert.match(fence, /route it by level/i);
  assert.match(fence, /only after the owner's yes/);
  assert.ok(fence.split('\n').filter(line => line.trim()).length <= 6, 'the project gets a short reference, not a copy of the skill');
  assert.match(init, /practices block[^\n]*AGENTS\.md and CLAUDE\.md/);
  assert.match(read('scripts/workflow-contract.mjs'), new RegExp(`const practicesMarker = '${marker}'`));
});

// covers: FR-106
test('a rule repeated in two or more projects is proposed for the plugin and contradictions go to the owner', () => {
  const section = routing.split('## 5. Консенсус между проектами')[1].split('## 6.')[0];
  assert.match(section, /в двух и более проектах/);
  assert.match(section, /список проектов-источников/);
  assert.match(section, /решение «это одно и то же правило» принимает модель, а не совпадение слов/);
  assert.match(section, /Противоречие между проектами[^\n]*вопрос владельцу/);
  assert.match(section, /исключение из <правило>/);
  assert.match(section, /следующая сверка не поднимала его заново/);
  assert.match(skill, /повторяется в двух и более проектах, предлагай поднять в эти практики/);
});

// covers: NFR-025
test('practices text in the public plugin carries no personal or project-identifying details', () => {
  const dir = new URL('../skills/practices/', import.meta.url);
  const files = ['SKILL.md', 'core.md', 'references/lesson-routing.md', 'evals/RUBRIC.md', 'evals/practices-evals.json'];
  const extra = readdirSync(new URL('evals/', dir)).filter(name => name.endsWith('.md')).map(name => `evals/${name}`);
  const texts = [...new Set([...files, ...extra])].map(name => [name, readFileSync(new URL(name, dir), 'utf8')]);
  texts.push(['work-visibility practices block', visibility.split('```markdown\n   ' + marker)[1].split('```')[0]]);
  texts.push(['work-visibility principles block', visibility.split('```markdown\n   <!-- my-architect:principles -->')[1].split('```')[0]]);
  const forbidden = [/дмитр|dzmitry|dmitry|harupa|гаруп/i, /promo.?factory|ai-video|vini|tarot|delulu|огородсити|reel-(?:god|studio)|tradingplatform/i,
    /ху[йяе]|бля|пизд|[её]б[ау]т|нахуй/i, /[$€]\s?\d|\d\s?(?:\$|€|usd|руб)/i, /[\w.+-]+@[\w-]+\.[\w.]+/, /\/Users\/|~\/projects\//];
  for (const [name, text] of texts) for (const pattern of forbidden) assert.doesNotMatch(text, pattern, `${name}: ${pattern}`);
});

// covers: NFR-026
test('the practices evals define a rubric, paired scenarios and recorded results', () => {
  const data = JSON.parse(read('skills/practices/evals/practices-evals.json'));
  assert.ok(data.evals.length >= 8);
  for (const item of data.evals) { assert.ok(item.prompt.length > 60, item.id); assert.ok(item.expectations.length >= 3, item.id); }
  const rubric = read('skills/practices/evals/RUBRIC.md');
  assert.match(rubric, /«С правилом» проходит не меньше ожиданий, чем «без»/);
  const results = read('skills/practices/evals/PRACTICES_RESULTS.md');
  assert.match(results, /apiKeySource: none/);
  for (const item of data.evals) assert.ok(results.includes(item.id), `result for ${item.id}`);
});
