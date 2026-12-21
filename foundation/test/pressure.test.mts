import test from 'node:test'
import assert from 'node:assert/strict'
import { regionalPressure,pressureMonth } from '../play/pressure.mts'
import type { ResidentSnapshot,PressureMonth } from '../play/pressure.mts'
const towns={A:'Elm Heights',B:'Millbrook',C:'Northgate',D:'Fairview'}
const opening:ResidentSnapshot[]=[{id:'a',seat:'A',size:4},{id:'b',seat:'B',size:3},{id:'c',seat:'B',size:7}]
const spending=[{origin:'B',rival:'A',cents:400},{origin:'B',rival:'B',cents:600}]
const month=(n:number,people=opening):PressureMonth=>({month:n,opening:people,spending})
const intoElm=(rows:ReturnType<typeof regionalPressure>)=>rows.find(r=>r.origin==='Millbrook'&&r.rival==='Elm Heights')!
test('rolling regional pressure uses original residents, not repeated gross moves',()=>{
 const moved=opening.map(h=>h.id==='b'?{...h,seat:'A'}:h)
 const history=[month(1),month(2,moved),month(3,opening)]
 const rows=regionalPressure(history,moved,towns,[])
 const p=intoElm(rows)
 assert.equal(rows.length,6);assert.equal(p.peopleCount,3);assert.equal(p.peopleTotal,10)
 assert.equal(p.people,.3);assert.equal(p.spending,.4);assert.equal(p.held,2);assert.equal(p.closes,1)
 const returned=intoElm(regionalPressure(history,opening,towns,rows))
 assert.equal(returned.people,0);assert.equal(returned.closes,0)
 assert.equal(intoElm(regionalPressure(history,moved,towns,rows)).closes,2)
 // A fourth month uses month two as its baseline, so the original move drops out.
 assert.equal(intoElm(regionalPressure([...history,month(4)],moved,towns,rows)).people,0)
})
test('zero evidence is distinct from a measured zero and spending excludes tax',()=>{
 const p=regionalPressure([month(1)],opening,towns,[])
 assert.equal(p.find(r=>r.origin==='Fairview')!.people,null)
 assert.equal(p.find(r=>r.origin==='Elm Heights')!.spending,null)
 assert.equal(intoElm(p).people,0)
 const snapshot=pressureMonth(1,[{id:'b',account:'b',size:3,home:{seat:'B',building:'x',unit:0}}],
 [{id:'p',buyer:'b',seller:'shops',destination:'town-A',price:100,tax:8}],
 [{id:'A',account:'town-A'},{id:'B',account:'town-B'}])
 assert.deepEqual(snapshot.spending,[{origin:'B',rival:'A',cents:100}])
})
