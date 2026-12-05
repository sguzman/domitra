import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [head,...rows]=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/);
const keys=head.split(',').map(s=>s.replaceAll('"','').trim());
const required=['time','active','pcieOneWayGBs','storageLinkMBs','storageMediaMBs','storageConcurrencyMBs','hostToDeviceGBs','deviceToHostGBs','storageCeilingMBs','storageAchievedMBs','storageIOPS','storageBottleneck','hostToDeviceGB','deviceToHostGB','storageMB'];
assert(required.every(k=>keys.includes(k)),JSON.stringify({missing:required.filter(k=>!keys.includes(k)),keys}));
const data=rows.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],Number(v)])));
const near=(a,b,tol=1e-5)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,JSON.stringify({actual:a,expected:b,tol}));
const scenario=process.argv[3];
const cases={DesktopIO:[16,4,8,131072,20,10,4000],DesktopIONarrow:[4,1,8,131072,20,10,4000],DesktopIOQueue:[16,4,1,4096,20,10,4000],DesktopIOIdle:[16,4,8,131072,0,0,0]};
assert(Object.hasOwn(cases,scenario));
const [lanes,slanes,qd,bytes,hd,dh,sd]=cases[scenario];
const pcie=16*lanes*128/130*0.85/8,link=1000*8*slanes*128/130*0.9/8;
const media=1/(0.75/3500+0.25/2500),concurrency=qd*bytes/0.0001/1e6;
const ceiling=Math.min(link,media,concurrency),achieved=Math.min(sd,ceiling);
const h=Math.min(hd,pcie),d=Math.min(dh,pcie);
const bottleneck=sd===0?0:sd<=ceiling?1:link<=Math.min(media,concurrency)?2:media<=concurrency?3:4;
for(const r of data){
 const t=r.time,a=r.active;
 assert(a===0||a===1);
 if(t<59.999||t>660.001)near(a,0);
 if(t>60.001&&t<659.999)near(a,1);
 near(r.pcieOneWayGBs,pcie);near(r.storageLinkMBs,link);near(r.storageMediaMBs,media);near(r.storageConcurrencyMBs,concurrency);
 near(r.hostToDeviceGBs,h*a);near(r.deviceToHostGBs,d*a);near(r.storageCeilingMBs,ceiling);near(r.storageAchievedMBs,achieved*a);near(r.storageIOPS,achieved*a*1e6/bytes,0.001);near(r.storageBottleneck,a*bottleneck);
 const dt=Math.max(0,Math.min(600,t-60));
 near(r.hostToDeviceGB,h*dt,0.1);near(r.deviceToHostGB,d*dt,0.1);near(r.storageMB,achieved*dt,2);
}
near(data.at(-1).time,900);assert(data.length>=91);
console.log(JSON.stringify({scenario,samples:data.length,pcieGBs:pcie,storageMBs:achieved,storageBottleneck:bottleneck}));
