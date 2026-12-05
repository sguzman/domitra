import {defaults,temperature,trace} from './thermal.mjs';
import {runCompiler} from './compiler-client.mjs';
const p={...defaults};
let compiled=null, pending=null, revision=0;
function invalidate(force=false){revision++;compiled=null;$('engineTag').textContent='SYNTHETIC · ANALYTIC';if(pending&&!force)return;pending?.abort();pending=null;compiled=null;$('engineStatus').textContent='Analytical engine · parameters changed';$('engineTag').textContent='SYNTHETIC · ANALYTIC';$('compile').disabled=false;$('compilerActivity').hidden=true;}

const $=id=>document.getElementById(id);
const specs=[['C','Thermal capacitance',1000,20000,500,'J/K'],['G','Thermal conductance',1,20,0.5,'W/K'],['P','Heat input',0,300,10,'W'],['Ta','Ambient temperature',0,45,1,'°C'],['T0','Initial temperature',0,100,1,'°C']];
for(const [k,name,min,max,step,unit] of specs){
 const label=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input');
 input.id='param-'+k;input.type='range';input.min=min;input.max=max;input.step=step;input.value=p[k];label.htmlFor=input.id;label.append(name,out);out.id='out-'+k;out.textContent=p[k]+' '+unit;
 input.addEventListener('input',()=>{p[k]=Number(input.value);invalidate();out.textContent=p[k]+' '+unit;render();});
 $('controls').append(label,input);
}
const fmt=x=>x.toFixed(1);
function render(){
 const t=Number($('cursor').value)*60,T=compiled?compiled[t/60][1]:temperature(t,p),eq=p.Ta+p.P/p.G;
 $('cursorValue').textContent=t/60+' min';$('powerLabel').textContent=p.P+' W';$('tempLabel').textContent=fmt(T)+' °C';$('capLabel').textContent=p.C+' J/K';$('conductanceLabel').textContent=p.G+' W/K';$('ambientLabel').textContent=p.Ta+' °C';
 $('mass').setAttribute('fill',T>p.Ta?'#9e593a':'#357681');
 $('exchange').removeAttribute('marker-start');$('exchange').removeAttribute('marker-end');
 if(T>p.Ta)$('exchange').setAttribute('marker-end','url(#arrow)');else if(T<p.Ta)$('exchange').setAttribute('marker-start','url(#arrow)');
 $('equilibrium').textContent=fmt(eq)+' °C';$('tau').textContent=fmt(p.C/p.G/60)+' min';$('final').textContent=fmt(compiled?compiled.at(-1)[1]:temperature(3600,p))+' °C';
 const samples=compiled||trace(p),values=samples.map(s=>s[1]).concat(p.Ta),lo=Math.floor((Math.min(...values)-2)/5)*5,hi=Math.ceil((Math.max(...values)+2)/5)*5;
 const x=s=>58+s/3600*522,y=v=>210-(v-lo)/(hi-lo)*186;
 const lines=[];for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;lines.push('<path d="M58 '+y(v)+' H580" stroke="#344147"/><text x="49" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(v)+'</text>');}
 for(let i=0;i<=6;i++){lines.push('<text x="'+x(i*600)+'" y="230" text-anchor="middle">'+i*10+'</text>');}
 const d=samples.map(([s,v],i)=>(i?'L':'M')+x(s)+' '+y(v)).join(' ');
 $('plot').innerHTML=lines.join('')+'<text x="8" y="15">°C</text><text x="580" y="245" text-anchor="end">minutes</text><path d="M58 '+y(p.Ta)+' H580" stroke="#a4b0b4" stroke-dasharray="6 5" fill="none"/><path d="'+d+'" stroke="#77cbbb" stroke-width="3" fill="none"/><path d="M'+x(t)+' 24 V210" stroke="#e6a65c" stroke-dasharray="3 4"/><circle cx="'+x(t)+'" cy="'+y(T)+'" r="5" fill="#e6a65c"/>';
}
let playing=false, frame=0, previous=null, elapsed=0;
function stop(){playing=false;cancelAnimationFrame(frame);previous=null;$('play').textContent='Play simulation';$('play').setAttribute('aria-pressed','false');}
function tick(now){
 if(!playing)return;
 if(previous!==null)elapsed+=Math.min(250,now-previous)/1000*Number($('speed').value);
 previous=now;
 $('cursor').value=Math.min(60,Math.floor(elapsed));render();
 if(elapsed>=60){stop();return;}
 frame=requestAnimationFrame(tick);
}
$('play').addEventListener('click',()=>{
 if(playing){stop();return;}
 elapsed=Number($('cursor').value);if(elapsed>=60){elapsed=0;$('cursor').value=0;render();}
 playing=true;previous=null;$('play').textContent='Pause simulation';$('play').setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);
});
$('cursor').addEventListener('input',()=>{elapsed=Number($('cursor').value);render();});
$('reset').addEventListener('click',()=>{stop();invalidate();elapsed=0;Object.assign(p,defaults);for(const [k,,,,,unit] of specs){$('param-'+k).value=p[k];$('out-'+k).textContent=p[k]+' '+unit;}$('cursor').value=0;render();});
$('cancelCompiler').addEventListener('click',()=>{invalidate(true);$('engineStatus').textContent='Cancelled · analytical engine active';render();});
function showCompilerProgress({stage,loaded,total}){
 const bar=$('compilerProgress');bar.removeAttribute('value');
 const messages={initialize:'Initializing Modelica compiler…',model:'Loading model…',simulate:'Compiling and solving model…',results:'Reading simulation results…'};
 if(stage==='download'){
  const mb=(loaded/1048576).toFixed(1);
  if(total>0&&loaded<=total){bar.max=total;bar.value=loaded;$('engineStatus').textContent='Loading compiler · '+mb+' / '+(total/1048576).toFixed(1)+' MiB ('+Math.floor(100*loaded/total)+'%)';}
  else $('engineStatus').textContent='Loading compiler · '+mb+' MiB received';
 }else $('engineStatus').textContent=messages[stage]||'Running Modelica…';
}
$('compile').addEventListener('click',async()=>{
 stop();invalidate();const controller=new AbortController();pending=controller;
 $('compile').disabled=true;$('compilerActivity').hidden=false;showCompilerProgress({stage:'download',loaded:0,total:0});
 try{let result,started;do{started=revision;result=await runCompiler(p,{signal:controller.signal,onProgress:progress=>{if(pending===controller)showCompilerProgress(progress);}});if(pending!==controller)return;if(started!==revision)$('engineStatus').textContent='Applying updated parameters · compiler already loaded';}while(started!==revision);
 compiled=result.samples;$('engineTag').textContent='SYNTHETIC · MODELICA WASM';$('engineStatus').textContent='Modelica solver · simulation complete · '+result.version;render();
 }catch(e){if(pending===controller)$('engineStatus').textContent='Compiler unavailable: '+e.message+' · analytical engine active';}
 finally{if(pending===controller){pending=null;$('compile').disabled=false;$('compilerActivity').hidden=true;}}
});
render();
