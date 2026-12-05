import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {temperature,defaults} from '../docs/thermal.mjs';
const rows=readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).map(s=>s.split(',').map(v=>v.trim().replace(/^"|"$/g,'')));
const header=rows.shift(),ti=header.indexOf('time'),yi=header.indexOf('T');
assert.ok(ti>=0&&yi>=0,'CSV missing time or T');assert.ok(rows.length>=60,'Missing simulation samples');
let max=0;
for(const row of rows){const t=Number(row[ti]),v=Number(row[yi]);assert.ok(Number.isFinite(t)&&Number.isFinite(v));max=Math.max(max,Math.abs(v-temperature(t,defaults)));}
assert.ok(Math.abs(Number(rows[0][ti]))<1e-8);assert.ok(Math.abs(Number(rows.at(-1)[ti])-3600)<1e-6);assert.ok(max<0.001,'Native deviation '+max+' °C');
console.log('Native/browser parity: '+rows.length+' points; max error '+max+' °C');
