// Optional integration smoke test. Run from repo root.
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const prefix='/apps/driveguard/'
const checks=`<script type="module">
const get=id=>document.getElementById(id)
const ok=condition=>{if(!condition)throw Error("Check failed")}
ok(get("state").textContent==="OPEN")
get('step').click()
ok(get('time').textContent.startsWith("0.1"))
get('mark').click()
ok(get('report').textContent.startsWith("1 labeled"))
get('undo').click()
ok(get('report').textContent.startsWith("0 labeled"))
get('seek').value=24
get('seek').dispatchEvent(new Event('change'))
ok(get('state').textContent==="CLOSED")
get("reset").click()
ok(get("time").textContent.startsWith("0.0"))
document.body.dataset.passed="true"
</script>`
const server=createServer(async(req,res)=>{
  const path=req.url.slice(prefix.length)||'index.html'
  if(!req.url.startsWith(prefix)||!['index.html','app.js','model.js','core.js','scene.js','style.css','sw.js'].includes(path)){
    return res.writeHead(404).end()
  }
  const html=path==='index.html'
  const data=await readFile(path,'utf8')
  res.writeHead(200,{'Content-Type':html?'text/html':path.endsWith('js')?'text/javascript':'text/css'})
  res.end(html?data.replace('</html>',checks+'</html>'):data)
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const dir=await mkdtemp(resolve('.smoke-'))
try{
  const proc=spawn(process.env.CHROME||'chrome',[
    '--headless','--disable-background-networking','--no-first-run','--disable-sync',
    '--disable-features=MediaRouter','--deny-permission-prompts','--disable-media-stream',
    '--user-data-dir='+dir,'--dump-dom','http://127.0.0.1:'+server.address().port+prefix
  ],{windowsHide:true,timeout:18000})
  let dom='',err=''
  proc.stdout.on('data',b=>dom+=b)
  proc.stderr.on('data',b=>err+=b)
  const [status]=await once(proc,'close')
  assert.equal(status,0,err.slice(-600))
  assert.ok(dom.includes('data-passed="true"'),dom.match(/id="state".{0,90}/)?.[0]||err.slice(-500))
  console.log('PASS driveguard nested page, step, score, undo, seek and reset')
}finally{
  server.close()
  await rm(dir,{recursive:true,force:true,maxRetries:4})
}
