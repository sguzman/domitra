import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [head,...rows]=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
const keys=head.split(',').map(s=>s.replaceAll('"','').trim());
const data=rows.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],Number(v)])));
const near=(a,b,tol=1e-5)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,JSON.stringify({actual:a,expected:b,tol}));
const scenario=process.argv[3];
const cases={DesktopCache:[.5,.5,.5,500,200,43.2],DesktopCacheCold:[0,0,0,500,200,43.2],DesktopCacheResident:[1,.5,.5,0,0,0],DesktopCacheL2:[.5,.5,.5,10,200,43.2]};
assert(Object.hasOwn(cases,scenario));
const [h1,h2,h3,b2,b3,bd]=cases[scenario],f2=1-h1,f3=f2*(1-h2),fd=f3*(1-h3);
const bounds=[2000,864,8000,f2?b2*8/f2:Infinity,f3?b3*8/f3:Infinity,fd?bd*8/fd:Infinity];
const achieved=Math.min(...bounds),bottleneck=bounds.indexOf(achieved)+1;
for(const r of data){
 const t=r.time,a=r.active;
 assert(a===0||a===1);
 if(t<59.999||t>660.001)near(a,0);
 if(t>60.001&&t<659.999)near(a,1);
 near(r.l2Fraction,f2);near(r.l3Fraction,f3);near(r.dramFraction,fd);
 near(r.achievedGops,a*achieved);near(r.bottleneck,a*bottleneck);
 near(r.l1TrafficGBs,a*achieved/8);near(r.l2TrafficGBs,a*achieved/8*f2);near(r.l3TrafficGBs,a*achieved/8*f3);near(r.dramTrafficGBs,a*achieved/8*fd);
 near(r.completedGop,achieved*Math.max(0,Math.min(600,t-60)),0.5);
}
near(data.at(-1).time,900);assert(data.length>=91);
console.log(JSON.stringify({scenario,samples:data.length,achievedGops:achieved,dramTrafficGBs:achieved/8*fd,bottleneck}));
