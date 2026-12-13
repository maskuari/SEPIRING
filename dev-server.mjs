import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createChatService} from './server/chat-service.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const runtime=globalThis.process,env=runtime?.env||{};
for(const name of ['.env.local','.env']){
 try{for(const line of (await readFile(path.join(root,name),'utf8')).split(/\r?\n/)){const match=line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);if(match&&env[match[1]]===undefined){let value=match[2];if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);env[match[1]]=value;}}}catch(error){if(error.code!=='ENOENT')throw error;}
}
const mime={'.webmanifest':'application/manifest+json; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.json':'application/json','.txt':'text/plain; charset=utf-8'};
export function createDevServer({chat=createChatService({env})}={}){
 return http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://'+(req.headers.host||'localhost'));
   if(url.pathname==='/api/chat'){
    const chunks=[];let bytes=0;
    for await(const chunk of req){bytes+=chunk.length;if(bytes>24000){res.writeHead(413,{'Content-Type':'application/json'}).end(JSON.stringify({error:{message:'Pesan terlalu panjang.'}}));return;}chunks.push(chunk);}
    const controller=new AbortController();
    res.on('close',()=>{if(!res.writableEnded)controller.abort();});
    const request=new Request(url,{method:req.method,headers:req.headers,signal:controller.signal,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
    const response=await chat(request,{clientId:req.socket.remoteAddress||'local'});
    if(!res.destroyed){res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}
    return;
   }
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
   let relative=decodeURIComponent(url.pathname).replace(/^\/+/,'')||'index.html';
   if(relative.endsWith('/'))relative+='index.html';
   if(relative.split(/[\\/]/).some(part=>part.startsWith('.')||['server','netlify','tests','node_modules'].includes(part))){res.writeHead(404).end('Berkas tidak ditemukan');return;}
   const file=path.resolve(root,relative),extension=path.extname(file);
   if(!file.startsWith(root+path.sep)||!mime[extension]){res.writeHead(404).end('Berkas tidak ditemukan');return;}
   if(relative==='chat-demo-data.js'||relative==='dist/chat-demo-data.js'){const catalog=JSON.parse(await readFile(path.join(root,'chat-demo.json'),'utf8'));res.writeHead(200,{'Content-Type':mime['.js'],'Cache-Control':'no-store'}).end('globalThis.SEPIRING_CHAT_DEMO_DATA='+JSON.stringify(catalog)+';');return;}
   const body=await readFile(file);
   res.writeHead(200,{'Content-Type':mime[extension],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   res.end(req.method==='HEAD'?undefined:body);
  }catch{if(!res.headersSent)res.writeHead(404).end('Berkas tidak ditemukan');}
 });
}
if(runtime?.argv[1]&&path.resolve(runtime.argv[1])===fileURLToPath(import.meta.url)){
 const server=createDevServer(),port=Number(env.PORT)||4173;
 server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Port '+port+' sedang dipakai. Hentikan server lama atau ubah PORT di .env.':'Server tidak bisa dimulai.');runtime.exitCode=1;});
 server.listen(port,'127.0.0.1',()=>console.log('SEPIRING: http://127.0.0.1:'+port));
}
