import http from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
const types={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json',txt:'text/plain'}
const port=Number(process.env.PORT)||6374
http.createServer(async(req,res)=>{
  let name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  try {
    if(!/^[a-zA-Z0-9_.-]+$/.test(name)) throw Error()
    const bytes=await readFile(path.join('dist',name))
    res.writeHead(200,{'Content-Type':types[path.extname(name).slice(1)]||'application/octet-stream','Cache-Control':'no-cache'})
    res.end(bytes)
  } catch { res.writeHead(404);res.end('404') }
}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port+'/'))
