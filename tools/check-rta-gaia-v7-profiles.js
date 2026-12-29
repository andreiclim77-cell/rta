'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const env={window:{}};vm.createContext(env);
const load=p=>vm.runInContext(fs.readFileSync('rta-lab/'+p,'utf8'),env,{filename:p});
for(const p of ['atoms-1','atoms-2','atoms-3','wires','core','bell-liquid-fit','sensory-core','k1-geometry-20261111'])load('data/'+p+'.js');
load('atlas-preview/catalog.js');
const w=env.window,c=w.RTA_SENSORY_CORE,fit=w.RTA_BELL_LIQUID_FIT;
assert.equal(w.RTA_OWNERSHIP.counts.scoredPlatforms,15);
assert.equal(w.RTA_OWNERSHIP.counts.scoredUnits,45);
assert.ok(w.RTA_OWNERSHIP.scoredIds.includes('gaia')&&w.RTA_OWNERSHIP.scoredIds.includes('byka7plus'));
assert.equal(c.defaultConfig('gaia').bell,'conical');
assert.equal(c.defaultConfig('gaia').wire,'k128');
assert.equal(c.defaultConfig('gaia').wraps,6);
assert.equal(c.defaultConfig('gaia').coilMm,2.5);
assert.equal(c.defaultConfig('gaia').spacing,'unspecified');
assert.deepEqual([...fit.config('gaia').bells].map(b=>b.id),['conical','spherical']);
assert.notEqual(c.platforms.byka7plus,c.platforms.byka);
let cases=0;
for(const liquid of w.RTA_LIQUIDS)for(const objective of ['complete','layers','body','smooth','th','tobacco']){
 for(const id of ['gaia','byka7plus']){
  const rows=c.rankBuilds(id,liquid,objective);
  assert.ok(rows.every(r=>Number.isFinite(r.rankScore)&&r.dimensions.pleasure===null&&r.anchors.length===0));
  assert.equal(rows[0].config.wraps,6);
  if(id==='gaia'){assert.equal(rows[0].config.wire,'k128');assert.equal(rows[1].config.wire,'k129');}
  else {assert.deepEqual([...c.visiblePicks(c.preferencePicks(rows))].map(r=>r.config.wire+':'+r.config.wraps).sort(),['k128:5','k128:6','k129:5','k129:6','nife30:7','nife52:6']);}
  cases++;
 }
}
assert.equal(cases,8400);
const personal={brand:'Personal',name:'80% trabuc + 20% cireșe',class:'Tutun complex',tags:['cigar','sweet','layers']};
for(const bell of ['conical','spherical']){const result=c.analyze(c.config('gaia',{bell}),personal,'complete');assert.equal(result.config.bell,bell);assert.ok(result.notes.some(n=>n.includes('profil senzorial estimat')));}
assert.notEqual(JSON.stringify(c.analyze(c.config('gaia',{bell:'conical'}),personal).signals),JSON.stringify(c.analyze(c.config('gaia',{bell:'spherical'}),personal).signals));
console.log('GAIA / V7+ PROFILE PASS: '+cases+' liquid/objective/platform scenarios; distinct bells, 15 active profiles, 45 units, personal order and evidence boundaries.');
