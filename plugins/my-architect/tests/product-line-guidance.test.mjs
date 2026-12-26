// Static contract checks for the product line guidance (FR-118); they do not prove agent behaviour.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const reference = read('../skills/myarchitect/references/product-line.md')
const skill = read('../skills/myarchitect/SKILL.md')
const workflows = read('../skills/myarchitect/references/workflows.md')
const init = read('../commands/init.md')
const featureAuthor = read('../agents/feature-author.md')
const evals = JSON.parse(read('../skills/myarchitect/evals/product-line-evals.json'))

test('the skill routes product line projects to the reference from init, authoring and release', () => {
  assert.match(skill, /references\/product-line\.md/)
  assert.match(init, /references\/product-line\.md/)
  assert.match(workflows, /product-line\.md\), раздел 2/)
  assert.match(workflows, /product-line\.md\), раздел 7/)
  assert.match(featureAuthor, /mcp__plugin_my-architect_my-architect__get_product_line/)
  assert.match(featureAuthor, /mcp__plugin_my-architect_my-architect__get_feature_usage/)
})

test('the reference keeps the owner decisions and the derived levels explicit', () => {
  for (const level of ['line-core', 'feature', 'condition', 'product', 'LEVEL_UNASSIGNED']) assert.ok(reference.includes(level), level)
  assert.match(reference, /решение владельца о scope/)
  assert.match(reference, /без поиска по ключевым словам/)
  assert.match(reference, /`line: null` означает «проект не линейка»/)
  assert.match(init, /Init never turns a project into a line without the owner's answer/)
})

test('the reference covers verification, contracts, art inside the feature and the release record', () => {
  for (const tool of ['get_product_line', 'replace_product_line', 'get_product_composition', 'get_feature_usage', 'record_verification', 'get_verifications', 'get_line_contracts', 'get_release_draft', 'record_release', 'get_releases']) assert.ok(reference.includes(tool), tool)
  for (const status of ['verified', 'failed', 'partial', 'evidence-missing', 'unverified', 'no-implementation']) assert.ok(reference.includes(`\`${status}\``), status)
  assert.match(reference, /Арт и анимация принадлежат фиче/)
  assert.match(reference, /RELEASE_INCOMPLETE/)
  assert.match(reference, /RELEASE_COMPOSITION_INCOMPLETE/)
  assert.match(reference, /`companyWide: true`/)
  assert.match(reference, /вход через корпоративный аккаунт/)
  assert.match(reference, /не выкатка и не приёмка владельца/)
})

test('behavior scenarios exist for setup, level suggestion and the release record', () => {
  assert.equal(evals.status, 'authored-not-executed')
  const names = new Set(evals.evals.map((item) => item.name))
  for (const name of ['set-up-two-product-line', 'level-suggestion-for-in-game-wording', 'release-record-before-release']) assert.ok(names.has(name), name)
  for (const item of evals.evals) assert.ok(item.prompt && item.assertions.length > 0, item.id)
})
