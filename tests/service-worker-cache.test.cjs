// Run with node --test tests/service-worker-cache.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
test('asset lookup uses only the active game cache',async()=>{
  const handlers={}; const request={method:'GET',url:'https://example.test/game/icon.svg',mode:'cors'};
  const current={source:'current'}; let opened;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),{
    URL,self:{location:{origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn},
    caches:{match:async()=>({source:'foreign'}),open:async name=>{opened=name;return {match:async req=>{assert.equal(req,request);return current}}}},
    fetch:async()=>{throw Error('unexpected network request')}
  });
  let response; handlers.fetch({request,respondWith:p=>response=p});
  assert.equal(await response,current);
  assert.match(opened,/^dino-strike-/);
});
