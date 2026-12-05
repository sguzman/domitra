import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {airflowPaths} from '../docs/desktop-geometry.mjs';
const g=JSON.parse(readFileSync(new URL('../docs/data/desktop-geometry.json',import.meta.url)));
test('three directed conceptual airflow paths remain connected under orbit',()=>{for(const yaw of [0,.5,2]){const paths=airflowPaths(g,yaw,.22);assert.equal(paths.length,3);assert.deepEqual(paths[0].at(-1),paths[1][0]);assert.deepEqual(paths[1].at(-1),paths[2][0]);assert(paths.flat(2).every(Number.isFinite));}});
