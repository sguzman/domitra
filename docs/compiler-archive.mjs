// Only the exact tested upstream ZIP is accepted. No upload or third-party execution service.
export const digest='8eba87fab5b6cf7e95a2038ecb2bc841935bd422d21a7855cf69fe06405e8ea2';
export async function compilerArchive(file){
 if(!file||file.size>200000000)throw Error('Compiler archive missing or too large');
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==digest)throw Error('Compiler ZIP checksum mismatch; use the tested version');
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 let end=bytes.length-22;while(end>=Math.max(0,bytes.length-65557)&&u32(end)!==0x06054b50)end--;
 if(end<0||u32(end)!==0x06054b50)throw Error('Invalid ZIP end record');
 let pos=u32(end+16);const count=u16(end+10),out=new Map();let total=0;
 for(let n=0;n<count;n++){
  if(u32(pos)!==0x02014b50)throw Error('Invalid ZIP directory');
  const method=u16(pos+10),size=u32(pos+20),expanded=u32(pos+24),nameLen=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),local=u32(pos+42);
  const name=new TextDecoder().decode(bytes.subarray(pos+46,pos+46+nameLen));
  pos+=46+nameLen+extra+comment;
  const match=name.match(/(?:^|\/)(omc\/OpenModelicaCompiler(?:\.js|_bg\.wasm)|wasm-blobs\/.+)$/);
  if(!match||name.endsWith('/'))continue;
  if(u32(local)!==0x04034b50)throw Error('Invalid local ZIP entry');
  const start=local+30+u16(local+26)+u16(local+28);
  if(start+size>bytes.length||expanded>150000000||(total+=expanded)>400000000)throw Error('ZIP bounds exceeded');
  const packed=bytes.subarray(start,start+size);
  let data;if(method===0)data=packed.slice();else if(method===8)data=new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else throw Error('Unsupported ZIP method');
  if(data.length!==expanded)throw Error('ZIP size mismatch');
  out.set(match[1],data);
 }
 if(!out.has('omc/OpenModelicaCompiler.js')||!out.has('omc/OpenModelicaCompiler_bg.wasm'))throw Error('Compiler files not found');
 return out;
}
