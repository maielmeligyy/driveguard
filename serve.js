import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const files=['index.html','style.css','app.js','core.js','scene.js','model.js','sw.js']
const port=Number(process.env.PORT||8042)
createServer(async(req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1)
  if(!files.includes(file)) return res.writeHead(404).end()
  const type=file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache'})
  res.end(await readFile(new URL(file,import.meta.url)))
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
