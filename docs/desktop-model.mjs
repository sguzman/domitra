// Explicit model and parameter whitelist for the browser solver.
export const desktopSpecs=[
 ['cpuLimit','CPU power limit',25,170,5,'W',120],
 ['gpuLimit','GPU power limit',15,350,5,'W',55],
 ['cpuClockGHz','CPU clock ceiling',1,5.7,.1,'GHz',4.5],
 ['gpuClockGHz','GPU clock ceiling',.3,2,.1,'GHz',1.5],
 ['dramMTs','Memory rate',1600,6000,200,'MT/s',3600],
 ['cpuDemandGops','CPU workload',0,2000,50,'Gop/s',2000],
 ['gpuDemandGops','GPU workload',0,30000,500,'Gop/s',30000],
 ['cpuIntensity','CPU arithmetic intensity',1,100,1,'op/byte',8],
 ['gpuIntensity','GPU arithmetic intensity',1,100,1,'op/byte',20],
 ['l1Hit','L1 hit fraction',0,1,.05,'',.5],
 ['l2Hit','L2 conditional hit fraction',0,1,.05,'',.5],
 ['l3Hit','L3 conditional hit fraction',0,1,.05,'',.5],
 ['pcieLanes','GPU PCIe lanes',1,16,1,'',16],
 ['gpuHostBytesPerOp','Host transfer intensity',0,.1,.005,'byte/op',0],
 ['storageDemandMBs','Storage demand',0,4000,100,'MB/s',1000],
 ['storageQueueDepth','Storage queue depth',1,32,1,'',8],
 ['storageRequestBytes','Storage request size',4096,262144,4096,'B',131072],
 ['caseResistance','Case flow resistance',0,120000,5000,'Pa/(kg/s)²',30000],
 ['fanMaxRPM','Fan maximum speed',400,3000,100,'RPM',1800],
 ['ambient','Ambient temperature',283.15,318.15,1,'K',298.15]
];
export const desktopDefaults=Object.fromEntries(desktopSpecs.map(([k,,,,,,v])=>[k,v]));
desktopDefaults.useCache=false;
export const desktopColumns=['temperature[1]','temperature[2]','temperature[3]','temperature[4]','temperature[5]','temperature[6]','temperature[7]','lower','upper','acW','cpuPackageW','gpuBoardW','cpuGops','gpuGops','cpuEffectiveGHz','gpuEffectiveGHz','fanRPM','massFlow','cpuDramGBs','gpuHostGBs','storageMBs','inputEnergy','cpuCompleted','gpuCompleted','storageTransferredMB'];
export function desktopSource(source,p){
 for(const k of Object.keys(p))if(!Object.hasOwn(desktopDefaults,k))throw Error('Unknown desktop parameter '+k);
 for(const [k,,min,max] of desktopSpecs){
  const v=p[k]??desktopDefaults[k];if(!Number.isFinite(v)||v<min||v>max||(['pcieLanes','storageQueueDepth','storageRequestBytes'].includes(k)&&!Number.isInteger(v)))throw Error('Invalid desktop parameter '+k);
  const re=new RegExp('(parameter (?:Real|Integer) '+k+'(?:\\([^\\n]*?\\))?\\s*=\\s*)[-\\d.]+');
  if(!re.test(source))throw Error('Missing desktop parameter '+k);
  source=source.replace(re,(_,prefix)=>prefix+String(v));
 }
 const useCache=p.useCache??false;if(typeof useCache!=='boolean')throw Error('Invalid cache toggle');
 source=source.replace(/(parameter Boolean useCache=)(true|false)/,(_,prefix)=>prefix+String(useCache));
 // Match initial component/air temperatures to selected ambient.
 source=source.replace(/(parameter Real initialTemperature\(unit="K"\)=)[-\d.]+/,(_,prefix)=>prefix+String(p.ambient??desktopDefaults.ambient));
 return source;
}
