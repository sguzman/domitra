import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdtemp,readFile,rm} from 'node:fs/promises';
import {resolve,extname,join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as sleep} from 'node:timers/promises';
const root=resolve(process.argv[2]),chrome=process.env.CHROME||'google-chrome';
const mime={'.wasm':'application/wasm','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.mo':'text/plain','.json':'application/json'};
const server=createServer(async(req,res)=>{try{
 const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!path.startsWith(root+sep)||!(await stat(path)).isFile())throw Error('not a file');
 res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});createReadStream(path).pipe(res);
}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=await mkdtemp(join(tmpdir(),'domitra-chrome-'));
const url=process.env.DOMITRA_URL||'https://sguzman.github.io/domitra/';
const proc=spawn(chrome,['--headless','--disable-gpu','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+profile,url],{stdio:['ignore','ignore','inherit']});
let ws;let failed=false;proc.on('error',e=>{failed=true;console.error(e);});
try{
 let port;
 for(let i=0;i<100&&!port;i++){if(failed||proc.exitCode!==null)throw Error('Chrome exited');try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch{await sleep(200);}}
 if(!port)throw Error('No DevTools port');
 const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const tab=tabs.find(t=>t.type==='page'&&t.url===url)||tabs.find(t=>t.type==='page');
 if(!tab)throw Error('No browser page');
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});
 let id=0;const pending=new Map();ws.addEventListener('message',e=>{const msg=JSON.parse(e.data);const done=pending.get(msg.id);if(done){pending.delete(msg.id);done(msg);}});
 const send=(method,params)=>new Promise((res,rej)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);rej(Error('CDP timeout: '+method));},10000);pending.set(n,msg=>{clearTimeout(timer);msg.error?rej(Error(JSON.stringify(msg.error))):res(msg.result);});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result.value;
 for(let i=0;i<40;i++){if(await evaluate("document.readyState==='complete' && !!document.querySelector('#param-P')"))break;await sleep(500);}
 if(process.env.DOMITRA_MANUAL_ARCHIVE==='1'){
 await send('DOM.enable',{});
 const doc=await send('DOM.getDocument',{});
 const input=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#compilerArchive'});
 if(!input.nodeId)throw Error('Hosted compiler archive input not found');
 await send('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[join(root,'compiler-test.zip')]});
 }
 await evaluate(`(()=>{const el=document.querySelector('#param-P');el.value='200';el.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#compile').click();return true})()`);
 let result;
 for(let i=0;i<180;i++){const response=await send('Runtime.evaluate',{expression:`(()=>{const status=document.querySelector('#engineStatus')?.textContent||'';if(status.includes('unavailable'))return {ok:false,error:status};if(!status.startsWith('Modelica solver'))return null;const value=parseFloat(document.querySelector('#final').textContent);return {ok:Math.abs(value-64.3)<0.11,isolated:crossOriginIsolated,status,value,manualArchive:document.querySelector('#compilerArchive').files.length,tag:document.querySelector('#engineTag').textContent}})()`,returnByValue:true});result=response.result.value;if(result)break;await sleep(1000);}
 if(!result)throw Error('Browser compiler did not return within 180 seconds');
 console.log(JSON.stringify(result,null,2));if(!result.ok||result.isolated!==false||result.manualArchive!==(process.env.DOMITRA_MANUAL_ARCHIVE==='1'?1:0))throw Error('Browser feasibility check failed');
}finally{ws?.close();proc.kill();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}
