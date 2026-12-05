import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdtemp,readFile,rm} from 'node:fs/promises';
import {resolve,extname,join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as sleep} from 'node:timers/promises';
const root=resolve(process.argv[2]),chrome=process.env.CHROME||'google-chrome';
const mime={'.wasm':'application/wasm','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.mo':'text/plain','.json':'application/json','.css':'text/css'};
const server=createServer(async(req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!path.startsWith(root+sep)||!(await stat(path)).isFile())throw Error('not a file');
 res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});createReadStream(path).pipe(res);
}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=await mkdtemp(join(tmpdir(),'domitra-chrome-'));
const url=process.env.DOMITRA_LOCAL==='1'?'http://127.0.0.1:'+server.address().port+'/':process.env.DOMITRA_URL||'https://sguzman.github.io/domitra/';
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
 // Observe the page's Worker constructor and posted jobs without modifying the solver.
 await send('Page.enable',{});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.domitraWorkerAudit={created:0,terminated:0,jobs:[],stages:[]};const OriginalWorker=window.Worker;window.Worker=class extends OriginalWorker{constructor(...args){super(...args);window.domitraWorkerAudit.created++;this.addEventListener('message',e=>{if(e.data.progress)window.domitraWorkerAudit.stages.push(e.data.progress.stage);});}postMessage(m,...args){window.domitraWorkerAudit.jobs.push({model:m.model,p:m.p});return super.postMessage(m,...args);}terminate(){window.domitraWorkerAudit.terminated++;return super.terminate();}};`});
 await send('Page.reload',{ignoreCache:true});
 const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result.value;
 for(let i=0;i<40;i++){if(await evaluate("document.readyState==='complete' && !!document.querySelector('#param-P')"))break;await sleep(500);}
 await evaluate(`(()=>{window.compilerStages=[];new MutationObserver(()=>window.compilerStages.push(document.querySelector('#engineStatus').textContent)).observe(document.querySelector('#engineStatus'),{childList:true,subtree:true,characterData:true});return true})()`);
 await evaluate(`(()=>{const el=document.querySelector('#param-P');el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}));const observer=new MutationObserver(()=>{const s=document.querySelector('#engineStatus').textContent;if(!s.includes('Loading compiler'))return;observer.disconnect();el.value='200';el.dispatchEvent(new Event('input',{bubbles:true}));window.changedDuringLoad=true;});observer.observe(document.querySelector('#engineStatus'),{childList:true,subtree:true,characterData:true});document.querySelector('#compile').click();return true})()`);
 let result;
 for(let i=0;i<180;i++){const response=await send('Runtime.evaluate',{expression:`(()=>{const status=document.querySelector('#engineStatus')?.textContent||'';if(status.includes('unavailable'))return {ok:false,error:status};if(!status.startsWith('Modelica solver'))return null;const value=parseFloat(document.querySelector('#final').textContent);return {ok:Math.abs(value-64.3)<0.11,isolated:crossOriginIsolated,status,value,fileInputs:document.querySelectorAll('input[type=file]').length,stages:window.compilerStages,tag:document.querySelector('#engineTag').textContent,changedDuringLoad:window.changedDuringLoad,audit:window.domitraWorkerAudit}})()`,returnByValue:true});result=response.result.value;if(result)break;await sleep(1000);}
 if(!result)throw Error('Browser compiler did not return within 180 seconds');
 console.log(JSON.stringify(result,null,2));if(!result.ok||result.isolated!==false||result.fileInputs!==0||!result.stages.some(s=>s.includes('Loading compiler'))||!result.stages.some(s=>s.includes('Initializing Modelica'))||!result.changedDuringLoad||result.audit.created!==1||result.audit.terminated!==0||result.audit.stages.filter(s=>s==='initialize').length!==1||result.audit.jobs.at(-1).p.P!==200)throw Error('Browser feasibility check failed');

 if(process.env.DOMITRA_DESKTOP==='1'){
  let ready=false;
  for(let i=0;i<40;i++){ready=await evaluate("!!document.querySelector('#desktop-param-cpuLimit') && document.querySelectorAll('#desktopView polygon').length>0");if(ready)break;await sleep(500);}
  if(!ready)throw Error('Desktop controls or geometry not initialized');
  await evaluate(`(()=>{const el=document.querySelector('#desktop-param-cpuLimit');el.value='45';el.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#desktopRun').click();el.value='120';el.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  let desktop;
  for(let i=0;i<240;i++){
   desktop=await evaluate(`(()=>{const status=document.querySelector('#desktopStatus').textContent;if(status.startsWith('Simulation failed'))return {ok:false,status};if(!status.startsWith('Modelica solver complete'))return null;const t=document.querySelector('#desktopTime');t.value=30;t.dispatchEvent(new Event('input',{bubbles:true}));const metrics=Object.fromEntries([...document.querySelectorAll('#desktopMetrics .panel')].map(e=>[e.querySelector('span').textContent,e.querySelector('strong').textContent]));return {ok:true,status,metrics,time:document.querySelector('#desktopTimeLabel').textContent,plot:document.querySelectorAll('#desktopPlot path').length,geometry:document.querySelector('#geometryStatus').textContent,colored:[...document.querySelectorAll('#desktopView polygon')].some(e=>e.getAttribute('fill').startsWith('hsl(')),airflow:document.querySelectorAll('#desktopView [data-airflow]').length,flowStatus:document.querySelector('#desktopFlowStatus').textContent,audit:window.domitraWorkerAudit}})()`);
   if(desktop)break;await sleep(1000);
  }
  console.log(JSON.stringify({desktop},null,2));
  if(!desktop?.ok||Math.abs(parseFloat(desktop.metrics['CPU throughput'])-345.6)>.2||Math.abs(parseFloat(desktop.metrics['GPU throughput'])-2328.4)>1||desktop.time!=='300 s / 900 s'||desktop.audit.created!==1||desktop.audit.terminated!==0||desktop.audit.stages.filter(s=>s==='initialize').length!==1||desktop.audit.jobs.at(-1).p.cpuLimit!==120||!desktop.colored||desktop.airflow!==3||!desktop.flowStatus.includes('g/s')||desktop.plot<5||!desktop.geometry.includes('°C'))throw Error('Desktop browser solver/visualization check failed');
 }
}finally{ws?.close();proc.kill();await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}
