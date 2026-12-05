// Lightweight orthographic 3D projection; no external dependencies.
export function project(point,size,yaw,pitch,zoom=1){
 const [x,y,z]=point.map((v,i)=>v-size[i]/2);
 const a=x*Math.cos(yaw)-z*Math.sin(yaw),b=x*Math.sin(yaw)+z*Math.cos(yaw);
 return [300+a*850*zoom,250-(y*Math.cos(pitch)-b*Math.sin(pitch))*850*zoom,y*Math.sin(pitch)+b*Math.cos(pitch)];
}
export function corners(origin,size){
 return Array.from({length:8},(_,i)=>origin.map((v,k)=>v+((i>>k)&1)*size[k]));
}
const faces=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]];
const palette={board:'#39765b',cpu:'#d2a358',cooler:'#8c9ca9',ram:'#b99c56',gpu:'#596b86',ssd1:'#4e8d94',ssd2:'#4e8d94',psu:'#777c86',intake:'#528fa3',exhaust:'#528fa3'};
export function scene(g,yaw,pitch,zoom=1){
 const shapes=[];
 for(const c of g.components){
  const p=corners(c.origin,c.size).map(v=>project(v,g.case.size,yaw,pitch,zoom));
  for(let i=0;i<faces.length;i++){
   const vertices=faces[i].map(j=>p[j]);
   const area=vertices.reduce((s,v,j)=>{const w=vertices[(j+1)%4];return s+v[0]*w[1]-w[0]*v[1]},0);
   if(area<=0)continue;
   shapes.push({id:c.id,points:vertices.map(v=>v.slice(0,2).map(x=>x.toFixed(2)).join(',')).join(' '),depth:vertices.reduce((s,v)=>s+v[2],0)/4,color:palette[c.id]||'#888',opacity:[.7,.95,.65,.85,.75,.9][i]});
  }
 }
 return shapes.sort((a,b)=>a.depth-b.depth);
}
export function caseEdges(g,yaw,pitch,zoom){
 const p=corners([0,0,0],g.case.size).map(v=>project(v,g.case.size,yaw,pitch,zoom));
 return p.flatMap((v,i)=>[1,2,4].filter(bit=>!(i&bit)).map(bit=>[v,p[i|bit]]));
}
// Conceptual directed air paths, not CFD streamlines. Speed is the solved
// total mass flow; arrow locations follow the assumed geometry topology.
export function airflowPaths(g,yaw,pitch,zoom=1){
 const center=id=>{const c=g.components.find(c=>c.id===id);return c.origin.map((v,i)=>v+c.size[i]/2);};
 const intake=center('intake'),exhaust=center('exhaust'),lower=[g.case.size[0]*.5,g.case.size[1]*.31,g.case.size[2]*.65],upper=[g.case.size[0]*.5,g.case.size[1]*.73,g.case.size[2]*.65];
 return [[ [g.case.size[0]+.035,intake[1],intake[2]],intake,lower],[lower,upper],[upper,exhaust,[-.035,exhaust[1],exhaust[2]]]].map(path=>path.map(p=>project(p,g.case.size,yaw,pitch,zoom)));
}
async function mount(){
 const svg=document.querySelector('#desktopView');if(!svg)return;
 const status=document.querySelector('#geometryStatus'),select=document.querySelector('#desktopComponent');
 try{
 const r=await fetch(new URL('./data/desktop-geometry.json',import.meta.url));if(!r.ok)throw Error('Geometry unavailable');const g=await r.json();
 let yaw=.5,pitch=.22,zoom=1,selected='gpu',drag=null,sample=null;
 const ns='http://www.w3.org/2000/svg';
 const el=(name,attrs)=>{const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
 for(const c of g.components){const o=document.createElement('option');o.value=c.id;o.textContent=c.label;select.append(o);}
 select.value=selected;
 function render(){
  svg.replaceChildren();
  for(const shape of scene(g,yaw,pitch,zoom)){
   const c=g.components.find(c=>c.id===shape.id),t=sample?.temperatures[c.thermalNode];
   const color=Number.isFinite(t)?'hsl('+Math.max(0,Math.min(210,210-(t-25)*3))+' 75% 50%)':shape.color;
   const p=el('polygon',{points:shape.points,fill:color,'fill-opacity':shape.opacity,stroke:shape.id===selected?'#ffe4a6':'#17232b','stroke-width':shape.id===selected?2:0.8,'data-component':shape.id});
   svg.append(p);
  }
  for(const [a,b] of caseEdges(g,yaw,pitch,zoom))svg.append(el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#82939d','stroke-opacity':.38,'stroke-width':1,'pointer-events':'none'}));
  if(sample&&document.querySelector('#desktopAirflow').checked){
   const flow=sample.flow;
   if(Number.isFinite(flow)&&flow>1e-9){
    const defs=el('defs',{}),marker=el('marker',{id:'desktopFlowArrow',markerWidth:7,markerHeight:7,refX:6,refY:3,orient:'auto'});
    marker.append(el('path',{d:'M0 0 L6 3 L0 6 Z',fill:'#8ee7ed'}));defs.append(marker);svg.append(defs);
    for(const path of airflowPaths(g,yaw,pitch,zoom))svg.append(el('polyline',{points:path.map(p=>p.slice(0,2).join(',')).join(' '),fill:'none',stroke:'#8ee7ed','stroke-width':Math.min(5,1.5+flow*80),'stroke-dasharray':'7 4','marker-end':'url(#desktopFlowArrow)','pointer-events':'none','data-airflow':'true'}));
   }
  }
  document.querySelector('#desktopFlowStatus').textContent=sample?'Solved mass flow: '+(sample.flow*1000).toFixed(2)+' g/s · '+Math.round(sample.fanRPM)+' RPM · conceptual paths':'Airflow appears after simulation';
  const c=g.components.find(c=>c.id===selected);
  status.textContent=c.label+' · '+c.size.map(v=>Math.round(v*1000)).join(' × ')+' mm · '+c.zone+' zone · assumed dimensions'+(Number.isFinite(sample?.temperatures[c.thermalNode])?' · '+sample.temperatures[c.thermalNode].toFixed(1)+' °C':'');
 }
 document.querySelector('#desktopAirflow').addEventListener('change',render);
 window.addEventListener('desktop-sample',e=>{sample=e.detail;render();});
 select.addEventListener('change',()=>{selected=select.value;render();});
 svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,id:e.target.getAttribute('data-component')};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.008;pitch=Math.max(-1.3,Math.min(1.3,pitch+(e.clientY-drag.y)*.008));drag.x=e.clientX;drag.y=e.clientY;render();});
 svg.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5&&drag.id){selected=drag.id;select.value=selected;render();}drag=null;});
 svg.addEventListener('pointercancel',()=>{drag=null;});
 document.querySelector('#desktopYaw').addEventListener('input',e=>{yaw=Number(e.target.value)*Math.PI/180;render();});
 document.querySelector('#desktopPitch').addEventListener('input',e=>{pitch=Number(e.target.value)*Math.PI/180;render();});
 document.querySelector('#desktopZoom').addEventListener('input',e=>{zoom=Number(e.target.value);render();});
 document.querySelector('#desktopReset').addEventListener('click',()=>{yaw=.5;pitch=.22;zoom=1;document.querySelector('#desktopYaw').value=29;document.querySelector('#desktopPitch').value=13;document.querySelector('#desktopZoom').value=1;render();});
 render();
 }catch(e){status.textContent=String(e);}
}
if(typeof document!=='undefined')mount();
