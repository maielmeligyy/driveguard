import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {eyes,features,classify,WindowStats,evaluate} from '../core.js'
function mesh(gap,x=100){
  const pts=[]
  for(const [j,ids] of eyes.entries()){
    ids.forEach((id,i)=>pts[id]={x:120*j+[0,20,60,80,60,20][i],y:[0,-gap/2,-gap/2,0,gap/2,gap/2][i]})
  }
  pts[1]={x,y:64}
  return pts
}
test('pixel EAR and pose offsets with neutral calibration',()=>{
  const base=features(mesh(24))
  assert.equal(base.ear,.3)
  assert.equal(base.turn,0)
  const p=classify(features(mesh(8,150)),base,.2,.15)
  assert.equal(p.closed,true)
  assert.equal(p.turned,true)
  assert.equal(p.turn,.25)
  assert.equal(classify(base,base,.2,.15).turned,false)
  assert.equal(features(null),null)
  assert.equal(features(mesh(10).map(()=>({x:1,y:1}))),null)
})
test('short closure bounded by open samples, dropout cancels candidate',()=>{
  const s=new WindowStats()
  const feed=closed=>s.update({closed})
  feed(false); feed(true)
  assert.equal(feed(false).blinks,1)
  feed(true);s.update(null)
  assert.equal(feed(false).blinks,1)
  for(let i=0;i<7;i++)feed(true)
  assert.equal(feed(false).blinks,1)
})
test('window excludes missing data and evicts old samples',()=>{
  const s=new WindowStats()
  assert.equal(s.update(null).fraction,null)
  assert.equal(s.update({closed:true}).coverage,.5)
  for(let i=0;i<300;i++)s.update(null)
  assert.equal(s.history.length,300)
  assert.equal(s.update(null).coverage,0)
})
test('labels score independently and abstentions stay missing',()=>{
  assert.deepEqual(evaluate(null,{}),{missing:1})
  assert.deepEqual(evaluate({closed:true,turned:false},{closed:false,turned:true}),
    {missing:0,closed:'fp',turned:'fn'})
})
test('small static assets and relative entry points',async()=>{
  const html=await readFile('index.html','utf8')
  for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(path.startsWith('./'))
  for(const f of ['index.html','core.js','model.js','scene.js','app.js','style.css','sw.js']){
    assert.ok((await stat(f)).size<2000000)
    assert.doesNotMatch(await readFile(f,'utf8'),/getUserMedia|sendBeacon|XMLHttpRequest/)
  }
})
