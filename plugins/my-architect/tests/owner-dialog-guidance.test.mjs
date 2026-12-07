// Documentation-contract regressions, not an executed agent or server benchmark.
// covers: FR-159
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const flow = readFileSync(new URL('../skills/myarchitect/references/epic-flow.md', import.meta.url), 'utf8');
const heading = '### Решение владельца в окне Claude';
const section = () => {
  assert.ok(flow.includes(heading), `Missing section: ${heading}`);
  return flow.split(heading)[1].split('\n## ')[0].split('\n**Полномочия policy:**')[0];
};

// The server answers with these codes (my_architect src/mcp/owner-dialog-tool.ts, app/MCP 1.24.0).
const SERVER_CODES = ['OWNER_DIALOG_OAUTH_REQUIRED', 'OWNER_DIALOG_REMOTE_ONLY', 'OWNER_DIALOG_UNSUPPORTED', 'EPIC_DECISION_REQUIRED', 'EPIC_DECISION_STALE'];

test('the owner is asked in a Claude dialog, not sent to the website', () => {
  const text = section();
  assert.match(text, /Не отправляй владельца на сайт/);
  assert.match(text, /подтверждение собственной работы тебе запрещено/);
});

test('the agent records the full blocked action first, then asks with ask_owner_decision', () => {
  const text = section();
  assert.match(text, /decisionRecipient\.identity[\s\S]*request_decision[\s\S]*blockedAction[\s\S]*confirm_delivery[\s\S]*`allow`[\s\S]*`deny`[\s\S]*ask_owner_decision \{pid, nodeId\}/);
});

test('the agent never answers for the owner and reads the result honestly', () => {
  const text = section();
  assert.match(text, /не можешь ответить за владельца/);
  assert.match(text, /answered:false[\s\S]*ничего не изменил/);
  assert.match(text, /Скриптом, своим клиентом или другим аккаунтом окно не отвечают/);
});

test('every server code has an action', () => {
  const text = section();
  for (const code of SERVER_CODES) assert.match(text, new RegExp(`\\| \`${code}\` \\| \\S`), code);
});

test('the command table and the confirmation steps point at the dialog', () => {
  const row = flow.split('\n').find(line => line.startsWith('| `resolve_decision` |'));
  assert.match(row, /ask_owner_decision/);
  assert.match(flow, /При `account-session` агент готовит evidence и полное действие и спрашивает владельца окном в Claude/);
});
