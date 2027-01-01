// Contract checks for the check passport guidance; they do not prove agent behaviour.
// The worked example is checked as an example: every line filled, the sums recomputed, the documented call executed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const ref = name => read(`skills/myarchitect/references/${name}.md`);
const passport = ref('check-passport');
const section = n => passport.split(new RegExp(`^## ${n}\\. .*$`, 'm'))[1].split(/^## \d+\. /m)[0];
const table = text => text.split('\n').filter(line => line.startsWith('|')).slice(2)
  .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
const plain = cell => cell.replace(/\*\*|`/g, '');
const slug = heading => heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');

test('the steps every task passes lead to the passport, and its links reach real sections', () => {
  const steps = {
    traceability: /до первого прогона заполни семь верхних строк \[паспорта проверки\]\(check-passport\.md\)[^\n]*Обычному тесту и мелочи вроде подписи или отступа паспорт не нужен/,
    'product-line': /`partial`, но `reason` начинается с «не проверено: …»[^\n]*\[check-passport\.md\]\(check-passport\.md\), раздел 5/,
    workflows: /Чужой, прежний или ручной зелёный результат засчитывай по \[check-passport\.md\]\(check-passport\.md\), раздел 4/,
    'epic-verification': /можно ли верить самому «прошло» — по \[check-passport\.md\]\(check-passport\.md\), раздел 4/,
  };
  for (const [name, pattern] of Object.entries(steps)) assert.match(ref(name), pattern, name);
  assert.match(ref('traceability'), /\*\*Чем проверять\.\*\*[\s\S]*\*\*Самодостаточный TDD минимум\.\*\*/, 'the choice of the check comes before the first run');
  assert.match(ref('traceability'), /Чужому, прежнему и ручному «прошло» верь по восьми вопросам \[check-passport\.md\]\(check-passport\.md\), раздел 4/);
  assert.match(read('skills/myarchitect/SKILL.md'), /\[`references\/check-passport\.md`\]\(references\/check-passport\.md\)/);
  assert.match(read('skills/myarchitect/SKILL.md').split('3. **Trace')[1].split('\n')[0], /check-passport\.md/);
  assert.match(read('skills/practices/SKILL.md').split('## 3. ')[1].split('## 4. ')[0], /\(\.\.\/myarchitect\/references\/check-passport\.md\)/);
  assert.match(section(4), /Восемь вопросов/);
  assert.equal(section(4).match(/^\d\. \*\*/gm).length, 8);
  assert.match(passport, /^## 5\. Какой это факт и что записать$/m);
  assert.match(passport, /^## 7\. Второй проверяющий$/m);
  for (const [, file, anchor] of passport.matchAll(/\]\(([\w-]+\.md)#([^)]+)\)/g)) {
    const headings = [...ref(file.replace('.md', '')).matchAll(/^#+ (.+)$/gm)].map(m => slug(m[1]));
    assert.ok(headings.includes(anchor), `${file}#${anchor}`);
  }
});

test('the essence is always in context, because an agent does not open the reference unasked', () => {
  const block = ref('work-visibility').split('<!-- my-architect:practices -->\n   ## ')[1].split('```')[0];
  const line = block.split('\n').find(text => /A "passed" is a claim/.test(text)) ?? '';
  for (const part of [/counted from a named version of the rule/, /planted fault it must fail on/, /control on a known-good case/, /second checker/, /how many of how many/, /"not proven"/, /references\/check-passport\.md/]) assert.match(line, part);
  const core = read('skills/practices/core.md').split('\n').find(text => text.startsWith('- «Прошло» — заявление')) ?? '';
  for (const part of [/из названной версии правила/, /подложенная ошибка/, /контроль на исправном/, /кто перепроверит/, /сколько проверено из скольких/, /«не доказано»/, /references\/check-passport\.md/]) assert.match(core, part);
});

test('a small change stays without a passport, a costly one gets all of it', () => {
  const [small, costly] = table(section(1));
  assert.match(small[0], /Подпись, отступ, параметр/);
  assert.match(small[1], /Паспорт не заводится/);
  assert.match(passport.split('## 1.')[0], /Своему обычному тесту, который только что покраснел на мутации, хватает Trace/);
  for (const word of ['Деньги', 'данные', 'доступ', 'основной путь']) assert.ok(costly[0].includes(word), word);
  assert.match(costly[1], /все одиннадцать строк/);
});

test('every kind says what it sees, when to choose it, what to plant and what it misses', () => {
  const kinds = table(section(2));
  assert.deepEqual(kinds.map(row => plain(row[0])), ['answer', 'record', 'requests', 'log', 'state', 'screen', 'layout', 'picture', 'frames', 'sound', 'measure', 'device', 'person']);
  for (const row of kinds) { assert.equal(row.length, 5, row[0]); for (const cell of row) assert.ok(cell.length > 3, row[0]); }
});

test('the worked example fills every line of the passport, in its order', () => {
  const lines = table(section(3));
  assert.equal(lines.length, 11);
  assert.deepEqual(lines.map(row => row[0]), [...Array(7).fill('до прогона'), ...Array(4).fill('после')]);
  const example = table(section(8));
  const names = lines.map(row => plain(row[1]));
  assert.deepEqual(new Set(example.map(row => row[0])), new Set(names));
  assert.deepEqual(example.map(row => row[0]), names);
  for (const [name, text] of example) assert.ok(text.length > 40, `${name} is filled`);
});

test('the sums of the example follow from its rule and conditions', () => {
  const row = Object.fromEntries(table(section(8)));
  const cents = text => Math.round(Number(text.replace(/[^\d,]/g, '').replace(',', '.')) * 100);
  const money = text => [...text.matchAll(/\d[\d \u00a0]*,\d\d/g)].map(m => cents(m[0]));
  const [, qtyA, priceA, qtyB, priceB, delivery] = /(\d) × ([\d ]+,\d\d) и (\d) × ([\d ]+,\d\d), доставка ([\d ]+,\d\d)/.exec(row['Условия']);
  const goods = qtyA * cents(priceA) + qtyB * cents(priceB);
  const discount = Math.round(goods * Number(/скидку (\d+) %/.exec(row['Обещание'])[1]) / 100);
  const due = goods - discount + cents(delivery);
  assert.deepEqual(money(row['Ожидаемое']), [goods, discount, goods, discount, cents(delivery), due]);
  const [planted, control] = money(row['Подложенная ошибка']);
  assert.equal(planted, Math.round((goods + cents(delivery)) * 0.9), 'the planted fault is the rule broken on purpose');
  assert.equal(control, goods + cents(delivery), 'the control has no discount');
  assert.notEqual(planted, due);
  assert.deepEqual(money(row['Фактическое']), [due, due, due, planted, control]);
  assert.match(row['Прогоны'], /случаев 2 из 2[^|]*На телефоне не запускалось: о нём FR-42 ничего не обещает/, 'the example answers its own first question');
  assert.match(row['Доказательства'], /контроля и падения/);
});

test('the documented call uses only what record_verification accepts', () => {
  const calls = [];
  vm.runInNewContext(section(8).match(/```js\n([\s\S]*?)\n```/)[1], { record_verification: payload => calls.push(payload) }, { timeout: 100 });
  assert.equal(calls.length, 1);
  const [call] = calls;
  assert.deepEqual(Object.keys(call).sort(), ['actor', 'evidence', 'featureRevisionId', 'implementationId', 'operationId', 'outcome', 'pid', 'productId', 'reason', 'requirementId']);
  assert.equal(call.outcome, 'passed');
  assert.equal(call.reason, null);
  assert.ok(call.evidence.length > 0 && call.evidence.every(line => typeof line === 'string' && line.length > 0 && line.length <= 4000));
  for (const part of [/^вид: /, /правило: /, /^подложено: .*контроль/, /^прогоны: сборка/, /^второй проверяющий: /]) assert.ok(call.evidence.some(line => part.test(line)), String(part));
});

test('each fact maps to an outcome the server has, or to no record at all', () => {
  const facts = Object.fromEntries(table(section(5)).map(([name, , target]) => [plain(name), target]));
  assert.deepEqual(Object.keys(facts), ['прошло', 'прошло частично', 'упало', 'не доказано', 'только измерено', 'не запускалось', 'есть проверка']);
  assert.match(facts['прошло'], /^`passed` с `evidence`/);
  assert.match(facts['прошло частично'], /^`partial`, `reason` начинается с «не проверено: …»; требование не `done`/);
  assert.match(facts['упало'], /^`failed`[^|]*Ещё не разобрана — так и назови, без записи/);
  for (const name of ['не доказано', 'только измерено', 'не запускалось']) assert.match(facts[name], /^записи нет/, name);
  assert.match(section(10), /Не придумывай их/);
  assert.match(section(5), /Факт пишут сразу с тем, чего ему не хватает[^\n]*«только измерено: [^»]*предел назовёт <роль>»/);
});

test('a bad answer is not an answer: only eight good ones make a passed hold', () => {
  const verdicts = Object.fromEntries(table(section(4)).map(([name, when]) => [plain(name), when]));
  assert.deepEqual(Object.keys(verdicts), ['держится', 'не держится', 'не доказано']);
  assert.match(verdicts['держится'], /каждый ответ в пользу «прошло»/);
  assert.match(verdicts['не доказано'], /ответа нет или он плохой/);
  assert.match(section(4), /покраснеть должен каждый/);
});

test('what a permanent test cannot repeat is closed by a passport that holds and an open waiver, in both places', () => {
  assert.match(section(5), /Постоянному тесту нечего повторять[^\n]*паспорт, который держится[^\n]*явный waiver\. В остальных случаях нужен тест/);
  assert.match(ref('workflows'), /Где постоянному тесту нечего повторять[^\n]*исполнение подтверждает паспорт, который держится, а отсутствие теста — явный waiver/);
});

test('a red check is sorted before anyone calls it a defect of the product', () => {
  const words = table(section(6)).map(row => plain(row[0]));
  assert.deepEqual(words, ['известное', 'среда', 'проверка', 'вопрос', 'продукт']);
  assert.match(table(section(6)).at(-1)[2], /сначала раздел 7, потом `add_issue`[^|]*Не успеваешь опровергнуть до конца хода — заведи с пометкой/);
  assert.match(section(6), /пиши «не знаю»/);
  assert.match(section(7), /но не вывод автора, и одно задание — опровергнуть/);
  assert.match(section(7), /«второй проверки не было»/);
});

test('the scenarios were run, every call on the subscription, and the records carry no local paths', () => {
  const data = JSON.parse(read('skills/myarchitect/evals/check-passport-evals.json'));
  assert.ok(data.evals.length >= 3);
  for (const item of data.evals) { assert.ok(item.prompt.length > 60, item.id); assert.ok(item.expectations.length >= 3, item.id); }
  const results = read('skills/myarchitect/evals/CHECK_PASSPORT_RESULTS.md');
  const final = JSON.parse(read('skills/myarchitect/evals/runs/check-passport-2026-12-31-rerun.json')).scenarios;
  const total = { with: 0, without: 0, of: 0 };
  for (const item of data.evals) {
    const scores = Object.entries(final).filter(([key]) => key.split('#')[0] === item.id).map(([, run]) => run.passed);
    assert.ok(scores.length > 0 && scores.every(Boolean), `${item.id} was graded on the final text`);
    const sum = side => scores.reduce((acc, score) => acc + score[side], 0);
    for (const side of Object.keys(total)) total[side] += sum(side);
    assert.ok(results.includes(`| ${item.id} | ${sum('with')}/${sum('of')} | ${sum('without')}/${sum('of')} |`), `${item.id}: the page repeats the run file`);
  }
  assert.ok(results.includes(`**${total.with}/${total.of} (`) && results.includes(`**${total.without}/${total.of} (`), 'the total repeats the run file');
  const runs = readdirSync(new URL('../skills/myarchitect/evals/runs/', import.meta.url)).filter(name => name.startsWith('check-passport'));
  assert.ok(runs.length > 0);
  for (const name of runs) {
    const text = read(`skills/myarchitect/evals/runs/${name}`);
    assert.ok([...text.matchAll(/"apiKeySource": "([^"]*)"/g)].every(m => m[1] === 'none'), name);
    assert.doesNotMatch(text, /\/Users\/|\/home\//, name);
  }
});

test('the passport texts carry no addresses, local paths or tickets of a real project', () => {
  const dir = 'skills/myarchitect/evals/';
  for (const text of [passport, read(`${dir}check-passport-evals.json`), read(`${dir}CHECK_PASSPORT_RESULTS.md`)]) {
    assert.doesNotMatch(text, /https?:\/\/|[\w.+-]+@[\w-]+\.[a-z]{2,}|\/Users\/|~\/projects/i);
    for (const [key] of text.matchAll(/\b[A-Z]{2,}-\d+\b/g)) assert.match(key, /^(?:FR|UTF)-\d+$/, key);
    assert.doesNotMatch(text, /[$€₽]\s?\d|\d\s?(?:[$€₽]|usd|руб)/i);
  }
});
