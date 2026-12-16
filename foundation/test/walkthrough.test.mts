import test from 'node:test'
import assert from 'node:assert/strict'
import { walkthrough } from '../local/walkthrough.mts'

test('four-round walkthrough reconciles building, occupancy, tax residence and trade', () => {
  const reports = walkthrough()
  assert.deepEqual(reports,walkthrough())
  assert.deepEqual(reports.map(r => r.housing!.residents),[30,32,32,32])
  assert.deepEqual(reports.map(r => r.housing!.vacantHomes),[1,8,8,8])
  assert.deepEqual(reports.map(r => r.taxes.wages),[0,0,270,270])
  assert.deepEqual(reports.map(r => r.taxes.sales),[200,200,200,200])
  assert.deepEqual(reports.map(r => r.closing.held),[165000,110000,55000,0])
  for (let i=1; i<reports.length; i++) assert.deepEqual(reports[i].opening,reports[i-1].closing)
  const orders = 180000 + 60000 + 70000
  const trade = 160000 + 96000 - 22000 - 55000
  const taxes = 4*200 + 2*270
  assert.equal(reports[3].closing.available,3_000_000 - orders - 4*20000 + trade + taxes)
})
