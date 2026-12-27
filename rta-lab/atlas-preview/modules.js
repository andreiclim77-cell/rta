/* Atlas adapters. Canonical engines and personal storage are never rewritten. */
(function(){
"use strict";
const core=window.RTA_SENSORY_CORE,fit=window.RTA_BELL_LIQUID_FIT,api=window.RTA_ATLAS_PREVIEW;
if(!core||!fit||!api)return;
const atoms=window.RTA_ATLAS_COLLECTION.activeAtoms,catalog=window.RTA_LIQUIDS;
// Technical evidence remains on all 16 historical models. Physical ownership is current.
const collection=window.RTA_ATLAS_COLLECTION;
const {historicalInventory,inventory}=collection;
const personal=collection.personal.map(p=>p.key==="byka7plus"?{...p,preferences:window.RTA_PREFERRED_COILS.groups,evidence:"Trei alegeri de sârmă și spire declarate; montajul, diametrul, aerul, puterea, lichidul și evaluarea rămân neprecizate."}:p);
const activeUnits=collection.activeRtaUnits;
const byKey=id=>personal.find(p=>p.key===id);
const platformOptions=()=>[...atoms.map(a=>[a.id,a.short]),...personal.map(p=>[p.key,p.label+' · fișă personală'])];
const compactText=text=>String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
function tilePhoto(id,label){
 const p=window.RTA_ATLAS_LOCAL_PHOTOS?.[id]||window.RTA_ATLAS_PHOTOS?.[id];
 return p?'<img src="'+esc(p.src)+'" alt="'+esc(label)+' · fotografie de produs" loading="lazy" decoding="async">':'<span class="atlas-missing-photo">'+esc(label)+'</span>';
}
function personalCards(query='',category='all',inCatalog=false){
 if(category!=='all')return '';
 const q=compactText(query);
 return personal.filter(p=>compactText([p.label,p.type,p.aliases,p.key].join(' ')).includes(q)).map(p=>
  '<button type="button" class="lab-record-link atom-select-tile" '+(inCatalog&&p.key==='gaia'?'data-boro-owned="'+p.id+'" ':'')+'data-personal-open="'+p.key+'"><span class="atom-select-photo">'+tilePhoto(p.key,p.label)+'</span><b>'+esc(p.label)+(p.key==='gaia'?' · Boro':'')+'</b></button>').join('');
}
function homeGallery(){
 return '<div class="atom-select-grid">'+atoms.map(a=>'<button type="button" class="atom-select-tile" data-k1-open="'+esc(a.id)+'"><span class="atom-select-photo">'+tilePhoto(a.id,a.short)+'</span><b>'+esc(a.short)+'</b></button>').join('')+personal.map(p=>'<button '+(p.key==='gaia'?'id="gaiaQuick" ':'')+'type="button" class="atom-select-tile" data-personal-open="'+esc(p.key)+'"><span class="atom-select-photo">'+tilePhoto(p.key,p.label)+'</span><b>'+esc(p.label)+(p.key==='gaia'?' · Boro':'')+'</b></button>').join('')+'</div>';
}
function inventoryLabel(){
 return collection.activePlatforms+' platforme · '+collection.activeUnits+' atomizoare ('+activeUnits+' RTA și '+collection.activeBoroUnits+' GAIA). Separat, '+collection.mods.dicodesBoro+' moduri Dicodes Boro.';
}
const bellNote=v=>v.bell?' · cameră '+v.bell:'';
function currentPreference(){
 const pair=byKey('gaia').comparison;
 const top=pair.variants.find(v=>v.wire===pair.preferredWire);
 return 'GAIA · K1 '+top.gauge+' GA · '+top.wraps+' spire · Ø'+String(pair.diameterMm).replace('.',',')+' mm'+bellNote(top);
}
function comparePersonal(){
 const test=byKey('gaia').comparison;
 return '<section class="lab-observation" aria-label="Comparație personală GAIA"><span class="eyebrow">TAIFUN GAIA · TEST PERSONAL</span>'+
 '<h2>28 GA sau 29 GA?</h2><p>Kanthal A1 · 6 spire · Ø2,5 mm. Comparație în aceleași condiții.</p>'+
 '<div class="lab-pair">'+test.variants.map(b=>'<article data-personal-build="'+b.wire+'"'+(test.preferredWire===b.wire?' class="lab-preferred"':'')+'><span class="eyebrow">'+esc(b.label)+'</span><h3>K1 '+b.gauge+' GA · '+b.wraps+' spire</h3>'+(b.bell?'<strong>Cameră '+esc(b.bell)+'</strong>':'')+'<p>'+esc(b.styleEvidence)+'</p><small>Tipul spirelor · '+esc(b.spacing)+'</small></article>').join('')+
 '</div><p class="module-note">La 29 GA, camera nu a fost precizată separat. Lichidul exact, pinul, poziția, puterea și boostul rămân de confirmat pentru comparație. TH de corp descrie senzația pe palat. Diferența în gât nu a fost stabilită.</p></section>';
}
const journalKey='rta-personal-journal-v1';
function readJournal(){
 try{
  const rows=JSON.parse(window.localStorage.getItem(journalKey)||'[]');
  if(!Array.isArray(rows)||rows.some(r=>!r||!byKey(r.id)||!Number.isInteger(r.unit)||r.unit<1||r.unit>byKey(r.id).units||['build','liquid','note','date'].some(k=>typeof r[k]!=='string')))return null;
  return rows;
 }catch{return null;}
}
function currentLabel(){return hasLiquid()?[liquid()?.brand,liquid()?.name].filter(Boolean).join(' · '):'';}
function journalRows(id,filter){
 const rows=readJournal();
 if(!rows)return '<p>Jurnalul local este indisponibil. Datele existente au rămas intacte.</p>';
 return rows.filter(r=>(!id||id===r.id)&&(!filter||r.liquid===filter)).reverse().map(r=>
 '<article class="lab-journal-entry"><b>'+esc(byKey(r.id).label)+' #'+r.unit+' · '+esc(r.build)+'</b><small>'+esc(r.date)+' · '+esc(r.liquid||'Lichid neprecizat')+'</small><p>'+esc(r.note)+'</p></article>').join('');
}
function journalForm(p){
 return '<details class="lab-journal"><summary>Adaugă o probă pe un exemplar</summary><form data-lab-record="'+p.key+'">'+
 '<label>Exemplar<select name="unit">'+Array.from({length:p.units},(_,i)=>'<option value="'+(i+1)+'">'+esc(p.label)+' #'+(i+1)+'</option>').join('')+'</select></label>'+
 '<label>Configurație<input name="build" required maxlength="200" placeholder="Sârmă, spire, diametru și aer"></label>'+
 '<label>Lichid<input name="liquid" maxlength="250" value="'+esc(currentLabel())+'" placeholder="Denumire, dacă o cunoști"></label>'+
 '<label>Ce ai observat<textarea name="note" required maxlength="1200" rows="3"></textarea></label>'+
 '<p class="module-note">Înregistrarea rămâne în acest browser. Verifică lichidul selectat înainte de salvare.</p>'+
 '<button type="submit" class="module-link">Salvează proba local</button><p role="status"></p></form></details><div data-personal-history>'+journalRows(p.key)+'</div>';
}
function saveProbe(event){
 const form=event.target.closest('form[data-lab-record]');if(!form)return;event.preventDefault();
 const status=form.querySelector('[role=status]'),rows=readJournal(),p=byKey(form.dataset.labRecord);
 const field=key=>form.elements.namedItem(key).value.trim();
 const unit=Number(field('unit'));
 if(!p||!Number.isInteger(unit)||unit<1||unit>p.units||!field('build')||!field('note')){status.textContent='Completează exemplarul, configurația și observația.';return;}
 try{
  if(!rows)throw Error('journal');
  rows.push({id:p.key,unit,build:field('build'),liquid:field('liquid'),note:field('note'),date:new Date().toLocaleDateString('ro-RO')});
  window.localStorage.setItem(journalKey,JSON.stringify(rows));
 }catch{status.textContent='Proba nu a fost salvată. Verifică stocarea locală a browserului.';return;}
 form.elements.namedItem('note').value='';
 form.closest('.lab-personal').querySelector('[data-personal-history]').innerHTML=journalRows(p.key);
 status.textContent='Probă salvată pe acest dispozitiv.';
}
function personalPanel(kind){
 const section=kind==='wire'||kind==='duel',selected=byKey(state.personalContextId);
 return '<details class="lab-journal" data-lab-panel="'+kind+'"><summary>Fișe personale</summary>'+
 (selected?(selected.comparison?comparePersonal():personalCoilChoices(selected))+
 journalRows(selected.key,kind==='liquid'?currentLabel():''):'')+
 '<div class="lab-pair atom-select-grid">'+personalCards()+'</div></details>';
}
function personalCoilChoices(p){
 if(!p.preferences)return '';
 return '<div class="lab-pair" data-personal-coil-choices="'+esc(p.key)+'">'+p.preferences.map(group=>
 '<article data-personal-tier="'+group.tier+'"><span class="eyebrow">0'+group.tier+' · '+esc(group.label)+'</span><h3>'+esc(group.title)+'</h3>'+
 group.options.map(o=>'<p data-personal-wire="'+esc(o.wire)+'" data-personal-wraps="'+o.wraps+'"><b>'+esc(o.title)+'</b> · '+(o.tcr?'TC · SPACED':'WATT · tip neconfirmat')+'</p>').join('')+'</article>').join('')+
 '</div><p class="module-note">Ordine personală declarată. Nu este dovada unui montaj efectiv. Diametrul, camera, aerul, puterea și poziția nu sunt precizate; fără scor sau simulare preluate de la V11.</p>';
}
function personalDetail(p){
 return '<section class="lab-personal"><span class="eyebrow">'+esc(p.type)+' · '+p.units+' '+(p.units===1?'EXEMPLAR':'EXEMPLARE')+'</span><h2>'+esc(p.label)+'</h2><div class="personal-product-photo">'+api.renderProductPhoto({id:p.key,short:p.label})+'</div><p>'+esc(p.evidence)+'</p>'+
 personalCoilChoices(p)+(p.comparison?comparePersonal()+'<p>'+collection.mods.dicodesBoro+' moduri Dicodes Boro în inventar. Asocierea cu exemplarele GAIA este nespecificată.</p>':'<button type="button" class="module-link" data-k1-open="byka">Deschide separat BY-ka V11 ↗</button>')+
 '<div class="lab-pair"><button type="button" class="module-link" data-lab-go="wire">Wire Lab · probe personale ↗</button><button type="button" class="module-link" data-lab-go="duel">Duel · comparații personale ↗</button></div>'+
 journalForm(p)+'<p class="module-note">Fișă personală fără scor numeric. Clasamentul lichidelor folosește cele '+atoms.length+' profiluri senzoriale validate în motor.</p></section>';
}
const objectives=[['complete','Armonie + palat'],['layers','Stratificare'],['th','Ofensivă + TH'],['tobacco','Tutun în prim-plan'],['body','Corp + densitate'],['smooth','Finețe']];
const state={personalId:null,personalContextId:null,atomChosen:false,atom:'gtr',query:'',category:'all',config:core.defaultConfig('gtr'),objective:'layers',goalLocked:false,liquidsOpen:false,advanced:false,wirePlatformChosen:false,wireChosen:false,wireShowAll:false,wireJourney:{wrapsConfirmed:false,objective:null,family:null,liquidIndex:null}};
const coilText=cfg=>core.coilLabel(cfg);
const stylePreset=(atom,wire,wraps)=>core.coilStylePreference(atom,wire,wraps).defaultSpacing;
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const el=id=>document.getElementById(id);
const liquid=()=>api.currentLiquid();
const atom=id=>window.RTA_CORE.atoms.find(a=>a.id===id); // Historical technical reference remains accessible.
const name=id=>atom(id)?.short||id;
const objectiveLabel=id=>objectives.find(x=>x[0]===id)?.[1]||id;
function patternLabel(id){
 const cfg=id===state.atom?state.config:core.defaultConfig(id);
 const pattern=core.platforms[id].air.find(a=>a.id===cfg.air)?.pattern||core.platforms[id].pattern;
 return {single:'Un jet',dual:'Două canale',multipoint:'Multipunct',aerokon:'AEROKON',hybrid:'Aer hibrid',diverter:'Aer deviat'}[pattern]||pattern;
}
function contextual(id=state.atom){
 if(!core.platforms[id]||!liquid())return null;
 const config=id===state.atom?state.config:core.defaultConfig(id);
 const result=core.analyze(config,liquid(),state.objective);
 const builds=core.preferencePicks(core.rankBuilds(id,liquid(),state.objective,{bell:config.bell,air:config.air,coilMm:config.coilMm,position:config.position}));
 return {atom:atom(id),config,result,builds};
}
function clSnapshot(storage){
 try{
  if(arguments.length===0)storage=window.localStorage;
  const raw=storage?.getItem('rta-cl-physical-units-v1-20261014');
  if(raw==null){
   const units=Array.from({length:core.clCount},()=>({saved:null,draft:null,source:null}));
   const old=JSON.parse(storage?.getItem('rta-sensory-dna-choice-20261013')||'{}');
   if(old.dvarwcl&&typeof old.dvarwcl==='object'){units[0].draft={...old.dvarwcl,atom:'dvarwcl'};units[0].source='legacy';}
   return {available:!!storage,units};
  }
  return {available:true,units:core.readClUnits(JSON.parse(raw))};
 }catch(e){return {available:false,units:[],error:'Stocarea nu este accesibilă sau formatul necesită verificare în configuratorul clasic.'};}
}
function filteredAtoms(query=state.query,category=state.category){
 const q=String(query).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return atoms.filter(a=>{
  const txt=[a.short,a.id==="kprime"?"Kayfun Prime SE K Prime SE kprime se":"",a.airflow?.system,core.platforms[a.id]?.note].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(window.RTA_ATLAS_SEARCH?!window.RTA_ATLAS_SEARCH.matchesText(txt,q):!txt.includes(q))return false;
  if(category==='all')return true;
  return fit.analyze(a,fit.config(a.id).defaultId,catalog).classes.slice(0,2).some(c=>c.name===category);
 });
}
function selectAtom(id){
 if(!atom(id)||!core.platforms[id])return false;
 state.personalId=null;state.personalContextId=null;state.atomChosen=true;
 state.atom=id;state.config=core.defaultConfig(id);state.liquidsOpen=false;return true;
}
function setConfig(changes){
 if(changes.wire){
  const variant=core.variants(state.atom).find(v=>v.wire===changes.wire&&(changes.wraps==null||v.wraps===Number(changes.wraps)));
  if(!variant)return false;
  const preset=core.wireSetup(state.atom,changes.wire,variant.wraps);
  changes={...changes,wraps:variant.wraps,spacing:stylePreset(state.atom,changes.wire,variant.wraps),power:preset.power,temp:preset.temp,
   regime:core.wires[changes.wire].type==="tc"?"tc":"watt",chipset:""};
 }
 if(!changes.wire&&changes.regime&&state.config.wire==="nife30"&&changes.regime!==state.config.regime){
  const preset=core.wireSetup(state.atom,"nife30",state.config.wraps);
  changes={...changes,power:changes.regime==="watt"?core.nife30Watt.power:preset.power,temp:preset.temp,chipset:""};
 }
 if(changes.wraps&&!core.permitted(state.atom,changes.wire||state.config.wire,Number(changes.wraps)))return false;
 if(changes.wraps!=null&&Number(changes.wraps)!==state.config.wraps&&!changes.wire)
  changes={...changes,spacing:stylePreset(state.atom,state.config.wire,changes.wraps)};
 state.config=core.config(state.atom,{...state.config,...changes});state.liquidsOpen=false;return !!state.config;
}
function options(rows,value){return rows.map(([id,label])=>'<option value="'+esc(id)+'"'+(String(id)===String(value)?' selected':'')+'>'+esc(label)+'</option>').join('');}
function select(label,id,rows,value){return '<label>'+esc(label)+'<select id="'+id+'">'+options(rows,value)+'</select></label>';}
function hasLiquid(){return !api.state.fromDemo||!!api.state.freeProfile;}
function workflow(steps){return '<ol class="flow-steps" aria-label="Pașii instrumentului">'+steps.map((s,i)=>'<li><b>'+String(i+1)+'</b><span>'+esc(s)+'</span></li>').join('')+'</ol>';}
function contextBar(){
 const mood=window.RTA_MOOD_MATCH.moods.find(m=>m.id===api.state.mood),moment=window.RTA_MOOD_MATCH.moments.find(m=>m.id===api.state.moment);
 return '<div class="atlas-context"><span>'+esc(hasLiquid()?[liquid()?.brand,liquid()?.name].filter(Boolean).join(' · ')+' · '+objectiveLabel(api.effectiveGoal()):'Niciun lichid ales. Alege din catalog sau din topul potrivirilor.')+'</span><details class="context-settings"><summary>Stare: '+esc(mood?.name)+' · Moment: '+esc(moment?.name)+' · Modifică</summary><div class="module-filters"><label>Starea ta<select data-context-field="mood">'+options(window.RTA_MOOD_MATCH.moods.map(x=>[x.id,x.name]),api.state.mood)+'</select></label><label>Momentul<select data-context-field="moment">'+options(window.RTA_MOOD_MATCH.moments.map(x=>[x.id,x.name]),api.state.moment)+'</select></label></div></details></div>';
}
function heading(kicker,title,description){return '<div class="module-intro"><span class="eyebrow">'+kicker+'</span><h1>'+title+'</h1><p>'+description+'</p></div>';}
function metricPanel(result){
 if(!hasLiquid())return '<p class="module-note choice-needed">Alege un lichid pentru profilul senzorial și buildurile personalizate. Topul de cinci de mai jos poate fi explorat înaintea alegerii.</p>'; 
 return '<div class="atlas-dna">'+core.dimensions.map(d=>{
  if(d.id==='pleasure')return '<div class="dna-row"><span>'+esc(d.title)+'</span><strong>'+esc(result.pleasure||result.personalPreference?.label||'În așteptarea unui A/B')+'</strong><small>Observație sau preferință personală; fără scor predictiv.</small></div>';
  const value=result.dimensions[d.id];
  return '<div class="dna-row"><span>'+esc(d.title)+'</span><strong>'+esc(result.labels[d.id])+'</strong><div class="dna-scale" aria-hidden="true">'+[1,2,3,4,5].map(n=>'<i class="'+(value>=n-.3?'lit':'')+'"></i>').join('')+'</div></div>';
 }).join('')+'<p class="module-note">Model calitativ orientativ. Barele nu sunt măsurători sau procente de plăcere.</p></div>';
}
function method(result){
 if(!hasLiquid())return ''; 
 return '<details class="module-method"><summary>De ce propune această configurație?</summary><p>'+esc(api.evidenceFor(result,liquid()).label)+'</p>'+result.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'<p>'+esc(result.modelWarning)+'</p></details>';
}
function watchPanel(builds){
 if(!hasLiquid())return ''; 
 return '<div class="watchlist"><div class="watch-item"><b>WATCH A / din experiența ta</b><p>'+esc(builds[1]?'Merită comparat '+api.buildString(builds[1])+'. Este o direcție contextuală, nu A/B confirmat pe lichidul ales.':'Nu există altă combinație compatibilă documentată.')+'</p></div><div class="watch-item market"><b>WATCH B / din piață</b><p>'+(window.RTA_ATLAS_MARKET?.watch(liquid())||'Semnal de piață insuficient pentru această configurație. Sursele vor fi legate numai după verificare.')+'</p></div></div>';
}
function storedBuild(raw){
 if(!raw)return 'Niciun montaj declarat';
 const wire=core.wires[raw.wire]?.name||'Material neprecizat',wraps=Number.isFinite(Number(raw.wraps))&&Number(raw.wraps)>0?coilText(core.config('dvarwcl',raw)):'Spire neprecizate',air=core.platforms.dvarwcl.air.find(a=>a.id===raw.air)?.label||'Airflow neprecizat';
 return wire+' · '+wraps+' · '+air;
}
function sameStored(a,b){const keys=[...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].sort();return keys.every(k=>JSON.stringify(a?.[k])===JSON.stringify(b?.[k]));}
function physicalUnits(id){
 if(id==='muted')return '<div class="physical-units"><h3>'+inventory[id]+' exemplare Muted+</h3><p>Repartizarea actuală a inserțiilor este necunoscută. Istoric, la 04.11, trei foloseau 0,8 mm jos și 2×0,8 mm lateral pentru tutun și NET simplu, iar unul folosea 1,2 mm jos și 2×0,6 mm lateral pentru complexe. Testul A/B a comparat airflow-ul și nu dovedește un câștig măsurat pe complexe.</p></div>';
 if(id==='kprime')return '<div class="physical-units"><h3>'+inventory[id]+' Kayfun Prime · minimum '+collection.prime.seMinimum+' SE</h3><p>Două SE adăugate în decembrie. Ediția celorlalte două Prime rămâne neprecizată. Referințele tehnice sunt comune familiei.</p></div>';
 const dvarw=preferredCoils.ids.includes(id)?'<p><b>Preferință personală</b> · K1 28 GA · 6 spire sau 29 GA · 6 spire'+esc("")+'</p>':collection.dvarw.atoms.includes(id)?'<p><b>Preferință personală</b> · '+esc(core.personalSetups(id)[0].title)+'</p>':'';
 if(id!=='dvarwcl')return '<div class="physical-units"><h3>'+inventory[id]+' '+(inventory[id]===1?'exemplar fizic':'exemplare fizice')+'</h3>'+dvarw+'<p>Inventar confirmat. Configurațiile individuale nu sunt presupuse identice sau montate.</p></div>';
 const snapshot=clSnapshot();
 return '<div class="physical-units"><h3>Cele '+inventory[id]+' exemplare Dvarw CL</h3>'+dvarw+(!snapshot.available?'<p role="status">'+esc(snapshot.error||'Stocare indisponibilă')+'</p>':snapshot.units.map((u,i)=>'<div class="unit-row"><b>CL '+(i+1)+'</b><span>'+esc(u.saved?'Înregistrat'+(u.draft&&!sameStored(u.draft,u.saved)?' · modificări nesalvate':''):u.draft?'Proiect nesalvat':'Neînregistrat')+'</span><small>'+esc(storedBuild(u.saved||u.draft))+'</small></div>').join(''))+'<p>Fișele sunt citite din același browser, fără rescriere. Montajele declarate sunt păstrate separat pentru fiecare exemplar; explorarea de aici nu le rescrie.</p></div>';
}
function catalogCards(){
 const rows=filteredAtoms();
 const q=String(state.query).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const extra=personalCards(q,state.category,true);
 return '<div class="atlas-catalog atom-select-grid">'+rows.map(a=>'<button type="button" class="platform-tile atom-select-tile'+(a.id===state.atom&&state.atomChosen?' selected':'')+'" data-platform="'+a.id+'" aria-pressed="'+(a.id===state.atom&&state.atomChosen)+'"><span class="platform-photo atom-select-photo">'+tilePhoto(a.id,a.short)+'</span><strong>'+esc(a.short)+'</strong></button>').join('')+'</div><div class="lab-pair atom-select-grid">'+extra+'</div>'+((rows.length||extra)?'':'<p>Nu există platforme care corespund filtrului.</p>');
}
function renderCatalog(){const host=el('atlasCatalog');if(host)host.innerHTML=catalogCards();}
function topLiquids(prefix){
 const rows=window.RTA_ATLAS_SEARCH.top(state.config,state.objective);
 return '<section class="module-section top-liquid-section" id="'+prefix+'TopLiquids"><span class="eyebrow">DIN CELE '+catalog.length+' REPERE</span><h2>Primele 5 lichide pentru acest build.</h2><p class="module-note">'+esc(name(state.atom)+' · '+core.wires[state.config.wire].name+' · '+objectiveLabel(state.objective))+'. Recalculate pentru configurația afișată. În top intră doar produsele cu profil suficient documentat; potrivirea rămâne estimată din model.</p><ol class="top-liquid-list">'+rows.map((r,i)=>'<li><button type="button" data-context-liquid="'+r.index+'"><span class="top-liquid-rank">0'+(i+1)+'</span><span><b>'+esc(window.RTA_ATLAS_SEARCH.label(r.liquid))+'</b><small>'+esc(r.liquid.class+' · '+r.liquid.profile)+'</small></span></button></li>').join('')+'</ol></section>';
}

function compatibleWireAtoms(wire){return atoms.filter(a=>core.variants(a.id).some(v=>v.wire===wire));}
function wireConfig(id,wire){
 if(id===state.atom&&wire===state.config.wire)return {...state.config};
 const base=id===state.atom?state.config:core.defaultConfig(id);
 if(!base||!core.wires[wire])return null;
 const variants=core.variants(id).filter(v=>v.wire===wire);
 const v=(wire==='nife30'?variants.find(v=>v.wraps===7):
   (preferredCoils.applies(id,wire)||(id==='415'&&wire==='k128'))?variants.find(v=>v.wraps===6):
   variants.find(v=>v.wraps===base.wraps))||variants[0];
 if(!v)return null;
 // A material change chooses that material's own regime. WATT must not leak
 // from Kanthal to NiFe30. A move to another atomizer with the same material
 // may preserve the explicitly chosen NiFe30 WATT regime and chipset.
 const preserve=wire===state.config.wire;
 const preferred=core.wires[wire].type==='tc'?'tc':'watt';
 const regime=preserve&&core.allowedRegimes(wire).includes(state.config.regime)?state.config.regime:preferred;
 const chipset=preserve&&wire==='nife30'&&regime==='watt'?state.config.chipset:'';
 const settings=core.wireSetup(id,wire,v.wraps);
 const power=wire==='nife30'&&regime==='watt'?core.nife30Watt.power:settings.power;
 return core.config(id,{...base,...v,spacing:stylePreset(id,wire,v.wraps),...settings,regime,chipset,power});
}
function wireIdentity(wire){const w=core.wires[wire];return w.type==='tc'?(wire==='nife30'?'NiFe30 TCR320/7 SPACED · preset global, /6 SPACED doar istoric; TC sau alternativ WATT 12 W pe Dicodes, YiHi, ARC1, DNA.':'NiFe52 TCR310/6 SPACED · TC, preset global.'):w.type==='clapton'?'Clapton 2×30+38 · regim WATT în configurațiile Lab.':'Fir rotund · Ø '+String(w.diameter).replace('.',',')+' mm · regim WATT.';}
function liquidButtons(cfg){return window.RTA_ATLAS_SEARCH.top(cfg,state.objective).map((r,i)=>'<button type="button" data-journey-liquid="'+r.index+'" data-journey-wire="'+cfg.wire+'" data-journey-atom="'+cfg.atom+'"><span>0'+(i+1)+'</span><b>'+esc(window.RTA_ATLAS_SEARCH.label(r.liquid))+'</b><small>'+esc(r.liquid.class)+'</small></button>').join('');}

/* The platform's own confirmed personal choices come first; remaining materials
 * are computed from the existing engine for the current atomizer/goal/context.
 * Distinct wires mean distinct physical materials, including both NiFe alloys. */
const preferredCoils=window.RTA_PREFERRED_COILS;
const taifunLeads=preferredCoils.groups.slice(0,2).flatMap(g=>g.options.map(o=>[o.wire,o.wraps]));
const PERSONAL_LEADS=Object.freeze({
 "415":[["nife30",7],["nife52",6],["k128",6]],
 ...Object.fromEntries(preferredCoils.ids.map(id=>[id,taifunLeads])),
 kprime:[["nife30",7],["nife52",6],["k129",5]],
 asylum:[["k128",6,undefined,"flat"]],kv3:[["k128",6],["k129",6]]
});
const PLATFORM_TECHNICAL_LEADS=Object.freeze({
 dvarwfl:[["ssclap",5,"single12"]] // dedicated specialist pairing, not a controlled personal A/B.
});
function collectLeads(id,limit){
 const base=id===state.atom?state.config:core.defaultConfig(id),out=[],used=new Set();
 if(!base)return [];
 function add(wire,wraps,air,source,bell){
  if(out.length>=limit||!core.wires[wire]||used.has(wire)||!core.permitted(id,wire,wraps))return;
  const cfg=core.config(id,{...base,wire,wraps,regime:core.wires[wire].type==="tc"?"tc":"watt",chipset:"",spacing:stylePreset(id,wire,wraps),air:air||base.air,bell:bell||base.bell,...core.wireSetup(id,wire,wraps)});
  if(cfg.wire!==wire||cfg.wraps!==wraps)return;
  used.add(wire);out.push({config:cfg,source});
 }
 for(const [wire,wraps,air,bell] of PERSONAL_LEADS[id]||[])add(wire,wraps,air,"personal",bell);
 for(const [wire,wraps,air] of PLATFORM_TECHNICAL_LEADS[id]||[])add(wire,wraps,air,"model");
 const profile=hasLiquid()?liquid():{name:"Profil tehnic neutru",class:"Tutun simplu",tags:[]};
 for(const item of core.rankBuilds(id,profile,hasLiquid()?state.objective:"complete",{
  bell:base.bell,air:base.air,coilMm:base.coilMm,position:base.position
 })){
  if(out.length>=limit)break;
  add(item.config.wire,item.config.wraps,null,"model");
 }
 return out;
}
function buildLeads(id=state.atom){return collectLeads(id,preferredCoils.ids.includes(id)?4:3);}
// Three personal positions, both members accessible from each position.
// Other platforms keep their existing non-K1 entries after the geometry pair.
const LEGACY_K1_WIRES=Object.freeze(['k128','k129','k1clap']);
function remainingBuildLeads(id=state.atom){
 if(!preferredCoils.ids.includes(id))return buildLeads(id).filter(({config})=>!LEGACY_K1_WIRES.includes(config.wire));
 const base=id===state.atom?state.config:core.defaultConfig(id);
 return preferredCoils.groups.slice(1).map(group=>{
  const options=group.options.map(({wire,wraps,tcr,title})=>{
   const config=core.config(id,{...base,wire,wraps,coilMm:2.5,air:preferredCoils.presets[id].air,
    regime:tcr?"tc":"watt",chipset:"",spacing:preferredCoils.presetSpacing(id,wire,wraps),...core.wireSetup(id,wire,wraps)});
   if(preferredCoils.tier(config)!==group.tier)throw new Error("Invalid personal preset "+id+" "+wire);
   return {config,title,source:"personal"};
  });
  return {config:options[0].config,source:"personal",group,options};
 });
}
function geometryVariant(id=state.atom,gauge){
 const hint=window.RTA_K1_GEOMETRY?.byId?.[id];
 if(!hint||hint.unmodeled||!core.platforms[id])return null;
 const variant=hint.variants?.find(row=>row.gauge===gauge);
 if(!variant)return null;
 const wire=gauge===28?'k128':'k129';
 if(!core.permitted(id,wire,variant.wraps))return null;
 const base=id===state.atom?state.config:core.defaultConfig(id);
 const air=core.platforms[id].air.some(row=>row.id===hint.air)?hint.air:base.air;
 const config=core.config(id,{...base,wire,wraps:variant.wraps,air,coilMm:hint.diameterMm,
  ...core.wireSetup(id,wire,variant.wraps),spacing:variant.spacing,regime:'watt',chipset:''});
 if(config.wire!==wire||config.wraps!==variant.wraps||config.coilMm!==2.5||config.air!==air||config.spacing!==variant.spacing)return null;
 return {config,source:'geometry',hint,gauge,styleEvidence:variant.styleEvidence};
}
function geometryFirst(id=state.atom){
 const hint=window.RTA_K1_GEOMETRY?.byId?.[id];
 return hint?geometryVariant(id,hint.gauge):null;
}
function geometryPair(id=state.atom){
 const hint=window.RTA_K1_GEOMETRY?.byId?.[id];
 if(!hint||hint.unmodeled)return [];
 const pair=[28,29].map(gauge=>geometryVariant(id,gauge));
 return pair.every(Boolean)?pair:[];
}
function fourBuildLeads(id=state.atom){
 const physical=geometryFirst(id);
 return physical?[physical,...remainingBuildLeads(id)]:buildLeads(id);
}
function shortBuild(config){
 const wire={k128:'K1 28 GA',k129:'K1 29 GA',nife30:'NiFe30',nife52:'NiFe52',k1clap:'K1 Clapton',ssclap:'SS Clapton'}[config.wire]||core.wires[config.wire]?.name||config.wire;
 const spacing=core.coilStyleLabel(config);
 const status=spacing.startsWith('contact sau spaced')?'CONTACT / SPACED?':spacing.startsWith('tip ')?'tip NECONFIRMAT':spacing.toUpperCase();
 return wire+' / '+config.wraps+' sp. · '+status;
}
function geometryOverview(){
 const rows=window.RTA_K1_GEOMETRY?.rows||[];
 if(!rows.length)return '<p class="module-note">Registrul K1 nu este încărcat; buildurile anterioare rămân disponibile.</p>';
 const td=(value,pos)=>'<td data-label="'+pos+'">'+value+'</td>';
 return '<div class="k1-table-legend"><span>01 · K1 28 GA + K1 29 GA</span><span>Cele 13 platforme cu preferințe actualizate · 02 NiFe în TC · 03 K1 cu 5 spire</span><span>Numărul de poziții diferă după atomizor · Ø2,5 mm la 01</span></div>'+
 '<div class="k1-table-wrap" tabindex="0" role="region" aria-label="Configurații adaptate fiecărui atomizor: poziția 01 cu ambele K1 și alternativele platformei">'+
 '<table class="k1-reference-table"><thead><tr><th scope="col">Platforma</th><th scope="col">01 · K1 28 + 29 GA</th><th scope="col">Următoarele alegeri</th></tr></thead><tbody>'+rows.map(row=>{
  const record=byKey(row.id);
  const old=record?[]:remainingBuildLeads(row.id);
  const pair=record?[]:geometryPair(row.id);
  const name='<button type="button" class="k1-row-open" '+(record?'data-personal-open':'data-k1-open')+'="'+esc(row.id)+'">'+esc(row.name)+' <span aria-hidden="true">↗</span></button>';
  const details='<small>×'+(record?.units||inventory[row.id])+' · '+esc(record?row.status:'Airflow: '+(core.platforms[row.id].air.find(a=>a.id===pair[0]?.config.air)?.label||'neprecizat'))+'</small>';
  const firstText=row.preferences?'<div class="k1-table-pair">'+row.preferences[0].options.map(o=>'<strong>'+esc(o.title)+'</strong><small>WATT · tip și Ø neconfirmate</small>').join('')+'</div><small>Prima alegere personală · două grosimi la egalitate</small>':row.variants.length?'<div class="k1-table-pair">'+row.variants.map(v=>'<strong>K1 '+v.gauge+' GA / '+v.wraps+' sp. · '+v.spacing.toUpperCase()+' · Ø2,5'+esc(bellNote(v))+'</strong><small>'+esc((v.label?v.label+' · ':'')+v.styleEvidence)+'</small>').join('')+'</div><small>'+esc(record?'Comparație personală GAIA':row.personalFirst?'Prima alegere personală · două grosimi la egalitate':'Două configurații tehnice separate, fără A/B personal dedus')+'</small>':'Configurație necomunicată. Fișă distinctă de V11.';
  const remaining=row.preferences?row.preferences.slice(1).map(group=>'<div class="k1-remaining-item"><span class="k1-position-num">0'+group.tier+'</span><div>'+group.options.map(o=>'<strong>'+esc(o.title)+'</strong>').join('')+'<small>'+esc(group.label)+' · '+(group.tier===2?'TC · SPACED':'WATT · tip neconfirmat')+'</small></div></div>').join(''):old.map((lead,i)=>'<div class="k1-remaining-item"><span class="k1-position-num">'+String(i+2).padStart(2,'0')+'</span><div>'+
   (lead.options?lead.options.map(o=>'<strong>'+esc(o.title)+' · '+esc(o.config.spacing.toUpperCase())+'</strong>').join('')+'<small>'+esc(lead.group.label)+' · '+(lead.group.tier===2?'TC':'WATT')+'</small>':
    '<strong>'+esc(shortBuild(lead.config))+'</strong><small>'+(lead.source==='personal'?'Preferință personală':'Propunere anterioară')+'</small>')+'</div></div>').join('');
  const after=remaining?'<div class="k1-table-remaining">'+remaining+'</div>':'<span class="k1-empty">Fără alte configurații non-K1 înregistrate</span>';
  return '<tr class="'+(row.unmodeled?'k1-unmodeled':'')+'"><th scope="row">'+name+details+'</th>'+td(firstText,'01 · K1 dublu')+td(after,'02+ · Alternative')+'</tr>';
 }).join('')+'</tbody></table></div>'+
 '<details class="k1-triangulation"><summary>Cum interpretăm triangularea tehnică, personală și senzorială?</summary><p><b>1. Geometrie:</b> #01 cuprinde două variante independente, K1 28 GA și K1 29 GA, cu spire adecvate camerei și jeturilor la Ø2,5 mm. <b>2. Practică:</b> pe cele 13 platforme cu preferințe actualizate, 02 cuprinde ambele variante NiFe în TC, iar 03 ambele grosimi K1 cu 5 spire. Pe celelalte platforme urmează variantele fără K1, în ordinea păstrată. Istoricul complet rămâne separat în Wire Lab. <b>3. Context:</b> graficul compară numai configurațiile afișate, în același lichid și obiectiv; scorurile sunt modelate, nu procente măsurate de gust. În caz de conflict, experiența practică explicită rămâne distinctă de ipoteză, până la un A/B controlat.</p><p>GAIA are două probe personale în poziția 01. BY-ka V7+ are trei alegeri declarate, fără probă comparativă încă. Ambele apar în inventar, fără simulare sau scor dedus.</p></details>';
}
function buildFacts(config){
 const w=core.wires[config.wire],a=core.platforms[config.atom].air.find(x=>x.id===config.air);
 const bell=fit.config(config.atom)?.bells?.find(x=>x.id===config.bell);
 const energy=core.modeFor(config)==="tc"?"TC "+config.temp+"°C (setare) · plafon "+config.power+" W":"WATT "+config.power+" W"+(config.wire==="nife30"&&config.chipset?" · "+core.nife30Watt.chipsets[config.chipset]:"");
 const facts=[["Coil",coilText(config)+" · Ø"+String(config.coilMm).replace(".",",")+" mm"],
  ["Insert / aer",a?.label||"Necunoscut"],["Clopot",bell?.name||"Original"],
  ["Regim",energy],["Poziție",{low:"Jos",standard:"Standard",high:"Sus"}[config.position]||"Standard"]];
 return '<dl class="material-build-facts">'+facts.map(([key,val])=>
  '<div><dt>'+esc(key)+'</dt><dd>'+esc(val)+'</dd></div>').join("")+"</dl>";
}
function geometryPairCard(pair,profile){
 if(pair.length!==2)return '';
 const variants=pair.map(({config,gauge,styleEvidence})=>{
  const w=core.wires[config.wire],r=hasLiquid()?core.analyze(config,profile,state.objective):null;
  return '<section class="k1-dual-variant" data-geometry-ga="'+gauge+'" data-build-air="'+esc(config.air)+'" data-build-wire="'+esc(config.wire)+'" data-build-wraps="'+config.wraps+'">'+
   '<span class="eyebrow">01'+(gauge===28?'A':'B')+' · '+gauge+' GA · '+config.spacing.toUpperCase()+'</span><h4>'+esc(w.name)+' · '+config.wraps+' spire · '+config.spacing.toUpperCase()+'</h4>'+
   '<div class="material-schematic">'+api.renderCoil(config)+'</div>'+buildFacts(config)+
    '<p class="module-note"><b>Tipul spirelor:</b> '+esc(config.spacing.toUpperCase())+' · '+esc(styleEvidence)+'</p>'+
   (r?'<p>'+esc(api.vapeDescription(r,profile))+'</p><p class="module-note"><b>Accent:</b> '+esc(r.advantages.slice(0,2).join(' · '))+' · <b>Compromis:</b> '+esc(r.tradeoffs[0]||'Verifică practic')+'</p>':'<p class="module-note">Alege un lichid pentru comparația estimată. Parametrii simulatorului nu confirmă un montaj fizic.</p>')+
   '<button type="button" class="module-link" data-atlas-build="'+esc(encodeURIComponent(JSON.stringify(config)))+'">Deschide K1 '+gauge+' GA exact în Wire Lab ↗</button>'+
   '<details class="wire-liquid-links"><summary>5 lichide potrivite cu K1 '+gauge+' GA</summary><div class="journey-liquid-list">'+liquidButtons(config)+'</div><p class="module-note">Potriviri calculate din cele '+catalog.length+' lichide, nu A/B personal.</p></details></section>';
 }).join('');
 return '<article class="material-path k1-dual-card" data-build-wire="k128+k129" data-build-air="'+esc(pair[0].config.air)+'">'+
  '<span class="eyebrow">01 · '+(pair[0].hint.personalFirst?'PRIMA ALEGERE PERSONALĂ · 6 SPIRE':'NOU · DOUĂ IPOTEZE K1')+' · WATT</span><h3>Kanthal A1 — 28 GA și 29 GA</h3>'+
  '<p class="module-note">Aceeași poziție 01, două configurații complete pe Ø2,5 mm; '+esc(pair[0].hint.why)+' Nu afirmăm că una câștigă fără A/B izolat.</p>'+
  '<div class="k1-dual-variants">'+variants+'</div></article>';
}
function preferredPairCard({group,options},profile){
 const tc=group.tier===2;
 return '<article class="material-path k1-dual-card" data-tier="'+group.tier+'" data-build-wire="'+options.map(o=>o.config.wire).join('+')+'">'+
  '<span class="eyebrow">0'+group.tier+' · '+esc(group.label.toUpperCase())+' · '+(tc?'TC':'WATT')+'</span><h3>'+esc(group.title)+'</h3>'+
  '<p class="module-note">'+(tc?'Fiecare aliaj are propriul TCR și propriul număr de spire.':'Ambele grosimi au 5 spire. Tipul spirelor este indicat pe fiecare variantă.')+'</p>'+
  '<div class="k1-dual-variants">'+options.map(({config,title},i)=>{
   const result=hasLiquid()?core.analyze(config,profile,state.objective):null;
   return '<section class="k1-dual-variant" data-build-wire="'+esc(config.wire)+'" data-build-wraps="'+config.wraps+'" data-build-air="'+esc(config.air)+'">'+
    '<span class="eyebrow">0'+group.tier+(i?'B':'A')+' · '+esc(config.spacing.toUpperCase())+'</span><h4>'+esc(title)+'</h4>'+
    '<div class="material-schematic">'+api.renderCoil(config)+'</div>'+buildFacts(config)+
    (result?'<p>'+esc(api.vapeDescription(result,profile))+'</p><p class="module-note"><b>Accent</b> · '+esc(result.advantages.slice(0,2).join(' · '))+' · <b>Compromis</b> · '+esc(result.tradeoffs[0]||'Verifică practic')+'</p>':'')+
    '<button type="button" class="module-link" data-atlas-build="'+esc(encodeURIComponent(JSON.stringify(config)))+'">Deschide '+esc(title)+' în Wire Lab ↗</button>'+
    '<details class="wire-liquid-links"><summary>5 lichide potrivite cu acest build</summary><div class="journey-liquid-list">'+liquidButtons(config)+'</div></details></section>';
  }).join('')+'</div></article>';
}
function materialPaths(){
 const leads=fourBuildLeads(),pair=geometryPair(),chosen=state.config,profile=liquid();
 const compared=pair.length===2?[...pair,...leads.slice(1).flatMap(lead=>lead.options||[lead])]:leads;
 const isCurrent=compared.some(({config})=>["wire","wraps","spacing","air","bell","coilMm","position","power","temp","regime","chipset"].every(k=>config[k]===chosen[k]));
 return '<section class="module-section material-paths" id="atlasBuilds">'+
 '<span class="eyebrow">GEOMETRIE + PREFERINȚE / CONSTRUCȚII COMPLETE</span><h2>'+(pair[0]?.hint.personalFirst?'Trei alegeri personale. Două variante la fiecare.':pair.length===2?leads.length+' poziții: 01 cu K1 28 și 29 GA, apoi '+(leads.length-1)+' fără K1.':'Buildurile istorice ale platformei.')+'</h2>'+
 '<p class="module-note">'+(pair[0]?.hint.personalFirst?preferredCoils.note:pair.length===2?'01 = DOUĂ ipoteze K1 (28 GA + 29 GA) după cameră și airflow, ambele Ø2,5 mm. După 01 rămân numai configurațiile istorice fără K1 (inclusiv fără K1 Clapton), păstrate în ordinea lor și renumerotate consecutiv.':'Această platformă istorică nu are o ipoteză K1 nouă.')+' Preferințele personale și propunerile anterioare sunt etichetate distinct; istoricul tehnic complet rămâne disponibil în Wire Lab. Puterile W/TC rămân preseturi orientative în lipsa măsurătorilor.</p>'+
 '<div class="material-path-grid">'+leads.map(({config,source},i)=>{
  if(source==='geometry'&&pair.length===2)return geometryPairCard(pair,profile);
  if(leads[i].options)return preferredPairCard(leads[i],profile);
  const r=core.analyze(config,profile,state.objective),w=core.wires[config.wire];
  return '<article class="material-path" data-build-wire="'+esc(config.wire)+'" data-build-wraps="'+config.wraps+'" data-build-air="'+esc(config.air)+'">'+
  '<span class="eyebrow">0'+(i+1)+' · '+(source==='geometry'?'NOU · IPOTEZĂ GEOMETRICĂ':source==="personal"&&state.atom==='asylum'?"PREFERINȚĂ PERSONALĂ DE COIL/CLOPOT · PIN NECONFIRMAT":source==="personal"?"PREFERINȚĂ PERSONALĂ":"PROPUNERE TEHNICĂ ANTERIOARĂ")+' · '+esc(w.mode)+'</span>'+
  '<h3>'+esc(w.name)+'</h3><div class="material-schematic">'+api.renderCoil(config)+'</div>'+
  buildFacts(config)+
  '<p class="module-note">'+esc(source==='geometry'?window.RTA_K1_GEOMETRY.byId[config.atom].why+' Nu este un A/B efectuat sau un build montat confirmat.':source==="personal"?"Montaj sau prioritate declarată de tine; detaliile A/B și limitele probelor rămân în fișa tehnică.":"Alegere estimată din modelul platformei și obiectiv; nu un A/B efectuat de tine.")+'</p>'+
  (hasLiquid()?'<p>'+esc(api.vapeDescription(r,profile))+'</p><p class="module-note"><b>Accent:</b> '+esc(r.advantages.slice(0,2).join(" · "))+' · <b>Compromis:</b> '+esc(r.tradeoffs[0]||"Verifică practic")+'</p>':'<p class="module-note">Alege un lichid doar pentru evaluarea senzorială; configurația completă este deja afișată.</p>')+
  '<button type="button" class="module-link" data-atlas-build="'+esc(encodeURIComponent(JSON.stringify(config)))+'">Deschide buildul exact în Wire Lab ↗</button>'+
  '<details class="wire-liquid-links"><summary>5 lichide potrivite cu acest build</summary><div class="journey-liquid-list">'+liquidButtons(config)+'</div><p class="module-note">Potriviri calculate dintre cele '+catalog.length+' de lichide; nu teste personale.</p></details></article>';
 }).join("")+'</div>'+
 (!isCurrent?'<div class="material-current"><strong>Configurația ta selectată, în afara celor '+compared.length+' variante</strong>'+buildFacts(chosen)+'<button type="button" class="module-link" data-atlas-build="'+esc(encodeURIComponent(JSON.stringify(chosen)))+'">Deschide configurația selectată ↗</button></div>':'')+
 (hasLiquid()?api.comparisonGraphic(compared.map(({config},i)=>({label:(pair[0]?.hint.personalFirst?'0'+preferredCoils.tier(config)+(i%2?'B':'A'):pair.length===2&&i<2?'01'+(i===0?'A':'B'):'0'+(i+1-(pair.length===2?1:0)))+' · '+core.wires[config.wire].name+" / "+coilText(config),result:core.analyze(config,profile,state.objective)})),"Triangulare contextuală · același lichid, "+compared.length+" configurații în "+leads.length+" poziții"):"")+
 '<p class="module-note">Alte materiale, spire, inserturi și alternative validate sunt disponibile în Wire Lab, fără rescrierea fișelor unităților fizice.</p></section>';
}

/* Canonical personal wire references are descriptive preferences, NOT a claim
 * that the same coil is installed in all physical atomizer units. */
const taifunReferences=wire=>preferredCoils.groups.flatMap(g=>g.options.filter(o=>o.wire===wire)
 .flatMap(o=>preferredCoils.ids.map(id=>[id,o.wraps,preferredCoils.presets[id].name+" · "+o.title+" · "+g.label.toLowerCase()])));
const WIRE_REFERENCE=Object.freeze({
 nife30:[...taifunReferences("nife30"),["415",7,"415 Cool · prima alegere"],["kprime",7,"Kayfun Prime"],["muted",6,"Muted+ · Arcana DNA60C · istoric"],["klp",6,"KLP · DNA 220°C · istoric"]],
 nife52:[...taifunReferences("nife52"),["415",6,"415 Cool · prima alegere"],["kprime",6,"Kayfun Prime"]],
 k128:[...taifunReferences("k128"),["415",6,"415 Cool · a doua alegere"],["kv3",6,"Kayfun Mini V3"]],
 k129:[...taifunReferences("k129"),["kprime",5,"K Prime · 29/5 CONTACT sau SPACED · neales"],["kprime",6,"K Prime · 29/6 CONTACT sau SPACED · neales"],["kv3",6,"Kayfun Mini V3 · istoric"]],
 k1clap:[["415",5,"415 Cool · Clapton specialist"]],
 ssclap:[["dvarwfl",5,"Dvarw FL · specialist tehnic"]]
});
function wireSavedBuilds(wire){
 const rows=(WIRE_REFERENCE[wire]||[]).map(([id,wraps,label])=>{
  if(!core.permitted(id,wire,wraps))return null;
  const settings=core.wireSetup(id,wire,wraps);
  const config=core.config(id,{wire,wraps,...settings,regime:core.wires[wire].type==="tc"?"tc":"watt",
   ...(wire==="ssclap"&&id==="dvarwfl"?{air:"single12"}:{})});
  const sold=id==="415"||id==="kv3";
  return {config,label:label+(sold?" · ISTORIC, VÂNDUT":""),origin:sold||(wire==="nife30"&&wraps===6)?"historical":wire==="ssclap"?"model":"reference"};
 }).filter(Boolean);
 const snap=clSnapshot();
 if(snap.available)snap.units.forEach((unit,i)=>{
  const saved=unit.saved;
  if(!saved||saved.wire!==wire||!core.permitted("dvarwcl",wire,saved.wraps))return;
  rows.unshift({config:{...saved,atom:"dvarwcl"},label:"Dvarw CL "+(i+1)+" · setup local salvat",origin:"local"});
 });
 return rows.sort((a,b)=>(a.origin==="historical")-(b.origin==="historical"));
}
function wirePalette(){
 const selected=state.wireChosen?state.config.wire:null;
 const klpAB=core.personalABCases?.find(x=>x.id==="klp-k1-20261031-80-20");
 const mutedAB=core.personalABCases?.find(x=>x.id==="muted-triple-air-20261104");
 const mutedABNote=mutedAB?'<aside class="wire-ab-case" aria-label="Muted+ · A/B airflow 04.11"><h3>Muted+ · A/B Triple Air: 0,8 jos + 2×0,8 laterale</h3>'+
  '<p class="module-note">Față de 1,2 jos + 2×0,6 laterale: <b>dulceață ≈−20%</b>, <b>TH pe palat ≈+20%</b>, TH în gât și ofensivă neschimbate; tutun și note individuale mai evidente, vapor mai compact și tragere ușor mai strânsă. Procente subiective.</p>'+
  '<p class="module-note">La 04.11, trei exemplare aveau profilul nou pentru tutun / NET simplu, iar unul avea profilul vechi pentru complexe. Repartizarea celor două rămase este necunoscută. Testul nu confirmă superioritatea profilului vechi pe complexe. Detalii și incertitudini în arhiva A/B.</p></aside>':'';
 const klpABNote=klpAB?'<aside class="wire-ab-case" aria-label="KLP · A/B practic 31.10"><h3>KLP · A/B practic 31.10: 29 GA / 6 preferat la 13 W, Aerokon 1 mm, trabuc 80% / cireșe 20%</h3>'+
  '<p class="module-note"><b>29/6:</b> TH direct ≈+10%, trabuc ≈+10%, separare și bogăție superioare, preferat per ansamblu. '+
  '<b>28/5:</b> ofensivă ≈+10%, prim vapor ≈+10% mai prompt perceput, densitate ≈+10%. '+
  'Fără procente pentru separare, bogăție și preferință; diferențele sunt subiective, nu instrumentale.</p>'+
  '<p class="module-note">Istoric, în alt test (12–13.10), 28/5 era preferat; rezultatele nu se înlocuiesc universal. '+
  'Ø2,5 mm este preset neconfirmat; poziția, bumbacul, repetările și varianta KLP nu sunt reconfirmate. '+
  'Lichidul 80/20 este un reper personal în V10, nu produs comercial în catalogul Atlas 700. Configurațiile generale și clasamentele rămân neschimbate.</p></aside>':'';
 const cards=Object.entries(core.wires).map(([id,w])=>{
  const examples=wireSavedBuilds(id),config=examples[0]?.config||core.config("gtr",{wire:id});
  return '<button type="button" class="wire-family-card wire-build-entry'+(selected===id?' is-selected':'')+'" data-wire-family="'+id+'" aria-pressed="'+(selected===id)+'">'+
  '<span class="eyebrow">'+esc(w.mode)+' · '+(id==="nife30"?"TCR 320":id==="nife52"?"TCR 310":"GEOMETRIE")+'</span>'+
  '<b>'+esc(w.name)+'</b>'+
  '<span class="wire-card-coil"><span class="wire-card-coil-visual">'+api.renderCoil(config)+'</span>'+
  '<strong>'+esc(coilText(config))+'</strong><small>Ø'+String(config.coilMm).replace(".",",")+' mm · preset</small></span>'+
  (state.wirePlatformChosen?'<span class="wire-card-note">'+esc(wireIdentity(id))+'</span>':'')+
  '<span class="wire-card-preferences"><strong>'+(id==="ssclap"?"Pereche tehnică din Lab":"Builduri curente și repere istorice")+'</strong>'+
  (byKey('gaia').comparison.variants.filter(v=>v.wire===id).map(v=>'<span class="lab-wire-ref">GAIA · '+v.gauge+' GA / '+v.wraps+' spire · Ø2,5'+esc(bellNote(v))+' · '+esc(v.label)+'</span>').join(''))+
  (byKey('byka7plus').preferences||[]).flatMap(g=>g.options.filter(o=>o.wire===id).map(o=>'<span class="lab-wire-ref" data-v7-wire="'+esc(o.wire)+'">BY-ka V7+ · '+esc(o.title)+' · '+esc(g.label)+' · fișă personală, montaj neconfirmat</span>')).join('')+
  examples.map(x=>'<span class="wire-saved-build'+(x.origin==="model"?' is-model':'')+'">'+
   esc(x.label)+' · '+esc(coilText(x.config))+(x.origin==="local"?" · LOCAL":"")+'</span>').join('')+
  '</span><span class="wire-card-action">'+(selected===id?"SELECTAT · modifică mai jos":"Alege această sârmă ↗")+'</span></button>';
 }).join("");
 const html='<section class="wire-library'+(state.wirePlatformChosen?' is-atom-selected':'')+'" id="wireLibrary"><div class="wire-library-head">'+
  '<span class="eyebrow">RTA LAB / ULTIMELE PREFERINȚE</span>'+
  '<h2>Toate sârmele, coilurile și buildurile tale.</h2>'+
  '<p>Toate cele șase materiale sunt vizibile înainte de alegere. Preseturile TC sunt NiFe30 Dicodes 7 SPACED și NiFe52 Zivipf 6 SPACED. Muted+ 6 SPACED cu NiFe30 rămâne în istoricul testelor. Schemele nu sunt fotografii ale montajelor reale.</p>'+
  '<p class="module-note"><b>ULTIMELE PREFERINȚE</b> · <strong>'+esc(currentPreference())+' · TOP personal.</strong> <b>Cele 13 platforme cu preferințe actualizate · prima alegere</b> K1 28 sau 29 GA, 6 spire la ambele. Ø2,5 mm și tipul de spire din fișă sunt preseturi. A doua alegere include Dicodes NiFe30 TCR 320 cu 7 spire și Zivipf NiFe52 TCR 310 cu 6. A treia alegere include K1 28 și 29 GA cu 5 spire. KLP K1 29/6 <b>SPACED preferat contextual</b>, <b>CONTACT alternativ</b>; KX K1 29/6 <b>CONTACT SAU SPACED · neales</b>; Kayfun Prime/Prime SE K1 29/5–6 <b>CONTACT SAU SPACED · neales</b>; Muted+ K1 28/6 <b>CONTACT</b>, cu 29/6 în prima alegere; NiFe30/7 sau NiFe52/6 <b>SPACED</b> în a doua. Pe Prime, TC NiFe are prioritate față de K1. GTR păstrează ambele variante NiFe pentru TC. „Ambele” nu înseamnă că s-a confirmat montarea unei variante pe fiecare exemplar.</p>'+
  '</div><div class="wire-family-grid wire-library-grid">'+cards+'</div>'+mutedABNote+klpABNote+
  '<p class="module-note">„Preferat în Lab” nu înseamnă „montat pe fiecare exemplar”. Fișele CL salvate în acest browser apar separat, fără a fi sincronizate automat cu alte dispozitive.</p></section>';
 // Before any choice show ALL six real build cards. After picking a material,
 // collapse this reference catalog so the user can follow the one decision
 // flow without scrolling through the same lengthy catalog repeatedly.
 if(state.wireChosen){
  const guided=window.RTA_LAB_EXPLORER?.states?.wire;
  const isFinal=!!guided?.final&&!!guided?.finalWraps;
  const stepLabel=isFinal?"03 · CONFIGURAȚIA FINALĂ":"01 · SÂRMA DE PORNIRE";
  return '<details class="wire-gallery-disclosure"><summary><span class="eyebrow">'+stepLabel+'</span>'+
  '<strong>'+esc(core.wires[state.config.wire]?.name||"Material selectat")+' · '+esc(coilText(state.config))+'</strong>'+
   '<span class="wire-gallery-mini">'+api.renderCoil(state.config)+'</span>'+
   '<small>Schimbă sârma · vezi toate cele 6 materiale și buildurile preferate</small></summary>'+
   html+'</details>';
 }
 return html;
}
function platformReaction(id){if(!hasLiquid())return '<p class="module-note">Alege lichidul comun pentru descrierea reacției senzoriale. Poți vedea și cele cinci potriviri ale acestui build.</p>';const r=core.analyze(wireConfig(id,state.config.wire),liquid(),state.objective);return '<p>'+esc(api.vapeDescription(r,liquid()))+'</p><div class="platform-mini-dna">'+[['spectrum','Spectru'],['palate','Palat'],['harmony','Armonie']].map(([key,label])=>'<span><b>'+label+'</b><i style="--signal:'+r.signals[key]*20+'%" role="img" aria-label="'+esc(label+' · '+r.signals[key]+' indicator intern, nu măsurătoare')+'"></i></span>').join('')+'</div>';}
const WIRE_FAMILIES=["Tutun simplu","Tutun complex","NET simplu","NET complex"];
function wireJourneyControls(){
 const active=state.wireChosen,current=state.config,step=state.wireJourney;
 if(!active)return '<div class="wire-progress" id="wireProgress">'+
  '<h3>Construiește potrivirea, pas cu pas.</h3><p>Începi prin a vedea toate sârmele și cele '+atoms.length+' RTA clasice analizate. Taifun GAIA Boro este inventariat separat, încă fără profil senzorial. Alege o sârmă, apoi construim recomandarea treptat până la lichidul concret.</p>'+
  '<span class="wire-progress-steps">01 Sârmă → 02 Spire → 03 Obiectiv → 04 Familie → 05 Lichid</span></div>';
 const variants=core.variants(state.atom).filter(x=>x.wire===current.wire);
 const wraps=[...new Set(variants.map(x=>x.wraps))].sort((a,b)=>a-b);
 const options=(rows,val)=>rows.map(([key,label])=>'<option value="'+esc(key)+'"'+(String(val)===String(key)?' selected':'')+'>'+esc(label)+'</option>').join("");
 const liquids=step.family?catalog.map((l,i)=>({l,i})).filter(x=>x.l.class===step.family):[];
 const stage=step.liquidIndex!=null?5:step.family?4:step.objective?3:step.wrapsConfirmed?2:1;
 return '<div class="wire-progress" id="wireProgress"><div class="wire-progress-head">'+
  '<span class="eyebrow">FILTRARE PROGRESIVĂ / ETAPA '+stage+' DIN 5</span>'+
  '<h3>De la sârmă la lichidul exact.</h3>'+
  '<button type="button" class="wire-catalog-reset" data-wire-reset="1">Resetează selecțiile</button></div>'+
  '<div class="wire-progress-filters">'+
  '<label>02 · Număr de spire<select id="wireJourneyWraps">'+
    options(wraps.map(n=>[n,coilText(core.config(current.atom,{...current,wraps:n,spacing:stylePreset(current.atom,current.wire,n)}))+(!step.wrapsConfirmed&&n===current.wraps?' · preset actual':'')]),current.wraps)+'</select></label>'+
  '<label>03 · Ce vrei de la vapori?<select id="wireJourneyGoal"><option value="">Alege obiectivul...</option>'+
    options(objectives,step.objective)+'</select></label>'+
  '<label>04 · Familie de lichide<select id="wireJourneyFamily"><option value="">Alege familia...</option>'+
    options(WIRE_FAMILIES.map(n=>[n,n]),step.family)+'</select></label>'+
  '<label>05 · Lichid concret<select id="wireJourneyLiquid"'+(step.family?'':' disabled')+'><option value="">'+(step.family?'Alege un lichid...':'Mai întâi alege familia')+'</option>'+
    options(liquids.map(x=>[x.i,[x.l.brand,x.l.name].filter(Boolean).join(" · ")]),step.liquidIndex)+'</select></label></div>'+
  '<p class="module-note">Geometrie curentă: <b>'+esc(core.wires[current.wire].name)+' · '+esc(coilText(current))+'</b>. '+
  (step.liquidIndex!=null?'Lichidul ales determină TOP 3 contextual; celelalte rezultate compatibile rămân accesibile.':
    step.family?'Categoria restrânge potrivirile pe profil generic; mai alege lichidul pentru clasamentul final.':
    step.objective?'Obiectivul schimbă clasamentul; categoria și lichidul îl vor rafina în continuare.':
    step.wrapsConfirmed?'Spirele au fost confirmate; alege obiectivul pentru selecție mai precisă.':
    'Numărul de spire provine din presetul personal. Confirmă-l sau schimbă-l pentru o selecție mai precisă.')+
  '</p></div>';
}
function wirePlatformMatches(){
 // No wire selected: ALL active platforms, never filtered by an implicit demo liquid.
 if(!state.wireChosen)return {phase:0,mode:"all",total:atoms.length,primary:atoms.map(atom=>({atom})),other:[],excluded:0};
 const step=state.wireJourney,{wire,wraps}=state.config;
 const phase=step.liquidIndex!=null?5:step.family?4:step.objective?3:step.wrapsConfirmed?2:1;
 const goal=step.objective||"complete";
 const profile=step.liquidIndex!=null?catalog[step.liquidIndex]:
   step.family?{name:"Reper generic "+step.family,class:step.family,tags:[]}:
   {name:"Profil neutru de comparație",class:"Tutun simplu",tags:[]};
 const rows=atoms.map(atom=>{
  if(!core.permitted(atom.id,wire,wraps))return null;
  const base=wireConfig(atom.id,wire);
  if(!base)return null;
  const thermal=core.wireSetup(atom.id,wire,wraps);
  const reuse=atom.id===state.atom?state.config:{};
  const config=core.config(atom.id,{...base,...reuse,wire,wraps,spacing:atom.id===state.atom?state.config.spacing:stylePreset(atom.id,wire,wraps),
   power:atom.id===state.atom?state.config.power:thermal.power,
   temp:atom.id===state.atom?state.config.temp:thermal.temp});
  if(config.wire!==wire||config.wraps!==wraps)return null;
  const result=core.analyze(config,profile,goal);
  return {atom,config,result,rank:core.priority(result,goal)};
 }).filter(Boolean).sort((a,b)=>b.rank-a.rank||a.atom.short.localeCompare(b.atom.short,"ro"));
 const max={1:8,2:6,3:5,4:4,5:3}[phase];
 const primary=rows.slice(0,max),other=rows.slice(max);
 // A specifically selected physical platform remains accessible without
 // falsifying its calculated rank or pushing it into TOP 3.
 return {phase,mode:phase===5?"liquid":phase===4?"family":phase===3?"objective":phase===2?"wraps":"wire",
  total:rows.length,primary,other,excluded:atoms.length-rows.length};
}
function wirePlatforms(){
 const m=wirePlatformMatches(),active=state.wireChosen,st=state.wireJourney;
 const title=!active?'Toate cele '+atoms.length+' atomizoare active':
  m.total+' atomizoare compatibile · '+core.wires[state.config.wire].name+' / '+coilText(state.config);
 const why=!active?'Încă nu ai ales o sârmă: afișăm întreaga colecție, fără clasament artificial.':
  m.mode==="liquid"?'TOP 3 este calculat pentru sârma, spirele, obiectivul, familia și lichidul ales.':
  m.mode==="family"?'Primele 4 sunt potrivirile estimative pentru familia aleasă; lichidul concret poate schimba ordinea.':
  m.mode==="objective"?'Primele 5 sunt potrivirile orientative pentru obiectiv; familia și lichidul vor rafina rezultatele.':
  m.mode==="wraps"?'Primele 6 reflectă configurația de spire confirmată, pe un profil neutru.':
  'Primele 8 sunt sugestii preliminare pentru materialul ales. Nu reprezintă un TOP definitiv.';
 const selectedOutside=active&&state.wirePlatformChosen?m.other.find(r=>r.atom.id===state.atom):null;
 const others=selectedOutside?m.other.filter(r=>r!==selectedOutside):m.other;
 const rowCard=row=>{
  const atom=row.atom;
  const selected=active&&state.wirePlatformChosen&&atom.id===state.atom;
  const rank=active?m.primary.indexOf(row):-1;
  return '<article class="wire-platform-card'+(selected?' is-current':'')+'" data-wire-platform-id="'+esc(atom.id)+'">'+
   '<button type="button" class="wire-platform-photo atom-photo-action" data-wire-platform="'+esc(atom.id)+'" aria-label="Alege '+esc(atom.short)+'">'+tilePhoto(atom.id,atom.short)+'</button>'+
   '<div class="wire-platform-copy">'+
   (selected?'<span class="wire-current-label">ATOMIZOR SELECTAT</span>':'')+
   '<h3>'+esc(atom.short)+'</h3>'+
   (selected?(rank>=0?'<span class="wire-match-rank">'+(m.phase===5?'TOP':'PRELIMINAR')+' '+(rank+1)+'</span>':'')+
     '<p class="wire-specific-note"><b>Estimare pentru buildul selectat:</b> '+
      esc((row.result.advantages||[]).slice(0,2).join(' · ')||'Compatibilitate de verificat în context')+'</p>'+
     (row.result.personalPreference?'<p class="wire-personal-ref">'+esc(row.result.personalPreference.label)+'</p>':''):
     '')+
   (selected?'<p class="wire-matched-build"><strong>'+esc(core.wires[state.config.wire].name)+' · '+esc(coilText(row.config||state.config))+'</strong>'+
     '<small>Potrivire estimată · fără scor de plăcere inventat</small></p>':
     '')+
   '<button type="button" class="module-link" data-wire-platform="'+esc(atom.id)+'">'+
     (active?'Explorează acest build ↗':'Alege atomizorul ↗')+'</button>'+
   '</div></article>';
 };
 return '<section class="wire-library-platforms" id="wirePlatformCatalog">'+
  '<div class="wire-library-head"><span class="eyebrow">ATOMIZOARE / SELECȚIE TREPTATĂ</span>'+
  '<h2>'+esc(title)+'</h2><p>'+esc(why)+'</p></div>'+
  '<div class="wire-match-heading">'+(active?m.primary.length+' în prim-plan · etapa '+m.phase+' din 5'+
    (m.excluded?' · '+m.excluded+' incompatibile fizic':''):
   'Toate cele '+atoms.length+' profiluri calculate · GAIA și BY-ka V7+ în fișele personale')+'</div>'+
  '<div class="wire-platform-grid">'+m.primary.map(rowCard).join("")+'</div>'+
  (selectedOutside?
    '<div class="wire-selected-outside"><p>Atomizorul ales manual rămâne vizibil, dar nu este inclus artificial în TOP-ul calculat.</p>'+
     '<div class="wire-platform-grid">'+rowCard(selectedOutside)+'</div></div>':'')+
  (others.length?'<details class="wire-compatible-more"'+(state.wireShowAll?' open':'')+'>'+
    '<summary>Mai vezi '+others.length+' atomizoare compatibile</summary>'+
    '<p class="module-note">Nu sunt eliminate din colecție. Sunt compatibile, dar momentan sub pragul de recomandare al etapei selectate.</p>'+
    '<div class="wire-platform-grid">'+others.map(rowCard).join("")+'</div></details>':'')+
  (active?'<button type="button" class="wire-catalog-reset" data-wire-reset="1">Arată din nou toate sârmele și atomizoarele</button>':'')+
  '</section>';
}
function collectionBrowser(){return '<section class="module-section"><h2>Colecția.</h2><div class="module-filters"><label>Caută o platformă<input id="atlasSearch" type="search" value="'+esc(state.query)+'" placeholder="Nume, airflow, caracter"></label>'+select('Familie de lichide','atlasCategory',[['all','Toate familiile'],...fit.classes.map(c=>[c,c])],state.category)+'</div><div id="atlasCatalog">'+catalogCards()+'</div></section>';
}
function renderAtomizer(){
 el('pageAtomizer').classList.toggle('needs-liquid',!hasLiquid());
 const record=byKey(state.personalId);
 if(record){
  el('pageAtomizer').innerHTML=heading('03 / COLECȚIE','Atomizer Atlas.',esc(inventoryLabel()))+
   '<div class="module-filters lab-picker">'+select('Alege platforma','atlasPlatform',platformOptions(),record.key)+'</div>'+personalDetail(record)+collectionBrowser();
  return;
 }
 if(!state.atomChosen){el('pageAtomizer').innerHTML='<div class="module-intro"><h1>Atomizer Atlas</h1></div><div class="module-filters">'+select('Alege atomizorul','atlasPlatform',[['','Alege...'],...platformOptions()],'')+'</div>'+collectionBrowser();return;}
 const model=contextual();if(!model)return;
 const categories=fit.analyze(model.atom,state.config.bell,catalog).classes;
 el('pageAtomizer').innerHTML=heading('03 / COLLECTION DNA','Atomizer Atlas.',esc(inventoryLabel())+' '+atoms.length+' profiluri calculate și două fișe personale.' )+workflow(['Atomizor · sârmă · obiectiv','Top 5 · alege lichidul','Builduri · continuă în Wire'])+contextBar()+
 '<div class="module-filters platform-picker">'+select('Alege platforma','atlasPlatform',platformOptions(),state.atom)+select('Material / aliaj','atlasWire',Object.entries(core.wires).filter(([id])=>core.variants(state.atom).some(v=>v.wire===id)).map(([id,w])=>[id,w.name]),state.config.wire)+select('Obiectiv','atlasObjective',objectives,state.objective)+select('Insert / aer','atlasAir',core.platforms[state.atom].air.map(a=>[a.id,a.label]),state.config.air)+'</div>'+materialPaths()+
 '<div class="atlas-detail"><div class="atlas-portrait"><div class="portrait-photo">'+api.renderProductPhoto(model.atom)+'</div><span class="eyebrow">'+inventory[state.atom]+' EXEMPLARE / '+esc(patternLabel(state.atom))+'</span><h2>'+esc(model.atom.short)+'</h2><p>'+esc(core.platforms[state.atom].note)+'</p><button type="button" class="match-button" data-edit-wire>Reglează configurația în Wire Lab ↗</button></div><div><span class="eyebrow">SENSORY DNA / CONTEXTUAL</span>'+metricPanel(model.result)+method(model.result)+'</div></div>'+
 window.RTA_ATLAS_SEARCH_UI.render('atlas')+topLiquids('atlas')+'<section class="module-section" data-requires-liquid><div class="section-heading"><span class="eyebrow">BEST + ALTERNATIVE / '+esc(liquid().name)+'</span><h2>Trei alegeri pentru acest context.</h2></div><div class="detail-grid">'+core.visiblePicks(model.builds).map((b,i)=>api.renderBuild(b,i+1,liquid())).join('')+'</div>'+watchPanel(model.builds)+'</section>'+
 '<section class="module-section"><h2>Lichide și cameră.</h2><p class="module-note">Afinitate orientativă pentru clopotul ales; nu reprezintă testarea fiecărui lichid.</p><div class="family-tags">'+categories.map(c=>'<span>'+esc(c.name)+'</span>').join('')+'</div><button type="button" class="module-link" data-show-liquids>Explorează toate cele '+catalog.length+' de lichide</button><div id="platformLiquids"></div></section>'+physicalUnits(state.atom)+
 collectionBrowser();
}
function controls(){
 const cfg=state.config,p=core.platforms[state.atom];
 const wires=Object.entries(core.wires).filter(([id])=>core.variants(state.atom).some(v=>v.wire===id));
 const wraps=core.variants(state.atom).filter(v=>v.wire===cfg.wire).map(v=>[v.wraps,coilText(core.config(state.atom,{...cfg,wraps:v.wraps,spacing:stylePreset(state.atom,cfg.wire,v.wraps)}))]);
 const pref=core.coilStylePreference(cfg.atom,cfg.wire,cfg.wraps);
 const openLabel=pref.mode==='either'?'Neselectat · contact sau spaced (ambele declarate)':'Neconfirmat · tipul nu a fost declarat';
 return '<div class="wire-controls">'+select('Număr de spire','wireWraps',wraps,cfg.wraps)+
 select('Tip spire · contact / spaced','wireSpacing',[["unspecified",openLabel],["contact","Contact · spire lipite"],["spaced","Spaced · spire distanțate"]],cfg.spacing)+
 '<p class="module-note">'+esc(core.coilStyleNote(cfg))+' Trecerea de la contact la spaced nu primește automat alte scoruri fără A/B comparabil.</p>'+
 (cfg.wire==='nife30'?select('Regim NiFe30','wireRegime',[['tc','TC · setări păstrate'],['watt','WATT · 12 W personal']],cfg.regime):'')+
 (cfg.wire==='nife30'&&core.modeFor(cfg)==='watt'?select('Chipset electronic','wireChipset',[['','Nespecificat'],...Object.entries(core.nife30Watt.chipsets)],cfg.chipset):'')+
 select('Insert / aer','wireAir',p.air.map(a=>[a.id,a.label]),cfg.air)+select('Cameră / clopot','wireBell',fit.config(state.atom).bells.map(b=>[b.id,b.name]),cfg.bell)+
 '<details class="wire-advanced"'+(state.advanced?' open':'')+'><summary>Geometrie și energie</summary><div class="wire-controls">'+select('Ø coil','wireDiameter',[[2,'2,0 mm'],[2.5,'2,5 mm'],[3,'3,0 mm']],cfg.coilMm)+select('Poziție coil','wirePosition',[['low','Mai jos'],['standard','Standard'],['high','Mai sus']],cfg.position)+'<label>'+(core.modeFor(cfg)==='tc'?'Plafon TC (W)':'Putere WATT (W)')+'<input id="wirePower" type="number" required min="7" max="20" step="0.1" value="'+cfg.power+'"></label>'+(core.modeFor(cfg)==='tc'?'<label>Setare TC °C<input id="wireTemp" type="number" required min="180" max="270" step="1" value="'+cfg.temp+'"></label>':'')+'</div><p class="module-note">Preseturi orientative din Lab. Limita W nu este putere aplicată permanent; temperatura este setare TC, nu măsurătoare a coilului.</p><p id="wireValidation" role="alert"></p></details></div>';
}
function compareWirePlatforms(){if(!hasLiquid()||!state.wirePlatformChosen)return '';const candidates=compatibleWireAtoms(state.config.wire).filter(a=>a.id!==state.atom).map(a=>({atom:a,result:core.analyze(wireConfig(a.id,state.config.wire),liquid(),state.objective)})).sort((a,b)=>core.priority(b.result,state.objective)-core.priority(a.result,state.objective)),selected={atom:atom(state.atom),result:core.analyze(state.config,liquid(),state.objective)},rows=[selected,...candidates.slice(0,2)];return '<section class="module-section"><h2>Aceeași sârmă, alte interpretări.</h2><p class="module-note">'+esc(core.wires[state.config.wire].name)+' · '+esc(liquid().name)+'. Atomizorul ales și încă două potriviri calculate. Schimbarea platformei modifică mai multe caracteristici simultan, nu izolează o singură variabilă.</p><div class="wire-platform-grid">'+rows.map(r=>'<article class="wire-platform-card"><button type="button" class="wire-platform-photo atom-photo-action" data-wire-platform="'+r.atom.id+'">'+tilePhoto(r.atom.id,r.atom.short)+'</button><h3>'+esc(r.atom.short)+'</h3>'+(r.atom.id===state.atom?'<p>'+esc(api.vapeDescription(r.result,liquid()))+'</p>':'')+'<button type="button" class="module-link" data-wire-platform="'+r.atom.id+'">Explorează această experiență</button></article>').join('')+'</div>'+api.comparisonGraphic(rows.map(r=>({label:r.atom.short,result:r.result})),'Aceeași sârmă pe trei atomizoare')+'</section>';}

function setWireJourney(changes={}){
 const step=state.wireJourney;
 if(changes.reset){
  if(step.objective&&typeof api.setObjective==="function")api.setObjective("");
  step.wrapsConfirmed=false;step.objective=null;step.family=null;step.liquidIndex=null;
  state.wireChosen=false;state.wirePlatformChosen=false;state.wireShowAll=false;
  state.atom="gtr";state.config=core.defaultConfig("gtr");
  renderWire();return true;
 }
 if(changes.wire!==undefined&&changes.wire!==null){
  if(!core.wires[changes.wire])return false;
  if(!state.wireChosen||state.config.wire!==changes.wire){
   const rows=compatibleWireAtoms(changes.wire);
   const current=rows.find(a=>a.id===state.atom)||rows[0];
   if(!current)return false;
   const config=wireConfig(current.id,changes.wire);
   if(!config)return false;
   if(state.atom!==current.id)state.atomChosen=false;state.atom=current.id;state.config=config;state.wireChosen=true;
   if(!rows.some(a=>a.id===state.atom))state.wirePlatformChosen=false;
   step.wrapsConfirmed=false;
  }
 }
 if(changes.wraps!==undefined&&changes.wraps!==null){
  const wraps=Number(changes.wraps);
  if(!state.wireChosen||!core.permitted(state.atom,state.config.wire,wraps))return false;
  const thermal=core.wireSetup(state.atom,state.config.wire,wraps);
  const updated=core.config(state.atom,{...state.config,wraps,spacing:stylePreset(state.atom,state.config.wire,wraps),
   power:thermal.power,temp:thermal.temp});
  if(updated.wraps!==wraps)return false;
  state.config=updated;step.wrapsConfirmed=true;
  if(state.wirePlatformChosen&&!core.permitted(state.atom,updated.wire,wraps))state.wirePlatformChosen=false;
 }
 if(changes.objective!==undefined){
  if(changes.objective!==null&&!objectives.some(x=>x[0]===changes.objective))return false;
  step.objective=changes.objective;state.goalLocked=!!step.objective;
  if(step.objective)state.objective=step.objective;
  // Wire, Liquid Match and Duel share the explicit sensory objective.
  // The progressive stages still distinguish unselected versus selected.
  if(typeof api.setObjective==="function")api.setObjective(step.objective||"");
 }
 if(changes.family!==undefined){
  if(changes.family!==null&&!WIRE_FAMILIES.includes(changes.family))return false;
  if(step.family!==changes.family)step.liquidIndex=null;
  step.family=changes.family;
 }
 if(changes.liquidIndex!==undefined){
  const index=changes.liquidIndex===null?null:Number(changes.liquidIndex);
  if(index!==null&&(!Number.isInteger(index)||!catalog[index]||catalog[index].class!==step.family))return false;
  step.liquidIndex=index;
 }
 state.wireShowAll=false;
 renderWire();return true;
}

function renderWireExtrasContent(){
 const m=contextual();
 if(!m)return '';
 return topLiquids('wire')+compareWirePlatforms()+'<section class="module-section" data-requires-liquid><h2>Trei alegeri pentru comparație.</h2><div class="detail-grid">'+core.visiblePicks(m.builds).map((b,i)=>'<div>'+api.renderBuild(b,i+1,liquid())+'<button type="button" class="module-link" data-pick-build="'+i+'">Explorează acest build</button></div>').join('')+'</div>'+watchPanel(m.builds)+api.comparisonGraphic(core.visiblePicks(m.builds).map(b=>({label:core.wires[b.config.wire].name+' / '+coilText(b.config),result:b})),'Comparație pe același atomizor')+'</section>';
}

function renderWire(){
 // Do not calculate the 700-liquid match, extra build comparisons and diagrams
 // until the user actually selects an atomizer. A CSS 'hidden' attribute alone
 // does not prevent expensive JS work and made every wizard click feel stuck.
 const chosen=state.wirePlatformChosen;
 const m=chosen?contextual():null;
 if(chosen&&!m)return;
 const phys=m?.result.physical,w=core.wires[state.config.wire];
 el('pageWire').innerHTML=heading('04 / WIRE ANATOMY','Wire Lab.','Un singur traseu: sârmă, comparații, alegere finală, obiectiv, lichid, atomizor.')+
 workflow(['Sârmă și comparație','Alegere și obiectiv','Lichid și atomizor'])+
 personalPanel('wire')+wirePalette()+
 '<div class="wire-guided-slot" id="wireGuidedSlot" aria-label="Configurare ghidată pas cu pas"></div>'+
 (chosen?'<div class="wire-selected-experience">'+contextBar()+(hasLiquid()?'<div class="module-next-actions"><button type="button" class="module-link" data-route="liquid">Vezi și celelalte atomizoare pentru acest lichid ↗</button><button type="button" class="module-link" data-route="atomizer">Explorează acest atomizor în Atlas ↗</button></div>':'')+
 '<div class="wire-workspace"><div class="wire-stage"><span class="eyebrow">'+esc(core.modeFor(state.config).toUpperCase())+' / '+esc(name(state.atom))+'</span><h2>'+esc(w.name)+'</h2><div class="coil-stage">'+api.renderCoil(state.config)+'</div><div class="geometry-readout"><span><b>'+phys.widthMm+' mm</b>lățime minimă (contact)</span><span><b>'+esc(phys.areaMm2==null?'nefixată':phys.areaMm2+' mm²')+'</b>arie nominală aer</span></div><p class="module-note">Schemă explicativă. Aria orificiilor nu este debit; lățimea pentru SPACED este necunoscută fără distanța dintre spire; cifra de mai sus este minimul CONTACT.</p><p class="wire-identity">'+esc(state.config.wire==='nife30'&&core.modeFor(state.config)==='watt'?'NiFe30 în WATT '+state.config.power+' W · '+(core.nife30Watt.chipsets[state.config.chipset]||'chipset nespecificat')+'. La 7 spire / 12 W ai raportat temperatură mai echilibrată a vaporilor decât la 13 W. NiFe52/6 în TC este o observație distinctă.':state.atom==='gtr'&&w.type==='tc'?'GTR: Dicodes NiFe30 TCR320 / 7 spire și Zivipf NiFe52 TCR310 / 6 spire sunt la egalitate ca preferință. NiFe30/7 este geometria preferată Dicodes; NiFe30/6 rămâne selectabil ca reper istoric; coerența TC este observație personală, nu efect izolat demonstrat.':state.atom==='415'&&w.type==='tc'?'415 Cool: Dicodes NiFe30 TCR320 / 7 spire și Zivipf NiFe52 TCR310 / 6 spire sunt primele alegeri personale, apoi K1 28 GA / 6 spire. Reglajele TC observate pe GTR nu se transferă pe 415.':state.atom==='klp'&&w.type==='tc'?'KLP: Dicodes NiFe30/7 și Zivipf NiFe52/6 sunt preferințe personale; raportul istoric NiFe30/6 DNA 220°C/16 W este separat și nu se transferă la /7.':w.type==='tc'?'TC: Dicodes NiFe30 TCR320/7 este geometria Dicodes preferată; NiFe30/6 rămâne alternativă istorică funcțională; Zivipf NiFe52 TCR310/6 rămâne separat.':'Buildurile urmează permisiunile și observațiile canonice ale platformei.')+'</p>'+(!window.RTA_ATLAS_DUEL?.state.editing?'<button type="button" class="match-button" data-duel-pick="'+esc(encodeURIComponent(JSON.stringify(state.config)))+'">Compară această configurație în Duel ↗</button>':'')+'</div><section class="wire-panel">'+controls()+'</section></div>'+
 (state.config.wire==='nife30'?'<figure class="wire-product-photo"><img src="./media/dicodes-resistherm-nife30.jpg" alt="Dicodes RESISTHERM NiFe30: rolă cu eticheta 320 și 5,5 Ω/m, lângă ambalajul metalic de referință" loading="lazy" decoding="async" width="500" height="333"><figcaption><span class="eyebrow">MATERIAL ÎN PRIM-PLAN / FOTO REALĂ</span><h2>Dicodes RESISTHERM NiFe30.</h2><p>Fotografie de produs, nu a rolei personale. Ambalaj de referință; sursa menționează că lotul actual este livrat fără cutia metalică.</p><a href="https://www.vapesbyenushi.com/dicodes-resistherm-nife30-temperature-control-resistance-wire/" target="_blank" rel="noopener noreferrer">Foto: Vapes by Enushi / Dicodes ↗</a></figcaption></figure>':'')+
 '<section class="module-section" data-requires-liquid><h2>Ce oferă această configurație.</h2>'+metricPanel(m.result)+'<div class="gain-trade"><div><h3>Avantaje orientative</h3><ul>'+m.result.advantages.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div><div><h3>Compromisuri</h3><ul>'+m.result.tradeoffs.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></div>'+method(m.result)+'</section>'+
 '<details class="wire-extras-optional"><summary>Analize opționale · alte lichide, atomizoare și builduri</summary>'+
 '<p class="module-note">Analize separate de alegerea principală; sunt calculate numai când deschizi acest panou.</p>'+
 '<div class="wire-extras-body" data-wire-extras-body></div></details></div>':'');
 el('pageWire').classList.toggle('needs-liquid',!hasLiquid());window.RTA_ATLAS_DUEL?.onWireRendered();
}
function show(to){
 if(to!=='atomizer')state.personalId=null;
 state.objective=api.effectiveGoal();
 for(const [route,id] of [['atomizer','pageAtomizer'],['wire','pageWire']]){const page=el(id);if(page)page.hidden=route!==to;}
 if(to==='atomizer')renderAtomizer();if(to==='wire')renderWire();
}
function init(){
 const host=el('main');if(!host)return;
 document.addEventListener('submit',saveProbe);
 const initial=new URLSearchParams(window.location.search).get('personal');
 if(byKey(initial)){state.personalId=initial;state.personalContextId=initial;}
 const homeTable=el('k1Overview');if(homeTable)homeTable.innerHTML=homeGallery();
 for(const [id,label] of [['pageAtomizer','Atomizer Atlas'],['pageWire','Wire Lab']]){
  const section=document.createElement('section');section.id=id;section.className='page atlas-module frame';section.hidden=true;section.setAttribute('aria-label',label);host.appendChild(section);
 }
 document.querySelectorAll('.gateway-future').forEach((card,i)=>{
  card.setAttribute('role','button');card.setAttribute('tabindex','0');card.dataset.route=i===0?'atomizer':'wire';card.setAttribute('aria-label',i===0?'Deschide Atomizer Atlas':'Deschide Wire Lab');
  const caption=card.querySelector('.gateway-bottom');if(caption)caption.textContent='EXPLOREAZĂ ↗';
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();api.route(card.dataset.route);}});
 });
 document.addEventListener('click',e=>{
  const personalButton=e.target.closest?.('[data-personal-open],[data-lab-go]');
  if(personalButton){
   const {personalOpen,labGo}=personalButton.dataset;
   if(byKey(personalOpen)){state.personalId=personalOpen;state.personalContextId=personalOpen;state.atomChosen=false;state.wirePlatformChosen=false;api.route('atomizer');el('atlasPlatform')?.focus({preventScroll:true});}
   if(['wire','duel'].includes(labGo)){
    api.route(labGo);
    const panel=document.querySelector('[data-lab-panel="'+labGo+'"]');
    if(panel){panel.open=true;panel.querySelector('summary').focus({preventScroll:true});panel.scrollIntoView({block:'start'});}
   }
   return;
  }
  const target=e.target.closest?.('[data-k1-open],[data-wire-reset],[data-platform],[data-edit-wire],[data-show-liquids],[data-atlas-liquid],[data-context-liquid],[data-pick-build],[data-wire-open],[data-atlas-build],[data-journey-wire],[data-wire-platform],[data-wire-family]');if(!target)return;
  const d=target.dataset;
  if(d.k1Open){if(selectAtom(d.k1Open)){state.wirePlatformChosen=true;api.route('atomizer');}return;}
  if(d.wireReset){setWireJourney({reset:true});return;}
  if(d.wireFamily){
   // The gallery selects the START of the single guided flow, not the final
   // atomizer. Comparison, final choice, goal and liquid remain in one wizard.
   const wizard=window.RTA_LAB_EXPLORER?.states?.wire;
   if(wizard){
    const preferred={k128:6,k129:6,k1clap:5,ssclap:5,nife30:7,nife52:6}[d.wireFamily];
    wizard.first=d.wireFamily;
    wizard.wraps=core.permitted(state.atom,d.wireFamily,preferred)?preferred:core.variants(state.atom).find(v=>v.wire===d.wireFamily)?.wraps||preferred;
    wizard.compare=true;wizard.other=null;wizard.otherWraps=null;
    wizard.final=null;wizard.finalWraps=null;wizard.goal=null;
    wizard.family=null;wizard.liquidIndex=null;
   }
   state.wirePlatformChosen=false;
   setWireJourney({wire:d.wireFamily});
   return;
  }
  if(d.wirePlatform){const wire=state.config.wire,wraps=state.config.wraps;
   const cfg=state.wireChosen?wireConfig(d.wirePlatform,wire):core.defaultConfig(d.wirePlatform);
   if(cfg&&(!state.wireChosen||core.permitted(d.wirePlatform,wire,wraps))){
    const adjusted=state.wireChosen?core.config(d.wirePlatform,{...cfg,wire,wraps,...core.wireSetup(d.wirePlatform,wire,wraps)}):cfg;
    state.atom=adjusted.atom;state.atomChosen=true;state.personalContextId=null;state.config=adjusted;state.wireChosen=true;state.wirePlatformChosen=true;renderWire();
    el("pageWire")?.querySelector(".wire-workspace")?.scrollIntoView({block:"start",behavior:"instant"});
   }return;}
  if(d.journeyWire){const id=d.journeyAtom||state.atom,cfg=wireConfig(id,d.journeyWire);if(cfg){state.atom=id;state.atomChosen=true;state.personalContextId=null;state.config=cfg;state.wireChosen=true;state.wirePlatformChosen=true;if(d.journeyLiquid!=null)api.selectLiquid(Number(d.journeyLiquid));if(d.journeyLiquid==null)api.route('wire');else if(api.state.route==='atomizer')renderAtomizer();else renderWire();}return;}
  if(d.wireOpen!=null||d.atlasBuild!=null){try{const raw=JSON.parse(decodeURIComponent(d.atlasBuild??d.wireOpen)),cfg=window.RTA_ATLAS_DUEL.valid(raw);if(cfg){state.wireChosen=true;state.wirePlatformChosen=true;state.atom=cfg.atom;state.atomChosen=true;state.personalContextId=null;state.config={...cfg};api.state.selectedFullBuild={...cfg};window.RTA_ATLAS_DUEL.state.editing=null;api.route('wire');}}catch(error){}return;}

  if(d.platform){selectAtom(d.platform);renderAtomizer();el('pageAtomizer').scrollIntoView({block:'start',behavior:'instant'});}
  if(d.editWire!=null){state.wireChosen=true;state.wirePlatformChosen=true;api.route('wire');}
  if(d.showLiquids!=null){
   const rows=window.RTA_ATLAS_SEARCH.top(state.config,state.objective,12);
   el('platformLiquids').innerHTML='<p class="module-note">Toate cele '+rows.length+' lichide analizate. Primele 12 potriviri contextuale.</p><div class="liquid-links">'+rows.slice(0,12).map(r=>'<button type="button" data-atlas-liquid="'+r.index+'"><b>'+esc(window.RTA_ATLAS_SEARCH.label(r.liquid))+'</b><small>'+esc(r.liquid.class)+'</small></button>').join('')+'</div>';
  }
  if(d.atlasLiquid!=null||d.contextLiquid!=null){
   const index=Number(d.atlasLiquid??d.contextLiquid);
   if(!api.selectLiquid(index))return;
   // A liquid selected through optional analyses must update the guided
   // journey as well; otherwise both sections display contradictory liquids.
   if(d.contextLiquid!=null){
    const wizard=window.RTA_LAB_EXPLORER?.states?.wire;
    if(wizard?.goal&&wizard.final&&catalog[index]){
     wizard.family=catalog[index].class;wizard.liquidIndex=index;
    }
   }
   show(api.state.route);
  }
  if(d.pickBuild!=null){const build=core.visiblePicks(contextual().builds)[Number(d.pickBuild)];if(build){state.config={...build.config};renderWire();}}
 });
 document.addEventListener('input',e=>{if(e.target.id==='atlasSearch'){state.query=e.target.value;renderCatalog();}});
 document.addEventListener('change',e=>{
  const id=e.target.id,value=e.target.value;
  if(e.target.dataset.contextField){const field=e.target.dataset.contextField;if(api.setContext({[field]:value})){const fresh=document.querySelector('.page:not([hidden]) .context-settings');if(fresh)fresh.open=true;document.querySelector('.page:not([hidden]) [data-context-field="'+field+'"]')?.focus({preventScroll:true});}return;}
  if(id.startsWith('wire'))state.advanced=!!el('pageWire').querySelector('.wire-advanced')?.open;
  if(id==='atlasCategory'){state.category=value;renderCatalog();return;}
  if(id==='atlasPlatform'){if(!value){state.atomChosen=false;state.personalId=null;state.personalContextId=null;}else if(byKey(value)){state.personalId=value;state.personalContextId=value;state.atomChosen=false;state.wirePlatformChosen=false;}else if(selectAtom(value))state.wirePlatformChosen=true;renderAtomizer();el(id).focus({preventScroll:true});return;}
  if(id==='atlasWire'){setConfig({wire:value});state.wireChosen=true;state.wirePlatformChosen=true;renderAtomizer();el(id).focus({preventScroll:true});return;}
  if(id==='atlasAir'){setConfig({air:value});renderAtomizer();el(id).focus({preventScroll:true});return;}
  if(id==='wireAtom'){if(!value){state.wirePlatformChosen=false;renderWire();return;}
    const cfg=state.wireChosen?wireConfig(value,state.config.wire):core.defaultConfig(value);
    if(cfg&&(!state.wireChosen||core.permitted(value,state.config.wire,state.config.wraps))){
      state.atom=value;state.atomChosen=true;state.personalContextId=null;state.config=state.wireChosen?core.config(value,{...cfg,wire:state.config.wire,wraps:state.config.wraps,...core.wireSetup(value,state.config.wire,state.config.wraps)}):cfg;
      state.wireChosen=true;state.wirePlatformChosen=true;renderWire();
    }return;}
  if(id==='wireMaterial'){if(!value){setWireJourney({reset:true});return;}
    setWireJourney({wire:value});return;}
  if(id==='wireObjective'){setWireJourney({objective:value||null});return;}
  if(id==='atlasObjective'){
   if(objectives.some(x=>x[0]===value)){state.objective=value;state.goalLocked=true;api.setObjective(value);}
   renderAtomizer();el(id)?.focus({preventScroll:true});return;
  }
  if(id==='wireJourneyWraps'){setWireJourney({wraps:Number(value)});return;}
  if(id==='wireJourneyGoal'){setWireJourney({objective:value||null});return;}
  if(id==='wireJourneyFamily'){setWireJourney({family:value||null});return;}
  if(id==='wireJourneyLiquid'){
    const index=value?Number(value):null;
    if(setWireJourney({liquidIndex:index})&&index!==null){api.selectLiquid(index);renderWire();}
    return;
  }
  const field={wireMaterial:'wire',wireWraps:'wraps',wireSpacing:'spacing',wireAir:'air',wireBell:'bell',wireDiameter:'coilMm',wirePosition:'position',wirePower:'power',wireTemp:'temp',wireRegime:'regime',wireChipset:'chipset'}[id];
  if(field){
   if(['power','temp'].includes(field)&&!e.target.checkValidity()){el('wireValidation').textContent='Introdu o valoare în intervalul afișat. Configurația curentă este păstrată.';return;}
   const changed=['wraps','coilMm','power','temp'].includes(field)?Number(value):value;
   if(field==='wraps'){setWireJourney({wraps:changed});return;}
   setConfig({[field]:changed});renderWire();el(id)?.focus({preventScroll:true});
  }
 });
 document.addEventListener('toggle',e=>{
   if(e.target.classList?.contains('wire-extras-optional')&&e.target.open){
     const host=e.target.querySelector('[data-wire-extras-body]');
     if(host&&!host.dataset.loaded){host.innerHTML=renderWireExtrasContent();host.dataset.loaded='1';}
   }
   if(e.target.classList?.contains('wire-compatible-more'))state.wireShowAll=e.target.open;
   const id=e.target.dataset?.wireLiquids;
   if(id&&e.target.open){
     const cfg=wireConfig(id,state.config.wire);
     e.target.querySelector('.journey-liquid-list').innerHTML=liquidButtons(cfg);
   }
 },true);
 const route=window.location.hash.slice(1);if(['atomizer','wire'].includes(route))api.route(route,false);
}
window.RTA_ATLAS_MODULES={homeGallery,routes:['atomizer','wire'],show,init,state,personalPanel,personalCards,comparePersonal,personalDetail,inventory,historicalInventory,activeUnits,contextual,filteredAtoms,selectAtom,setConfig,clSnapshot,objectiveLabel,storedBuild,sameStored,physicalUnits,topLiquids,contextBar,workflow,hasLiquid,compatibleWireAtoms,wireConfig,buildLeads,remainingBuildLeads,fourBuildLeads,geometryFirst,geometryPair,geometryOverview,buildFacts,materialPaths,wireSavedBuilds,wirePalette,wireJourneyControls,wirePlatformMatches,wirePlatforms,setWireJourney,catalogCards};
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',init);
})();
