import {runCompiler} from './compiler-client.mjs';
import {desktopSpecs,desktopDefaults,desktopColumns} from './desktop-model.mjs';
const $=id=>document.getElementById(id);
export function decodeDesktop(result){
 if(result.model!=='DesktopCoupled'||result.columns?.join('|')!==desktopColumns.join('|')||result.samples?.length!==91)throw Error('Unexpected desktop solver result');
 return result.samples.map((s,i)=>{
  if(s.length!==desktopColumns.length+1||s[0]!==i*10||!s.every(Number.isFinite))throw Error('Invalid desktop sample');
  return Object.fromEntries([['time',s[0]],...desktopColumns.map((k,j)=>[k,s[j+1]])]);
 });
}
export function componentTemperatures(r){
 return Object.fromEntries(['cpu','gpu','ram','board','ssd1','ssd2','psu'].map((k,i)=>[k,r['temperature['+(i+1)+']']-273.15]));
}
function mount(){
 if(!$('desktopRun'))return;
 const p={...desktopDefaults},inputs=new Map();let rows=null,comparison=null,pending=null,timer=null,revision=0;
 const groups=[['Power and clocks',0,5],['Workload and memory',5,12],['Interconnect and storage',12,17],['Cooling and environment',17,20]];
 const status=t=>$('desktopStatus').textContent=t;
 const stop=()=>{clearInterval(timer);timer=null;$('desktopPlay').textContent='Play';};
 function clear(force=false){revision++;if(pending&&!force)return;stop();pending?.abort();pending=null;rows=null;$('desktopRun').disabled=false;$('desktopCancel').disabled=true;$('desktopProgress').hidden=true;$('desktopPlay').disabled=true;$('desktopTime').disabled=true;$('desktopCompare').disabled=true;$('desktopMetrics').replaceChildren();$('desktopPlot').replaceChildren();window.dispatchEvent(new CustomEvent('desktop-sample',{detail:null}));status('Parameters changed · run Modelica to update results');}
 for(const [title,start,end] of groups){
  const box=document.createElement('details');box.open=start===0;const summary=document.createElement('summary');summary.textContent=title;box.append(summary);
  for(const [k,name,min,max,step,unit] of desktopSpecs.slice(start,end)){
   const label=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input');
   input.id='desktop-param-'+k;input.type='range';input.min=min;input.max=max;input.step=step;input.value=p[k];label.htmlFor=input.id;label.append(name,out);out.textContent=p[k]+' '+unit;
   input.addEventListener('input',()=>{p[k]=Number(input.value);out.textContent=p[k]+' '+unit;clear();});
   inputs.set(k,{input,out,unit});box.append(label,input);
  }
  $('desktopControls').append(box);
 }
 $('desktopCache').addEventListener('change',e=>{p.useCache=e.target.checked;clear();});
 $('desktopDefaults').addEventListener('click',()=>{Object.assign(p,desktopDefaults);for(const [k,{input,out,unit}] of inputs){input.value=p[k];out.textContent=p[k]+' '+unit;}$('desktopCache').checked=p.useCache;clear();});
 $('desktopCancel').addEventListener('click',()=>{clear(true);status('Cancelled');});
 const charts={temperature:[['temperature[1]','CPU','#e6a65c'],['temperature[2]','GPU','#77cbbb'],['upper','Upper air','#c1a4e6']],power:[['acW','Wall','#e6a65c'],['cpuPackageW','CPU','#77cbbb'],['gpuBoardW','GPU','#c1a4e6']],compute:[['cpuGops','CPU','#e6a65c'],['gpuGops','GPU','#77cbbb']],io:[['cpuDramGBs','DRAM','#e6a65c'],['gpuHostGBs','PCIe','#77cbbb'],['storageMBs','SSD (GB/s)','#c1a4e6']]};
 function draw(){
  if(!rows)return;const i=Number($('desktopTime').value),r=rows[i],temps=componentTemperatures(r);
  $('desktopTimeLabel').textContent=r.time+' s / 900 s';
  const metrics=[['CPU temperature',temps.cpu.toFixed(1)+' °C'],['GPU temperature',temps.gpu.toFixed(1)+' °C'],['Wall power',r.acW.toFixed(1)+' W'],['CPU throughput',r.cpuGops.toFixed(1)+' Gop/s'],['GPU throughput',r.gpuGops.toFixed(1)+' Gop/s'],['Fan speed',Math.round(r.fanRPM)+' RPM'],['Energy', (r.inputEnergy/3600).toFixed(2)+' Wh'],['Storage',r.storageMBs.toFixed(1)+' MB/s']];
  $('desktopMetrics').replaceChildren(...metrics.map(([k,v])=>{const d=document.createElement('div');d.className='panel';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=k;b.textContent=v;d.append(a,b);return d;}));
  window.dispatchEvent(new CustomEvent('desktop-sample',{detail:{temperatures:temps,flow:r.massFlow,fanRPM:r.fanRPM}}));
  const mode=$('desktopChart').value,series=charts[mode],val=(row,k)=>row[k]-(mode==='temperature'?273.15:0),value=(row,k)=>k==='storageMBs'?row[k]/1000:val(row,k);
  const all=[rows,...(comparison?[comparison]:[])],values=all.flatMap(rs=>rs.flatMap(row=>series.map(([k])=>value(row,k))));
  const lo=Math.min(...values,mode==='temperature'?Infinity:0),hi=Math.max(lo+1,...values),x=t=>60+t/900*520,y=v=>210-(v-lo)/(hi-lo)*185;
  const paths=all.flatMap((rs,j)=>series.map(([k,label,color])=>'<path d="'+rs.map((row,n)=>(n?'L':'M')+x(row.time)+' '+y(value(row,k))).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2" '+(j?'stroke-dasharray="5 5"':'')+'/>'));
  const labels=series.map(([,name,color],j)=>'<text x="'+(65+j*165)+'" y="15" fill="'+color+'">'+name+'</text>');
  const ticks=Array.from({length:5},(_,j)=>{const v=lo+(hi-lo)*j/4;return '<path d="M60 '+y(v)+' H580" stroke="#344147"/><text x="52" y="'+(y(v)+4)+'" text-anchor="end">'+v.toFixed(1)+'</text>';});
  $('desktopPlot').innerHTML=[...ticks,...paths,...labels,'<path d="M'+x(r.time)+' 25 V210" stroke="#e6a65c" stroke-dasharray="3 4"/>','<text x="60" y="235">0 s</text><text x="580" y="235" text-anchor="end">900 s</text>'].join('');
 }
 $('desktopTime').addEventListener('input',draw);$('desktopChart').addEventListener('change',draw);
 $('desktopPlay').addEventListener('click',()=>{if(timer){stop();return;}if(!rows)return;if(Number($('desktopTime').value)>=90)$('desktopTime').value=0;$('desktopPlay').textContent='Pause';timer=setInterval(()=>{const i=Number($('desktopTime').value);if(i>=90){stop();return;}$('desktopTime').value=i+1;draw();},120);});
 $('desktopCompare').addEventListener('click',()=>{if(!rows)return;comparison=rows;status('Current run pinned for comparison · dashed traces');draw();});
 $('desktopClearComparison').addEventListener('click',()=>{comparison=null;draw();});
 $('desktopRun').addEventListener('click',async()=>{
  clear();const controller=new AbortController();pending=controller;$('desktopRun').disabled=true;$('desktopCancel').disabled=false;$('desktopProgress').hidden=false;status('Loading Modelica compiler…');
  try{
   let result,started;do{started=revision;result=await runCompiler(p,{model:'DesktopCoupled',signal:controller.signal,onProgress:({stage,loaded,total})=>{if(pending!==controller)return;const bar=$('desktopProgress');bar.removeAttribute('value');if(stage==='download'&&total>0&&loaded<=total){bar.max=total;bar.value=loaded;}status(stage==='download'?'Loading compiler · '+(loaded/1048576).toFixed(1)+' MiB received':({initialize:'Initializing compiler',model:'Loading desktop model',simulate:'Solving coupled Modelica equations',results:'Reading solver results'}[stage]||stage));}});
   if(pending!==controller)return;
   if(started!==revision)status('Applying updated parameters · compiler already loaded');
   }while(started!==revision);
   rows=decodeDesktop(result);$('desktopTime').value=0;for(const k of ['desktopTime','desktopPlay','desktopCompare'])$(k).disabled=false;status('Modelica solver complete · '+result.version);draw();
  }catch(e){if(pending===controller)status('Simulation failed: '+e.message);}
  finally{if(pending===controller){pending=null;$('desktopRun').disabled=false;$('desktopCancel').disabled=true;$('desktopProgress').hidden=true;}}
 });
}
if(typeof document!=='undefined')mount();
