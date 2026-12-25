import http from 'node:http'
import {readFile} from 'node:fs/promises'
import handler from './api/review.js'
http.createServer(async (req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/review'){
  let s='';for await(const b of req){s+=b;if(s.length>150000){res.writeHead(413).end();return}}
  try{req.body=s?JSON.parse(s):null}catch{res.writeHead(400).end();return}
  return handler(req,res)
 }
 const file=path==='/'?'index.html':path.slice(1)
 if(!['index.html','style.css','workspace.js','core.js'].includes(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript'})[file.split('.').pop()]+'; charset=utf-8')
 res.end(await readFile(new URL(file,import.meta.url)))
}).listen(process.env.PORT||4176,'127.0.0.1')

