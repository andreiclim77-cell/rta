/* Sensory DNA Core regression: geometry, bell, airflow, TC, personal A/B, UI, all catalog. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root="rta-lab";
// The preserved October 16-platform ownership snapshot is distinct from today's
// active inventory and from the 16-platform historical sensory model.
const inventoryMaster=fs.readFileSync(path.join(root,"RTA_CONTINUITY_MASTER.md"),"utf8");
const physicalSection=(inventoryMaster.split(/^## 2\. Inventar (?:ISTORIC|activ)/m)[1]||"").split(/^## 3\. Sârme/m)[0];
const physicalRows=[...physicalSection.matchAll(/^\| ([^|]+) \| (\d+) \|/gm)]
  .map(([,name,quantity])=>({name:name.trim(),quantity:Number(quantity)}));
assert.equal(physicalRows.length,16,"Preserve all 16 platforms in the historical October inventory");
assert.equal(physicalRows.reduce((sum,item)=>sum+item.quantity,0),42,
  "The October total must remain 42 with three Dvarw CL");
for(const [name,expected] of [
 ["Dvarw MTL CL 22",3],["Dvarw MTL FL",2],
 ["KLP / Kayfun Lite Plus 2021",5],["Taifun GTR",5]
]){
 const row=physicalRows.find(item=>item.name===name);
 assert.ok(row,"Missing physical inventory platform: "+name);
 assert.equal(row.quantity,expected,"Incorrect count: "+name);
}
assert.ok(inventoryMaster.includes("## 20. Preferințe și comparația Balkan Milestone"),
  "Canonical MASTER must record the new personal FL A/B");
assert.ok(inventoryMaster.includes("insertul 3×0,6 mm este prima alegere personală clară"),
  "Both Dvarw platforms must adopt user's 3×0.6 airflow preference");
assert.ok(inventoryMaster.includes("egalitate")&&inventoryMaster.includes("NiFe52"),
  "NiFe30/NiFe52 personal equality should not be lost");
assert.ok(!inventoryMaster.includes("fără test/instalare confirmată"),
  "Historical untested FL state must no longer be stated as active");
const env={window:{}};
vm.createContext(env);
function load(p){vm.runInContext(fs.readFileSync(path.join(root,p),"utf8"),env,{filename:p});}
["data/atoms-1.js","data/atoms-2.js","data/atoms-3.js","data/wires.js","data/core.js"].forEach(load);
fs.readdirSync(path.join(root,"data")).filter(x=>/^liquids-.*\.js$/.test(x)).sort().forEach(x=>load("data/"+x));
load("data/bell-liquid-fit.js");
load("data/sensory-core.js");
const api=env.window.RTA_SENSORY_CORE,catalog=env.window.RTA_LIQUIDS,atoms=env.window.RTA_CORE.atoms;
// 08.11.2026: spacing is explicit, tied to the exact build, and never inferred
// from wraps alone. Keep the context-bound KLP preference without an invented A/B.
for(const [atom,wire,wraps,mode,selection] of [
 ["gtone","k129",5,"spaced","spaced"],
 ["gtr","k129",5,"spaced","spaced"],
 ["gtr","k129",6,"spaced","spaced"],
 ["klp","k129",6,"either","spaced"],
 ["kx","k129",6,"either","spaced"],
 ["kprime","k129",5,"either","unspecified"],
 ["kprime","k129",6,"either","unspecified"],
 ["muted","nife30",6,"spaced","spaced"],
 ["muted","nife52",6,"spaced","spaced"],
 ["muted","k128",6,"contact","contact"],
 ["dvarwcl","k128",6,"unknown","spaced"]
]){
 assert.equal(api.coilStylePreference(atom,wire,wraps).mode,mode,`style mode ${atom} ${wire}/${wraps}`);
 assert.equal(api.config(atom,{wire,wraps}).spacing,selection,`style preset ${atom} ${wire}/${wraps}`);
 assert.ok(api.coilLabel(api.config(atom,{wire,wraps})).includes(selection==="unspecified"?"contact sau spaced":selection==="contact"?"contact":"spaced")||mode==="unknown",`style label ${atom}`);
}
assert.equal(api.config("gtr",{wire:"k129",wraps:5,spacing:"contact"}).spacing,"contact","explicit manual choice survives the config round trip");
assert.equal(api.personalPreference(api.config("gtone",{wire:"k129",wraps:5,spacing:"contact"})).tier,3,"the preference concerns gauge and wraps, not a new contact observation");
assert.equal(api.personalPreference(api.config("gtone",{wire:"k129",wraps:5,spacing:"spaced"}))?.tier,3,"29/5 is now a third choice");
assert.ok(fs.readFileSync(path.join(root,"RTA_COIL_STYLE_CURRENT_20261108.md"),"utf8").includes("SPACED preferat"),"new canonical registry must be in repository");
// New 27.11.2026 global NiFe TC geometry; historical /6 can still be selected explicitly.
for(const atom of atoms){
 for(const [wire,wraps] of [["nife30",7],["nife52",6]]){
  assert.equal(api.coilStylePreference(atom.id,wire,wraps).mode,"spaced",atom.id+" "+wire);
  assert.equal(api.config(atom.id,{wire,wraps}).spacing,"spaced",atom.id+" "+wire);
  assert.equal(api.config(atom.id,{wire,wraps}).wraps,wraps,atom.id+" "+wire);
 }
}
assert.equal(api.config("muted",{wire:"nife30",wraps:6}).spacing,"spaced","NiFe30/6 historical remains spaced");
assert.equal(atoms.length,18);
assert.equal(catalog.length,620);
assert.equal(Object.keys(api.platforms).length,18);
assert.equal(api.axioms.length,10);
assert.equal(api.dimensions.length,5);
assert.equal(Object.keys(api.wires).length,6,"Six material variants in five active wire families.");
const names=["architecture","palate","energy","harmony","pleasure"];
assert.deepEqual(JSON.parse(JSON.stringify(api.dimensions.map(x=>x.id))),names);
const sample={class:"NET complex",brand:"Smoke Test",name:"Latakia Oriental Balkan",profile:"English blend, layered Latakia",tags:["latakia","oriental","layers"]};
let totalVariants=0;
for(const atom of atoms){
 const tech=api.platforms[atom.id],base=api.defaultConfig(atom.id);
 assert.ok(tech && tech.air.length>=1,atom.id);
 assert.ok(api.permitted(atom.id,base.wire,base.wraps),atom.id);
 assert.ok(tech.air.some(a=>a.id===base.air),atom.id);
 const models=api.variants(atom.id);
 assert.ok(models.length>=5 && models.length<=9,atom.id);
 totalVariants+=models.length;
 assert.equal(new Set(models.map(x=>x.wire+"-"+x.wraps)).size,models.length);
 for(const v of models){
  const config=api.config(atom.id,{...base,...v});
  const r=api.analyze(config,sample,"complete");
  assert.ok(r,"Missing config result "+atom.id);
  assert.ok(!("topGlobal" in r));
  assert.equal(r.dimensions.pleasure,null);
  assert.ok(typeof r.physical.coverageMatch==="number");
  assert.ok(Object.values(r.signals).every(x=>Number.isFinite(x)&&x>=1&&x<=5));
  assert.ok(["observație personală + extrapolare la lichid","observație personală parțială + extrapolare tehnică","predicție tehnică orientativă"].includes(r.certainty));
  assert.ok(r.advantages.length && r.tradeoffs.length);
 }
 const ordered=api.rankBuilds(atom.id,sample,"complete");
 assert.equal(ordered.length,models.length);
 const taifunFirst=['gtone', 'gtr', 'kx', 'klp', 'dvarwcl', 'dvarwfl', 'muted', 'pmfree', 'pmstd', 'minister', 'diplomat', 'byka', 'byka7plus'].includes(atom.id);
 if(taifunFirst)assert.deepEqual([...ordered.slice(0,2)].map(x=>x.config.wire).sort(),["k128","k129"]);
 for(let i=1;i<ordered.length;i++){
  if((taifunFirst&&[2,4,6].includes(i))||(atom.id==='gaia'&&[1,2].includes(i)))continue; // Three personal pairs, ranks within a pair remain contextual
  assert.ok(ordered[i-1].rankScore>=ordered[i].rankScore);
 }
 const picks=api.matchLiquids(base,catalog,"complete");
 assert.equal(picks.length,620,"Catalog truncated "+atom.id);
 assert.equal(new Set(picks.map(x=>x.index)).size,620);
 for(let i=1;i<picks.length;i++)assert.ok(picks[i-1].score>=picks[i].score);
}
const k5=api.analyze({atom:"klp",wire:"k128",wraps:5},sample);
const k6=api.analyze({atom:"klp",wire:"k128",wraps:6},sample);
// A new context-labeled observation must coexist with the historical 28/5
// sensory patch; no invented global score changes or commercial catalog row.
const klpAB=api.personalABCases.find(x=>x.id==="klp-k1-20261031-80-20");
assert.ok(klpAB,"Keep the user's 31.10 KLP A/B available to the Lab");
assert.equal(klpAB.liquid,"80% trabuc / 20% cireșe");
assert.equal(klpAB.liquidKind,"reper personal V10, nu produs comercial Atlas 700");
assert.equal(klpAB.airflow,"Aerokon 1 mm");
assert.equal(klpAB.regime,"watt");
assert.equal(klpAB.powerW,13);
assert.equal(klpAB.a.wire,"k129");
assert.equal(klpAB.a.wraps,6);
assert.equal(klpAB.b.wire,"k128");
assert.equal(klpAB.b.wraps,5);
assert.equal(klpAB.overallWinner,"a");
const abExpected=[
 ["th_direct","a",10],["offense_mouth","b",10],
 ["first_vapor_response","b",10],["vapor_density","b",10],
 ["cigar_intensity","a",10],["cigar_cherry_separation","a",null],
 ["palate_layering","a",null],["overall_preference","a",null]
];
assert.deepEqual(JSON.parse(JSON.stringify(klpAB.differences.map(x=>[x.axis,x.winner,x.approxPercent]))),abExpected);
assert.ok(klpAB.unconfirmed.some(x=>x.includes("Ø2,5")));
assert.ok(api.observations.some(x=>x.atom==="klp"&&x.wire==="k128"&&x.wraps===5&&x.patch),
 "Preserve the distinct historical 12–13.10 KLP 28/5 result");
assert.equal(api.observations.some(x=>x.evidence?.includes("31.10.2026")&&x.atom==="klp"&&x.wire==="k129"&&x.wraps===6),false,
 "Do not inject context-dependent 1 mm A/B into coarse-airflow scoring");
assert.equal(catalog.filter(x=>x.name==="80% trabuc / 20% cireșe"&&x.brand==="Personal"&&x.line==="Benchmark personal").length,1,
 "The pre-existing personal V10 benchmark remains, without adding a new commercial product");
assert.ok(k5.signals.th>k6.signals.th && k5.signals.offense>k6.signals.offense);
assert.ok(k5.signals.palate>k6.signals.palate);
assert.ok(k5.pleasure && k5.anchors.length>0);
assert.ok(k6.pleasure && k6.anchors.length>0);
const klpRanked=api.rankBuilds("klp",sample);
assert.ok(klpRanked.some(r=>r.config.wire==="k128"&&r.config.wraps===5));
assert.ok(klpRanked.some(r=>r.config.wire==="nife30"&&r.config.wraps===6));
assert.equal(klpRanked.find(r=>r.config.wire==="nife30"&&r.config.wraps===6).config.temp,220);
assert.equal(klpRanked.find(r=>r.config.wire==="nife30"&&r.config.wraps===6).config.power,16);
assert.equal(klpRanked.find(r=>r.config.wire==="nife30"&&r.config.wraps===7).config.temp,230);
assert.equal(klpRanked.find(r=>r.config.wire==="nife30"&&r.config.wraps===7).config.power,13);
const klpDNA=api.analyze({atom:"klp",wire:"nife30",wraps:6,coilMm:2.5,temp:220,power:16},sample);
assert.ok(klpDNA.signals.palate>k5.signals.palate);
assert.ok(klpDNA.signals.spectrum>k5.signals.spectrum);
assert.ok(klpDNA.signals.offense>k5.signals.offense);
assert.ok(klpDNA.signals.th>k5.signals.th);
assert.equal(klpDNA.anchors.length,0,"Do not invent an exact controlled KLP TC A/B");
assert.equal(klpDNA.partialEvidence.length,1,"Recorded personal KLP NiFe30 finding must be surfaced");
assert.ok(klpDNA.pleasure.includes("magie"));
assert.ok(klpDNA.certainty.includes("parțială"));
const klpOtherTemp=api.analyze({atom:"klp",wire:"nife30",wraps:6,temp:235,power:16},sample);
assert.equal(klpOtherTemp.partialEvidence.length,0);
const klpOtherPower=api.analyze({atom:"klp",wire:"nife30",wraps:6,temp:220,power:12},sample);
assert.equal(klpOtherPower.partialEvidence.length,0);
assert.ok(api.nife30Family.candidates.includes("kv3"));
assert.ok(api.nife30Family.untested.includes("kv3"));
assert.equal(api.nife30Family.reported.includes("klp"),true);
// Directly declared platform preferences must supersede generic compact-coil priors.
assert.equal(api.defaultConfig("muted").wire,"k128");
assert.equal(api.defaultConfig("muted").wraps,6,"Muted+ new K1/6 preset");
assert.equal(api.defaultConfig("muted").air,"triple_simple","Keep the reference airflow independent of ownership");
const gaiaAB=api.personalABCases.find(x=>x.id==="gaia-k1-20261222");
assert.equal(gaiaAB.a.wire,"k128");assert.equal(gaiaAB.b.wire,"k129");
assert.equal(gaiaAB.a.wraps,6);assert.equal(gaiaAB.b.wraps,6);
assert.equal(gaiaAB.a.bell,"conică");
assert.equal(gaiaAB.b.bell,null,"No chamber inferred for the 29 GA comparison");
assert.equal(gaiaAB.diameterMm,2.5);assert.equal(gaiaAB.overallWinner,"a");
assert.deepEqual(Array.from(gaiaAB.differences,d=>d.axis+"="+d.winner),["individual_note_separation=a","palate_th=a","intensity=b","sweetness=b","secondary_note=b"]);
assert.ok(gaiaAB.differences.every(d=>d.approxPercent===null));
assert.ok(api.platforms.gaia);
const mutedPersonal=api.personalPreferences.muted;
assert.equal(mutedPersonal.physicalUnits,2);
assert.equal(mutedPersonal.allocation,null);
assert.deepEqual(JSON.parse(JSON.stringify(mutedPersonal.historicalAllocation.map(x=>[x.units,x.air]))),[[3,"triple_simple"],[1,"triple_complex"]]);
const mutedAirNew=api.platforms.muted.air.find(x=>x.id==="triple_simple");
const mutedAirOld=api.platforms.muted.air.find(x=>x.id==="triple_complex");
assert.deepEqual(JSON.parse(JSON.stringify(mutedAirNew.holes)),[.8,.8,.8]);
assert.deepEqual(JSON.parse(JSON.stringify(mutedAirOld.holes)),[1.2,.6,.6]);
assert.ok(api.platforms.muted.air.some(x=>x.id==="triple"),"Keep generic Triple Air for historical saved configurations");
assert.equal(api.physical(api.config("muted",{air:"triple_simple"})).areaMm2,1.51,"Engine returns area rounded to two decimals");
assert.equal(api.physical(api.config("muted",{air:"triple_complex"})).areaMm2,1.70,"Engine returns area rounded to two decimals");
const mutedAB=api.personalABCases.find(x=>x.id==="muted-triple-air-20261104");
assert.ok(mutedAB,"Persist the actual 04.11 Muted+ A/B separately from numeric score patches");
assert.deepEqual(JSON.parse(JSON.stringify(mutedAB.differences.map(x=>[x.axis,x.winner,x.approxPercent]))),[
 ["sweetness","a",20],["palate_th","b",20],["throat_th","equal",null],["offense","equal",null],
 ["tobacco_prominence","b",null],["individual_note_separation","b",null],
 ["draw_tightness","b",null],["vapor_concentration","b",null]
]);
assert.equal(mutedAB.allocation.reduce((n,x)=>n+x.units,0),4);
assert.ok(mutedAB.status.includes("nu este un A/B pe lichide complexe"));
assert.equal(api.personalPreference({atom:"muted",wire:"k128",wraps:6}).tier,1);
assert.equal(api.personalPreference({atom:"muted",wire:"nife30",wraps:6}).tier,4,"Historical NiFe30/6 SPACED preserved");
assert.equal(api.personalPreference({atom:"muted",wire:"nife30",wraps:7}).tier,2,"Current NiFe30/7 SPACED first");
assert.equal(api.personalPreference({atom:"muted",wire:"nife52",wraps:6}).tier,2);
assert.equal(api.config("muted",{wire:"nife30"}).wraps,7);
assert.equal(api.config("muted",{wire:"nife30"}).temp,230,"Historical /6 210°C does not automatically transfer to /7");
for(const atom of ['gtone', 'gtr', 'kx', 'klp', 'dvarwcl', 'dvarwfl', 'muted', 'pmfree', 'pmstd', 'minister', 'diplomat', 'byka']){
 const initial=api.defaultConfig(atom);
 assert.deepEqual([initial.wire,initial.wraps,initial.regime,initial.spacing,initial.air],["k128",6,"watt",atom==="muted"?"contact":"spaced",({gtone:"single12",gtr:"both",kx:"mid",klp:"mid",dvarwcl:"triple06",dvarwfl:"triple06",muted:"triple_simple",pmfree:"pin12",pmstd:"pin12",minister:"d20",diplomat:"pin18",byka:"pin12"})[atom]]);
 const presets=api.personalSetups(atom).filter(x=>x.tier);
 assert.deepEqual([...presets].map(x=>[x.wire,x.wraps,x.atom]),[["k128",6,atom],["k129",6,atom],["nife30",7,atom],["nife52",6,atom],["k128",5,atom],["k129",5,atom]]);
 for(const wire of ["k128","k129"]){
  const cfg=api.config(atom,{wire});
  assert.equal(cfg.wraps,6);
  assert.equal(api.personalPreference(cfg).tier,1);
  assert.equal(api.personalPreference({...cfg,spacing:"contact"}).tier,1);
  assert.equal(api.config(atom,{wire,wraps:5}).wraps,5);
  assert.equal(api.personalPreference(api.config(atom,{wire,wraps:5}))?.tier,3);
 }
 for(const goal of ["complete","layers","th","body","tobacco","smooth"]){
  const order=api.rankBuilds(atom,sample,goal);
  assert.deepEqual([...order.slice(0,2)].map(x=>x.config.wire+"/"+x.config.wraps).sort(),["k128/6","k129/6"]);
  assert.deepEqual([...order.slice(2,4)].map(x=>x.config.wire+"/"+x.config.wraps).sort(),["nife30/7","nife52/6"]);
  assert.deepEqual([...order.slice(4,6)].map(x=>x.config.wire+"/"+x.config.wraps).sort(),["k128/5","k129/5"]);
  assert.deepEqual([...api.visiblePicks(api.preferencePicks(order))].map(x=>x.personalPreference.tier),[1,1,2,2,3,3]);
  assert.ok(order.filter(x=>x.config.wire==="nife30").every(x=>x.config.regime==="tc"));
 }
}
assert.equal(api.analyze({atom:"gtone",wire:"k129",wraps:6,spacing:"spaced"},sample).anchors.length,0);
assert.ok(api.analyze({atom:"gtone",wire:"k129",wraps:6,spacing:"contact"},sample).anchors.length>0);
assert.equal(api.personalPreference({atom:"gtone",wire:"k129",wraps:5}).tier,3);
assert.equal(api.personalPreference({atom:"gtone",wire:"k129",wraps:6}).tier,1);
assert.equal(api.personalPreference({atom:"gtone",wire:"k128",wraps:5}).tier,3);
assert.equal(api.defaultConfig("dvarwcl").air,"triple06");
for(const id of ["dvarwcl","dvarwfl"]){
 const preset=api.personalSetups(id)[0], cfg=api.defaultConfig(id);
 assert.deepEqual([preset.atom,preset.wire,preset.wraps,preset.air],[id,"k128",6,"triple06"]);
 assert.equal(api.personalPreference(cfg).tier,1);
 assert.match(api.personalPreference(cfg).label,/K1 28 GA . 6 spire/);
 assert.doesNotMatch(api.personalPreference({...cfg,wire:"k129"}).label,/K1 28 GA/);
 assert.equal(api.coilStylePreference(id,"k128",6).mode,"unknown");
}
const fDefault=api.defaultConfig("dvarwfl");
assert.equal(fDefault.air,"triple06");
assert.equal(fDefault.wire,"k128");
assert.equal(fDefault.wraps,6);
assert.equal(api.personalPreference(fDefault).tier,1);
assert.equal(api.personalPreference({...fDefault,air:"single12"}).tier,1);
// Balkan Milestone is a named personal test, not a fabricated 621st catalog entry.
assert.equal(catalog.some(x=>x.name==="Balkan Milestone"),false);
const balkan={name:"Balkan Milestone",brand:"A/B personal",class:"profil netipizat",tags:[]};
const flThree=api.analyze(fDefault,balkan);
const flSingle=api.analyze({...fDefault,air:"single12"},balkan);
assert.equal(flThree.anchors.length,0,"Missing wattage/coil position: do not invent fully controlled A/B");
assert.equal(flThree.partialEvidence.length,1,"Keep user Balkan Milestone comparison as partial evidence");
assert.equal(flThree.partialEvidence[0].liquidName,"Balkan Milestone");
assert.equal(flSingle.partialEvidence.length,0,"Do not transfer triple-insert report to single 1.2 mm");
assert.ok(flThree.signals.spectrum>flSingle.signals.spectrum);
assert.ok(flThree.signals.palate>flSingle.signals.palate);
assert.ok(flThree.signals.simultaneity>flSingle.signals.simultaneity);
assert.ok(flThree.signals.th<flSingle.signals.th);
for(const atom of ["klp","gtr","kx","kprime"]){
 const dicodesWraps=7;
 const a=api.personalPreference({atom,wire:"nife30",wraps:dicodesWraps});
 const b=api.personalPreference({atom,wire:"nife52",wraps:6});
 assert.equal(a.tier,atom==="kprime"?1:2,atom);
 assert.equal(b.tier,atom==="kprime"?1:2,atom);
 assert.equal(a.tier,b.tier,"Equal priority for both TC alloys");
 if(atom!=="kprime"){assert.match(a.label,/TCR 320 · 7/);assert.match(b.label,/TCR 310 · 6/);}else assert.equal(a.label,b.label);
 assert.equal(api.personalPreference({atom,wire:"k129",wraps:atom==="kprime"?5:6}).tier,atom==="kprime"?2:1);
 const d={config:{atom,wire:"nife30",wraps:dicodesWraps},dimensions:{architecture:4,palate:4,harmony:4,energy:4},anchors:[],personalPreference:a};
 const e={...d,config:{atom,wire:"nife52",wraps:6},personalPreference:b};
 assert.equal(api.priority(d,"complete"),api.priority(e,"complete"),
  "Equal personal boost for NiFe30 and NiFe52, independent of actual technical differences");
}
assert.equal(api.defaultConfig("klp").wire,"k128");
assert.equal(api.defaultConfig("klp").wraps,6);
assert.equal(api.defaultConfig("kx").wire,"k128");
assert.equal(api.defaultConfig("kx").wraps,6);
assert.equal(api.defaultConfig("kprime").wire,"nife52");
// GTR new preference is NiFe30/7 and NiFe52/6; legacy NiFe30/6 still works.
const gtrTC=api.analyze({atom:"gtr",wire:"nife30",wraps:7},sample);
assert.equal(gtrTC.config.wire,"nife30");
assert.equal(gtrTC.config.wraps,7);
assert.equal(gtrTC.config.temp,230);
assert.equal(gtrTC.config.power,16);
assert.equal(gtrTC.personalPreference.tier,2);
assert.equal(gtrTC.anchors.length,0,"7-wrap result is not a controlled same-liquid A/B");
assert.equal(gtrTC.partialEvidence.length,1,"Keep 7-wrap report as partial evidence");
assert.ok(gtrTC.pleasure.includes("coerență"));
const gtrSix=api.analyze({atom:"gtr",wire:"nife30",wraps:6},sample);
assert.ok(gtrSix.pleasure?.includes("magie"),"Retain historical NiFe30/6 sensory report");
assert.equal(gtrSix.personalPreference.tier,4,"6-wrap still usable but not GTR first-choice");
assert.equal(api.personalPreference({atom:"gtr",wire:"nife52",wraps:6}).tier,2);
assert.equal(api.config("gtr",{wire:"nife52",wraps:6}).wraps,6);
assert.equal(api.permitted("gtr","nife52",7),false);
assert.ok(api.variants("gtr").some(v=>v.wire==="nife30"&&v.wraps===7));
assert.ok(api.variants("gtr").some(v=>v.wire==="nife30"&&v.wraps===6));
for(const other of atoms){
 assert.equal(api.permitted(other.id,"nife30",7),true,"NiFe30/7 should be permitted globally: "+other.id);
 assert.equal(api.permitted(other.id,"nife30",6),true,"NiFe30/6 historical must remain selectable: "+other.id);
 assert.equal(api.permitted(other.id,"nife52",7),false,"NiFe52 cannot inherit NiFe30/7: "+other.id);
}
for(const id of ["klp","kx","kprime"]){
 assert.equal(api.permitted(id,"nife30",6),true);
 assert.equal(api.permitted(id,"nife52",6),true);
}
const gtrRW=api.analyze({atom:"gtr",wire:"k128",wraps:5},sample);
assert.ok(gtrTC.dimensions.palate>gtrRW.dimensions.palate);
const noAnchor=api.analyze({atom:"gtr",wire:"nife30",wraps:6,air:"hole10"},sample);
assert.equal(noAnchor.anchors.length,0,"No transfer of personal TC test to untested airflow.");
// Two full physical Dvarw CL pairings: 3×0,6 / K1 28/6 and 1×1,2 / K1 28/5.
assert.equal(api.personalSetups("dvarwcl").length,7);
const clPairings=api.personalSetups("dvarwcl").filter(x=>["cl-triple-28-6","cl-single-28-5"].includes(x.id));
assert.equal(clPairings.length,2,"Both CL personal setups must be selectable");
assert.deepEqual(JSON.parse(JSON.stringify(clPairings.map(x=>x.id))),["cl-triple-28-6","cl-single-28-5"]);
assert.ok(clPairings.every(x=>x.atom==="dvarwcl"&&x.wire==="k128"&&api.permitted(x.atom,x.wire,x.wraps)));
assert.equal(clPairings[0].air,"triple06");
assert.equal(clPairings[0].wraps,6);
assert.equal(clPairings[1].air,"single12");
assert.equal(clPairings[1].wraps,5);
assert.equal(api.personalSetups("gtr").filter(x=>x.atom==="dvarwcl").length,0,"CL pairings must not leak to other platforms");
const cl=api.analyze("dvarwcl",sample);
const clSingle=api.analyze({atom:"dvarwcl",air:"single12"},sample);
const clSingle5=api.analyze({atom:"dvarwcl",air:"single12",wire:"k128",wraps:5},sample);
assert.equal(clSingle5.anchors.length,0);
assert.equal(clSingle5.partialEvidence.length,1);
assert.ok(clSingle5.partialEvidence[0].text.includes("merge bine"));
assert.ok(clSingle5.personalPreference.label.includes("Alternativă reușită"));
assert.equal(clSingle.partialEvidence.length,0);
assert.equal(api.defaultConfig("dvarwcl").wraps,6);
assert.ok(clSingle.signals.offense>=cl.signals.offense);
assert.equal(clSingle.anchors.length,0);
assert.equal(api.config("dvarwcl").air,"triple06");
assert.ok(Math.abs(api.physical(api.config("dvarwcl")).areaMm2-.848)<.01);
assert.ok(Math.abs(api.physical(api.config("dvarwcl",{air:"single12"})).areaMm2-1.131)<.01);
assert.equal(api.permitted("asylum","ssclap",5),false);
assert.equal(api.permitted("klp","nife30",6),true);
assert.equal(api.permitted("415","k128",6),true,"415 K1 28/6 was newly validated");
assert.ok(api.variants("415").some(x=>x.wire==="k128"&&x.wraps===6));
assert.ok(api.variants("415").some(x=>x.wire==="k128"&&x.wraps===5),"Keep historical 415 28/5");
assert.equal(api.permitted("415","nife30",7),true);
assert.equal(api.permitted("415","nife30",6),true,"Old 415 TC six remains allowed");
assert.equal(api.permitted("415","nife52",6),true);
assert.equal(api.permitted("415","nife52",7),false);
assert.ok(api.variants("415").some(x=>x.wire==="nife30"&&x.wraps===7));
const cool=api.defaultConfig("415");
assert.equal(cool.wire,"nife30");
assert.equal(cool.wraps,7);
assert.equal(api.personalPreference(cool).tier,1);
const cool30=api.analyze(cool,sample);
const cool52=api.analyze({atom:"415",wire:"nife52",wraps:6},sample);
const coolK1=api.analyze({atom:"415",wire:"k128",wraps:6},sample);
assert.equal(cool52.personalPreference.tier,1);
assert.equal(coolK1.personalPreference.tier,2);
assert.equal(cool30.personalPreference.label,cool52.personalPreference.label);
for(const v of [cool30,cool52,coolK1]){
 assert.equal(v.anchors.length,0,"The new 415 preference has no fully controlled named-liquid A/B");
 assert.equal(v.partialEvidence.length,1,"Personal evidence on 415 must remain partial");
 assert.equal(v.dimensions.pleasure,null,"Do not fabricate a measured pleasure score");
}
const oldClap=api.analyze({atom:"415",wire:"k1clap",wraps:5},sample);
assert.ok(oldClap.anchors.length>0,"Keep dedicated Clapton pairing historical evidence");
for(const other of atoms.filter(x=>x.id!=="415"&&x.id!=="gtr")){
 assert.equal(api.permitted(other.id,"nife30",7),true,"NiFe30/7 must be global: "+other.id);
}
assert.ok(api.variants("klp").some(x=>x.wire==="nife52"),"NiFe52 compatible, but unvalidated on KLP");
const fl=api.analyze({atom:"pmfree",bell:"freehand"},sample);
const rh=api.analyze({atom:"pmfree",bell:"rhodesian"},sample);
assert.ok(fl.signals.separation>rh.signals.separation);
const tiny=api.matchLiquids(api.defaultConfig("gtr"),catalog,"complete",6);
assert.equal(tiny.length,6);
const sameInput=JSON.stringify(catalog);
api.matchLiquids(api.defaultConfig("klp"),catalog,"th",8);
assert.equal(JSON.stringify(catalog),sameInput);
const global=api.bestForLiquid(sample,"complete");
assert.equal(global.length,18);
assert.equal(new Set(global.map(x=>x.atom)).size,18);
// Browser-side UI functional test with memory-backed localStorage and no network.
class Classes{
 constructor(){this.values=new Set(["hidden"]);}
 add(v){this.values.add(v);}
 remove(v){this.values.delete(v);}
 toggle(v,active){if(active)this.add(v);else this.remove(v);}
 contains(v){return this.values.has(v);}
}
class Node{
 constructor(id){this.id=id;this.value="";this.innerHTML="";this.hidden=false;this.classList=new Classes();
  this.events={};this.dataset={};this.options=[];}
 addEventListener(kind,fn){(this.events[kind]??=[]).push(fn);}
 trigger(kind,e={}){(this.events[kind]||[]).forEach(fn=>fn({target:e.target||this}));}
 setAttribute(name,v){this[name]=v;}
 querySelectorAll(){return [];}
 dispatchEvent(){return true;}
}
const nodes={},find=id=>nodes[id]??(nodes[id]=new Node(id));
const browserStore=new Map();
const localStorage={getItem:k=>browserStore.has(k)?browserStore.get(k):null,
 setItem:(k,v)=>{browserStore.set(k,String(v));}};
const doc={getElementById:find,querySelectorAll:()=>[],events:{},
 addEventListener(k,f){this.events[k]=f;}};
const sandbox={
 window:{RTA_CORE:env.window.RTA_CORE,RTA_LIQUIDS:catalog,
 RTA_SENSORY_CORE:api,RTA_BELL_LIQUID_FIT:env.window.RTA_BELL_LIQUID_FIT,
 localStorage},
 document:doc,Event:class{constructor(type,opts){this.type=type;this.bubbles=opts&&opts.bubbles;}},
 state:{objective:"complete",liquid:null},
 setObjective:o=>{sandbox.state.objective=o;},
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,"sensory-ui.js"),"utf8"),sandbox);
find("atomExplorer").value="gtr";
doc.events.DOMContentLoaded();
assert.ok(find("sensoryExplorer").innerHTML.includes("GTR"));
assert.ok(find("sensoryExplorer").innerHTML.includes("Prima alegere · K1 28 sau 29 GA cu 6 spire"));
find("sensoryExplorer").trigger("change",{target:{dataset:{sdField:"wire"},value:"nife30"}});
assert.equal(sandbox.window.RTA_SENSORY_UI.configFor("gtr","explorer").wraps,7);
assert.ok(find("sensoryExplorer").innerHTML.includes("coerență TC"),"GTR must show the seven-wrap finding on NiFe30");
find("sensoryExplorer").trigger("change",{target:{dataset:{sdField:"wire"},value:"k129"}});
assert.equal(sandbox.window.RTA_SENSORY_UI.configFor("gtr","explorer").wraps,6);
// Three-zone navigation and landmarks must be present in both paths.
function checkThreeZones(view){
 const html=find("sensory"+(view==="explorer"?"Explorer":"Main")).innerHTML;
 const order=["config","dna","recommendations"].map(name=>html.indexOf('id="sd-'+view+'-'+name+'"'));
 assert.ok(order.every(index=>index>=0),"Missing stage landmark in "+view);
 assert.ok(order[0]<order[1]&&order[1]<order[2],"Wrong stage order in "+view);
 for(const name of ["config","dna","recommendations"]){
  assert.ok(html.includes('href="#sd-'+view+'-'+name+'"'),"Missing navigation link "+view+"/"+name);
  assert.ok(html.includes('aria-labelledby="sd-'+view+'-'+name+'-title"'),"Missing accessible heading "+view+"/"+name);
 }
 assert.ok(html.includes("Ce câștigi")&&html.includes("Ce sacrifici"),"Missing sensory trade-offs");
 assert.ok(html.includes("TOP 3 configurații pentru obiectiv"),"Missing alternative builds");
 assert.ok(html.includes("Lichide din catalog potrivite"),"Missing liquid recommendations");
}
checkThreeZones("explorer");
assert.equal(find("labLiquidView").hidden,true);
find("mode-main").trigger("click");
find("atom").value="gtr";
sandbox.window.RTA_SENSORY_UI.render("main");
checkThreeZones("main");
assert.equal(find("labExplorerView").hidden,true);
assert.equal(find("labLiquidView").hidden,false);
find("mode-explorer").trigger("click");
find("sensoryExplorer").trigger("change",{target:{dataset:{sdField:"wire"},value:"k128"}});
assert.equal(sandbox.window.RTA_SENSORY_UI.configFor("gtr","explorer").wire,"k128");
checkThreeZones("explorer");
assert.ok(find("sensoryExplorer").innerHTML.includes("Kanthal A1 28 GA"));
find("sensoryExplorer").trigger("change",{target:{dataset:{sdField:"wire"},value:"nife30"}});
assert.equal(sandbox.window.RTA_SENSORY_UI.configFor("gtr","explorer").wire,"nife30");
find("sensoryExplorer").trigger("change",{target:{dataset:{sdProfile:"explorer"},value:"Tutun complex"}});
assert.equal(sandbox.window.RTA_SENSORY_UI.states.explorer.category,"Tutun complex");
assert.ok(find("sensoryExplorer").innerHTML.includes("Tutun complex"));
// Change wire in the actual UI: never inherit Kanthal wattage for KLP TC.
find("atomExplorer").value="klp";
sandbox.window.RTA_SENSORY_UI.render("explorer");
find("sensoryExplorer").trigger("change",{target:{dataset:{sdField:"wire"},value:"nife30"}});
const uiKlp=sandbox.window.RTA_SENSORY_UI.configFor("klp","explorer");
assert.equal(uiKlp.wire,"nife30");
assert.equal(uiKlp.wraps,7);
assert.equal(uiKlp.temp,230);
assert.equal(uiKlp.power,13);
assert.ok(find("sensoryExplorer").innerHTML.includes("OBSERVAȚIE PARȚIALĂ"));
assert.ok(find("sensoryExplorer").innerHTML.includes("NiFe30/7"),"KLP global seven-wrap choice must be visible");
const flExplorer=find("atomExplorer");flExplorer.value="dvarwfl";
sandbox.window.RTA_SENSORY_UI.render("explorer");
assert.ok(find("sensoryExplorer").innerHTML.includes("Balkan Milestone"),
  "Current FL 3×0,6 K1 28/6 must surface personal Balkan comparison");
assert.ok(find("sensoryExplorer").innerHTML.includes("Preferință personală declarată"),
  "Sensory DNA should show declared preferences separately from technical evidence");
assert.ok(find("sensoryExplorer").innerHTML.includes('data-sd-preset="fl-triple-28-6"'));
assert.equal(sandbox.window.RTA_SENSORY_UI.applyPersonalSetup("explorer","fl-triple-28-6"),true);
assert.equal(sandbox.window.RTA_SENSORY_UI.applyPersonalSetup("explorer","cl-single-28-5"),false);
// Exercise real button event handling, full setup switch, persistence in both views,
// custom power preservation, unrelated KLP TC, and invalid preset rejection.
find("atomExplorer").value="dvarwcl";
sandbox.window.RTA_SENSORY_UI.render("explorer");
const clRoot=find("sensoryExplorer"),ui=sandbox.window.RTA_SENSORY_UI;
for(const id of ["cl-triple-28-6","cl-single-28-5"])
 assert.ok(clRoot.innerHTML.includes('data-sd-preset="'+id+'"'),"Dvarw CL setup card missing: "+id);
assert.ok(clRoot.innerHTML.includes("Nu este un A/B izolat"),"Warn that airflow and wraps both change");
assert.ok(clRoot.innerHTML.includes('aria-pressed="true"'),"Active setup needs accessible pressed state");
const clickSetup=id=>clRoot.trigger("click",{target:{closest:()=>({dataset:{sdPreset:id}})}});
clRoot.trigger("change",{target:{dataset:{sdField:"power"},value:"13"}});
clickSetup("cl-single-28-5");
let chosen=ui.configFor("dvarwcl","explorer");
assert.equal(chosen.air,"single12");
assert.equal(chosen.wire,"k128");
assert.equal(chosen.wraps,5);
assert.equal(chosen.power,13,"Switching the same wire must preserve explicitly adjusted power");
assert.equal(ui.configFor("dvarwcl","main").air,"single12","Both modes share the chosen setup");
assert.ok(/data-sd-preset="cl-single-28-5"[^>]*aria-pressed="true"/.test(clRoot.innerHTML));
assert.ok(clRoot.innerHTML.includes("Alternativă reușită"));
const unchanged=JSON.stringify(chosen);
assert.equal(ui.applyPersonalSetup("explorer","unknown-setup"),false,"Invalid setup ID must be rejected");
assert.equal(JSON.stringify(ui.configFor("dvarwcl","explorer")),unchanged);
clickSetup("cl-triple-28-6");
chosen=ui.configFor("dvarwcl","explorer");
assert.equal(chosen.air,"triple06");
assert.equal(chosen.wire,"k128");
assert.equal(chosen.wraps,6);
assert.equal(chosen.power,13);
assert.ok(/data-sd-preset="cl-triple-28-6"[^>]*aria-pressed="true"/.test(clRoot.innerHTML));
assert.equal(ui.configFor("klp","explorer").temp,230,"KLP NiFe30/7 preset must remain independent of Dvarw CL");
// Four separate physical units, none silently marked as already mounted.
const physicalAtStart=ui.physicalClState();
assert.equal(physicalAtStart.active,1);
assert.equal(physicalAtStart.units.length,4);
assert.equal(physicalAtStart.storageAvailable,true);
assert.ok(physicalAtStart.units.every(u=>!u.saved),"Fresh units must start unregistered");
assert.ok(clRoot.innerHTML.includes("Cele 4 exemplare Dvarw CL"));
for(const n of [1,2,3,4])assert.ok(clRoot.innerHTML.includes('data-sd-cl-unit="'+n+'"'));
assert.ok(clRoot.innerHTML.includes("preset orientativ"),"No physical installation should be inferred");
const clickUnit=n=>clRoot.trigger("click",{target:{closest:()=>({dataset:{sdClUnit:String(n)}})}});
const clickClAction=key=>clRoot.trigger("click",{target:{closest:()=>({dataset:{[key]:"1"}})}});
// Record physical CL #1 only after explicit confirmation; keep W 13 from prior A/B.
clickClAction("sdClSave");
assert.equal(ui.physicalClState().units[0].status,"Înregistrat");
assert.equal(ui.physicalClState().units[0].saved.air,"triple06");
assert.equal(ui.physicalClState().units[0].saved.wraps,6);
assert.equal(ui.physicalClState().units[0].saved.power,13);
// CL #2 is still unset; initialize independent single-hole/5-wrap profile.
clickUnit(2);
assert.equal(ui.physicalClState().active,2);
assert.equal(ui.physicalClState().units[1].saved,null);
assert.equal(ui.physicalClState().units[1].draft,null);
assert.equal(ui.configFor("dvarwcl","explorer").air,"triple06");
clickSetup("cl-single-28-5");
assert.equal(ui.physicalClState().units[1].saved,null,"Choosing preset is only a draft");
assert.equal(ui.physicalClState().units[1].draft.air,"single12");
assert.equal(ui.physicalClState().units[1].draft.wraps,5);
clickClAction("sdClSave");
assert.equal(ui.physicalClState().units[1].saved.air,"single12");
assert.equal(ui.physicalClState().units[1].saved.wraps,5);
assert.equal(ui.physicalClState().units[0].saved.air,"triple06","Saving CL2 must not overwrite CL1");
// CL #3 gets an independent K1 29/5 build and unsaved power edit that can be reverted.
clickUnit(3);
assert.equal(ui.physicalClState().units[2].saved,null);
clRoot.trigger("change",{target:{dataset:{sdField:"wire"},value:"k129"}});
clRoot.trigger("change",{target:{dataset:{sdField:"wraps"},value:"5"}});
assert.equal(ui.physicalClState().units[2].saved,null);
assert.equal(ui.physicalClState().units[2].draft.wire,"k129");
clickClAction("sdClSave");
const thirdSaved=ui.physicalClState().units[2].saved;
assert.equal(thirdSaved.wire,"k129");
assert.equal(thirdSaved.wraps,5);
clRoot.trigger("change",{target:{dataset:{sdField:"power"},value:"11"}});
assert.equal(ui.physicalClState().units[2].status,"Modificări nesalvate");
assert.equal(ui.physicalClState().units[2].saved.power,thirdSaved.power,"Draft edits must not mutate committed record");
clickClAction("sdClRevert");
assert.equal(ui.physicalClState().units[2].status,"Înregistrat");
assert.equal(ui.configFor("dvarwcl","explorer").power,thirdSaved.power);
// Invalid switching must not mutate selection or another device.
assert.equal(ui.selectPhysicalCl("explorer",0),false);
assert.equal(ui.selectPhysicalCl("explorer",5),false);
assert.equal(ui.selectPhysicalCl("explorer","x"),false);
assert.equal(ui.physicalClState().active,3);
const keepFirstThree=JSON.stringify(ui.physicalClState().units.slice(0,3));
clickUnit(4);
assert.equal(ui.physicalClState().active,4);
assert.equal(ui.physicalClState().units[3].saved,null);
assert.equal(ui.physicalClState().units[3].draft,null);
clickSetup("cl-triple-28-6");
clRoot.trigger("change",{target:{dataset:{sdField:"power"},value:"14"}});
clickClAction("sdClSave");
assert.equal(ui.physicalClState().units[3].saved.power,14);
assert.equal(JSON.stringify(ui.physicalClState().units.slice(0,3)),keepFirstThree);
clickUnit(1);
assert.equal(ui.configFor("dvarwcl","explorer").air,"triple06");
assert.equal(ui.configFor("dvarwcl","explorer").wraps,6);
assert.equal(ui.configFor("dvarwcl","explorer").power,13);
clickUnit(2);
assert.equal(ui.configFor("dvarwcl","explorer").air,"single12");
assert.equal(ui.configFor("dvarwcl","explorer").wraps,5);
assert.equal(ui.configFor("dvarwcl","main").air,"single12","Main and explorer must share CL2 active state");
assert.equal(ui.configFor("klp","explorer").temp,230,"KLP NiFe30/7 preset must not change when switching CLs");
assert.equal(ui.configFor("dvarwfl","explorer").air,"triple06","Dvarw FL must remain separate");
// Ensure all four committed records survive in storage; never leak into generic CL slot.
const persisted=JSON.parse(browserStore.get("rta-cl-physical-units-v1-20261014"));
assert.equal(persisted.schema,1);
assert.equal(persisted.active,1);
assert.equal(persisted.units.length,4);
assert.deepEqual(persisted.units.map(u=>u.saved.air),["triple06","single12","triple06","triple06"]);
assert.equal(persisted.units[2].saved.wire,"k129");
// Drafts survive switching without silently rewriting the committed physical record.
clickUnit(1);
clRoot.trigger("change",{target:{dataset:{sdField:"position"},value:"high"}});
assert.equal(ui.physicalClState().units[0].status,"Modificări nesalvate");
assert.equal(ui.physicalClState().units[0].saved.position,"standard");
clickUnit(2);
clickUnit(1);
assert.equal(ui.configFor("dvarwcl","explorer").position,"high");
assert.equal(ui.physicalClState().units[0].saved.position,"standard");
clickClAction("sdClRevert");
assert.equal(ui.configFor("dvarwcl","explorer").position,"standard");
clickUnit(2);
// Verify fresh app initialization reads independent saved physical records.
// The second context has its own DOM/fit wrapper but shares only the storage payload.
function loadFreshPhysicalUi(storage){
 const n={},get=id=>n[id]??(n[id]=new Node(id));
 const d={getElementById:get,querySelectorAll:()=>[],events:{},
  addEventListener(k,fn){this.events[k]=fn;}};
 const fresh={window:{RTA_CORE:env.window.RTA_CORE,RTA_LIQUIDS:catalog,
   RTA_SENSORY_CORE:api,RTA_BELL_LIQUID_FIT:{...env.window.RTA_BELL_LIQUID_FIT},
   localStorage:storage},document:d,
  Event:class{constructor(type,opts){this.type=type;this.bubbles=opts&&opts.bubbles;}},
  state:{objective:"complete",liquid:null},setObjective:()=>{}};
 vm.createContext(fresh);
 vm.runInContext(fs.readFileSync(path.join(root,"sensory-ui.js"),"utf8"),fresh);
 return fresh.window.RTA_SENSORY_UI;
}
const reopened=loadFreshPhysicalUi(localStorage);
assert.equal(reopened.physicalClState().active,2);
assert.deepEqual(JSON.parse(JSON.stringify(reopened.physicalClState().units.map(u=>u.saved.air))),["triple06","single12","triple06","triple06"]);
assert.equal(reopened.configFor("dvarwcl","explorer").wraps,5);
assert.equal(reopened.configFor("dvarwcl","main").air,"single12");
assert.equal(reopened.physicalClState().units[3].saved.power,14);
const clKey="rta-cl-physical-units-v1-20261014";
const previous={schema:1,active:2,units:persisted.units.slice(0,3)};
previous.units[1].draft.power=11;
let rawCl=JSON.stringify(previous);
const older={getItem:k=>k===clKey?rawCl:null,setItem(k,v){if(k===clKey)rawCl=v;}};
const expanded=loadFreshPhysicalUi(older).physicalClState();
assert.equal(rawCl,JSON.stringify(previous),"Read must not overwrite three-unit records");
assert.equal(expanded.active,3);
assert.equal(expanded.units.length,4);
assert.equal(expanded.units[1].draft.power,11);
assert.equal(expanded.units[1].saved.power,previous.units[1].saved.power);
assert.equal(expanded.units[3].status,"Neînregistrat");
for(const invalid of ["{",JSON.stringify({...previous,schema:2}),JSON.stringify({...previous,units:[...previous.units,null]}),JSON.stringify({...previous,units:[...previous.units,{},{}]})]){
 rawCl=invalid;
 assert.equal(loadFreshPhysicalUi(older).physicalClState().storageAvailable,false);
 assert.equal(rawCl,invalid);
}
const legacyData={dvarwcl:{atom:"dvarwcl",air:"single12",wire:"k128",
 wraps:5,power:14,coilMm:2.5,position:"standard"}};
const legacyStorage={getItem:k=>k==="rta-sensory-dna-choice-20261013"?JSON.stringify(legacyData):null,
 setItem(){}};
const migrated=loadFreshPhysicalUi(legacyStorage).physicalClState();
assert.equal(migrated.units[0].source,"legacy");
assert.equal(migrated.units[0].status,"Import vechi · nesalvat");
assert.equal(migrated.units[0].saved,null,"Legacy generic choice must not be claimed as a verified physical CL");
assert.equal(migrated.units[0].draft.air,"single12");
assert.equal(migrated.units[0].draft.wraps,5);
assert.equal(migrated.units[1].draft,null);
assert.equal(migrated.units[2].draft,null);
const blockedStorage={getItem(){throw new Error("Blocked");},setItem(){throw new Error("Blocked");}};
const blocked=loadFreshPhysicalUi(blockedStorage).physicalClState();
assert.equal(blocked.storageAvailable,false);
assert.equal(blocked.units.length,4,"No storage must not break the configurator");
// Mood Match opens a full CL build as a DRAFT of the active physical unit.
sandbox.setCategory=()=>{};
sandbox.activateLiquid=liquid=>{sandbox.state.liquid=liquid;};
sandbox.chooseAtom=()=>{};
const savedBeforeMood=ui.physicalClState().units[1].saved;
const fromMood={...ui.configFor("dvarwcl","explorer"),air:"triple06",wire:"k128",wraps:6};
assert.equal(ui.applyConfiguration(0,"dvarwcl",fromMood),true);
assert.equal(ui.physicalClState().active,2);
assert.equal(ui.physicalClState().units[1].draft.air,"triple06");
assert.equal(ui.physicalClState().units[1].draft.wraps,6);
assert.equal(ui.physicalClState().units[1].saved.air,savedBeforeMood.air,
 "Mood Match must not confirm a physical build on CL2");
assert.equal(ui.physicalClState().units[0].saved.air,"triple06",
 "Mood Match must not overwrite another physical CL");
assert.equal(ui.physicalClState().units[2].saved.wire,"k129",
 "Mood Match must not overwrite CL3");
assert.equal(ui.revertPhysicalCl("main"),true);
assert.equal(ui.physicalClState().units[1].draft.air,"single12",
 "Revert must restore the last registered CL2 build");
const genericStore=JSON.parse(browserStore.get("rta-sensory-dna-choice-20261013")||"{}");
assert.equal(genericStore.dvarwcl,undefined,"Physical CL records must not overwrite generic legacy config");

const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
for(const token of ["sensoryExplorer","sensoryMain","mode-main","mode-explorer","data/sensory-core.js","sensory-ui.js","sensory-ui.css"])assert.ok(html.includes(token),token+" missing in HTML");
for(const token of ["sensory-ui.css","sensory-ui.js","data/sensory-core.js"])assert.ok(sw.includes(token),token+" missing in offline cache");
console.log("RTA SENSORY DNA PASS: "+atoms.length+" platforms, "+totalVariants+
 " active build variants, 620-liquid full catalog checks, A/B invariants, mobile flow logic and UI smoke.");
