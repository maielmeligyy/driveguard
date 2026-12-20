import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

// Minimal DOM and canvas doubles exercise the UI state machine in Node.
// No browser rendering, external downloads or hardware access.
test('demo, frame stepping, scoring, undo and reset',async()=>{
  const html=await readFile('index.html','utf8')
  const context=new Proxy({
    getImageData:()=>({data:new Uint8Array(160*90*4)}),
    measureText:()=>({width:40})
  },{get:(obj,k)=>obj[k]??(()=>{})})
  const make=()=>({style:{},append(){},replaceChildren(){},getContext:()=>context,value:'0'})
  const elements={}
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements[id]=make()
  elements.threshold.value='20'
  elements.limit.value='15'
  globalThis.document={getElementById:id=>elements[id],createElement:make}
  await import('../app.js')
  const e=elements
  assert.match(e.time.textContent,/^0\.0 /)
  e.step.onclick()
  assert.match(e.time.textContent,/^0\.1 /)
  e.mark.onclick()
  assert.match(e.report.textContent,/^1 labeled/)
  e.mark.onclick()
  assert.match(e.report.textContent,/^1 labeled/)
  e.undo.onclick()
  assert.match(e.report.textContent,/^0 labeled/)
  e.seek.onchange({target:{value:'24'}})
  assert.match(e.time.textContent,/^2\.4 /)
  assert.equal(e.state.textContent,'CLOSED')
  e.calibrate.onclick()
  e.reset.onclick()
  assert.match(e.time.textContent,/^0\.0 /)
  assert.match(e.notice.textContent,/Neutral/)
})
