import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const handlers={},stored=new Map(),deleted=[],batches=[];
let claimed=false,skip=false,fail=false;
const cache={addAll:async reqs=>{
  if(fail)throw Error('simulated unavailable asset');
  batches.push(reqs.length);
  for(const r of reqs){
    const path=decodeURIComponent(new URL(r.url).pathname).replace('/tinhtocdo/','');
    assert.ok(fs.existsSync(new URL('../'+path,import.meta.url)),path);
    stored.set(r.url,{url:r.url});
  }
},match:async req=>stored.get(typeof req==='string'?req:req.url)};
const scope='https://test.example/tinhtocdo/';
const ctx={URL,Request,Set,self:{registration:{scope},addEventListener:(n,f)=>handlers[n]=f,clients:{claim:async()=>{claimed=true}},skipWaiting:()=>{skip=true}},caches:{open:async()=>cache,keys:async()=>['lutus-speed:/tinhtocdo/:3.9.2','lutus-speed:/else/:1','lutus-speed:/tinhtocdo/:3.9.3'],delete:async k=>deleted.push(k)},fetch:()=>{throw Error('Unexpected network')}};
vm.runInNewContext(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),ctx);
let p;
handlers.install({waitUntil:x=>p=x});await p;
assert.equal(stored.size,68);assert.ok(batches.every(n=>n<=5));
handlers.activate({waitUntil:x=>p=x});await p;
assert.ok(claimed);assert.deepEqual(deleted,['lutus-speed:/tinhtocdo/:3.9.2']);
handlers.fetch({request:{url:scope+'?utm_source=chatgpt.com',method:'GET',mode:'navigate'},respondWith:x=>p=x});
assert.equal((await p).url,scope+'index.html');
handlers.fetch({request:{url:scope+'css/main.css?v=3.9.3',method:'GET'},respondWith:x=>p=x});
assert.equal((await p).url,scope+'css/main.css?v=3.9.3');
handlers.fetch({request:{url:scope+'assets/shikigami/UR/Yoto%20Hime.webp',method:'GET'},respondWith:x=>p=x});
assert.equal((await p).url,scope+'assets/shikigami/UR/Yoto%20Hime.webp');
handlers.fetch({request:{url:'https://test.example/other',method:'GET',mode:'navigate'},respondWith:()=>{throw Error('Captured outside scope')}});
handlers.message({data:'SKIP_WAITING'});assert.ok(skip);
fail=true;handlers.install({waitUntil:x=>p=x});await assert.rejects(p);assert.equal(deleted.at(-1),'lutus-speed:/tinhtocdo/:3.9.3');
console.log('PWA: 68 resources, bounded background requests, offline cache, scoped updates, failed installation cleanup passed');
