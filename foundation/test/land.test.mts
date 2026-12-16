import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { landStudy } from '../local/land.mts'

test('the land comparison uses the same grid as the game and every entrance has access', () => {
  const study = landStudy()
  const html = readFileSync(new URL('../../Roads.html',import.meta.url),'utf8')
  assert.ok(html.includes(JSON.stringify(study.map(({sites,gateway,...view})=>view))))
  assert.equal(study.length,48)
  for (const view of study) {
    const used = ({opening:75,infill:84,park:89,duplex:88} as Record<string,number>)[view.plan]
    const extra = {none:0,street:3,freeway:6}[view.corridor]
    assert.equal(view.regionalAccess,['west','east'].includes(view.link))
    assert.equal(view.width,12)
    assert.equal(view.height,12)
    assert.equal(144-view.vacantLots,used+extra+(view.link==='local'?0:4))
    assert.equal(view.sites.every(s => s.connected),true)
    assert.equal(view.homes,view.plan==='opening'?9:view.plan==='duplex'?17:12)
    assert.equal(view.servicePlaces,45)
    assert.equal(view.land!.buildings+view.land!.streets+view.land!.freeways,used+extra+(view.link==='local'?0:4))
  }
})
