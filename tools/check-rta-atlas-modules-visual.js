'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const folder=path.resolve('artifacts/atlas-v02-mobile');fs.mkdirSync(folder,{recursive:true});
const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
async function shot(page,name){
 await page.waitForFunction(()=>{const active=document.querySelector('.page:not([hidden])');return !active||Number(getComputedStyle(active).opacity)>=.999;});
 await page.locator('.page:not([hidden]) img').evaluateAll(async imgs=>{for(const img of imgs){if(img.closest('details:not([open])'))continue;const b=img.getBoundingClientRect();if(b.width>0&&b.height>0&&b.top<innerHeight&&b.bottom>0){await img.decode();}}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
 await page.screenshot({path:path.join(folder,name),fullPage:false});
}
async function main(){
 const browser=await chromium.launch({...(
  process.env.RTA_CHROMIUM_EXECUTABLE?{executablePath:process.env.RTA_CHROMIUM_EXECUTABLE}:{channel:'chrome'}
 ),headless:true,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[360,800],[390,844],[1440,1000]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   // The six materials are shown first, with one (not two) guided flows.
   await page.goto('file://'+path.resolve('rta-lab/atlas-preview/index.html')+'#wire',{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#wireLibrary .wire-build-entry');
   check(await page.locator('#wireLibrary .wire-build-entry').count()===6,'Show six material cards with preferences');
   check(await page.locator('#wireLibrary .wire-card-preferences:visible').count()===0,'No atomizer preference data before selection');
   check(await page.locator('#wireLibrary .wire-card-coil svg').count()===6,'Show six coil diagrams');
   check(await page.locator('#wireLibrary .wire-card-preferences').count()===6,'Keep per-material preferences available after selection');
   check(await page.locator('#expWireWizard').count()===1,'Exactly one guided wizard');
   check(await page.locator('#wirePlatformCatalog').count()===0,'Do not expose atomizers before chosen liquid');
   check(await page.locator('#wireJourneyWraps').count()===0,'No duplicated wrap selector');
   check(await page.locator('#wireLibrary').textContent().then(t=>t.includes('7 spire')),'NiFe30/7 must be visibly preferred, while the historical six-wrap option remains selectable');
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Initial wire gallery fits mobile');
   await page.locator('#wireLibrary').scrollIntoViewIfNeeded();
   await shot(page,'wire-all-preferences-'+width+'.png');
   await page.locator('[data-wire-family="nife30"]').click();
   check(await page.locator('#expWireWraps option').count()===2,'NiFe30/7 preferred and /6 explicitly available for historical comparisons');
    check(await page.locator('#expWireWraps').inputValue()==='7','Default remains NiFe30/7');
   check(await page.locator('#expWireFinalAtoms').count()===0,'No premature atomizer results');
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Wire first selection fits viewport');
   await page.goto('file://'+path.resolve('rta-lab/atlas-preview/index.html')+'#atomizer',{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#atlasPlatform');
   check(await page.locator('#atlasBuilds').count()===0,'No atomizer details before explicit selection');
   await page.locator('#atlasPlatform').selectOption('gtr');
   check(await page.locator('#atlasBuilds .material-path').count()===3,'Default GTR must show three personal pairs without selecting a liquid');
   check(await page.locator('#atlasBuilds .material-path .material-build-facts').count()===6,'Default GTR must show six complete coil/air/chamber/power fact sets in three positions');
   check(await page.locator('#atlasBuilds .k1-dual-variant').count()===6,'Default GTR must show two variants each on 01, 02, 03');
   await page.locator('#atlasLiquidSearch').fill('Milestone Balcan Centenary Mods');
   await page.locator('#atlasLiquidSearch').press('Enter');
   await page.waitForTimeout(650);
   check(await page.locator('#pageAtomizer').isVisible(),'Hash deep link must open Atomizer Atlas');
   check(await page.locator('.platform-tile').count()===15,'All 15 active platforms must be available');
   check(await page.locator('[data-boro-owned="taifun-gaia-boro"]').count()===1,'GAIA Boro is inventoried independently without fake build rankings');
   if(width===390){
    const ids=await page.locator('#atlasPlatform option').evaluateAll(els=>els.map(x=>x.value));
    check(ids.filter(Boolean).length===15&&ids.includes('gaia')&&ids.includes('byka7plus')&&!['asylum','415','kv3'].some(id=>ids.includes(id)),'15 active platforms, no retired or sold models');
    for(const id of ['gaia','byka7plus']){
     await page.locator('#atlasPlatform').selectOption(id);
     check(await page.locator('#pageAtomizer .lab-personal').count()===1,'Personal record visible');
     check(await page.locator('#pageAtomizer #atlasBuilds').count()===1,'Full build model for '+id);
     check(await page.locator('#pageAtomizer [data-personal-build]').count()===(id==='gaia'?2:0),'Only GAIA has a reported pair');
     check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' record fits mobile');
    }
    await page.locator('#atlasPlatform').selectOption('gaia');
    check((await page.locator('#pageAtomizer .lab-preferred').innerText()).includes('Cameră conică'),'GAIA 28 GA preferred chamber');
    await page.locator('#pageAtomizer .lab-personal .lab-journal summary').click();
    const form=page.locator('form[data-lab-record="gaia"]');
    await form.locator('[name=unit]').selectOption('2');
    await form.locator('[name=build]').fill('K1 28 GA #2');
    await form.locator('[name=note]').fill('Test <b>local</b>');
    await form.locator('[type=submit]').click();
    check((await page.locator('[data-personal-history]').innerText()).includes('Test <b>local</b>'),'Save explicit local notes as text');
    await page.locator('#pageAtomizer [data-lab-go="duel"]').click();
    check(await page.locator('#pageDuel .lab-preferred').isVisible(),'Duel opens personal GAIA A/B');
    await page.locator('#pageDuel [data-personal-open="byka7plus"]').click();
    check(await page.locator('#pageAtomizer .lab-journal-entry').count()===0,'V7+ keeps a separate journal');
    check(await page.locator('#pageAtomizer [data-personal-wire]').count()===6,'V7+ six declared options, no simulation');
    await page.locator('#pageAtomizer [data-lab-go="wire"]').click();
    check(await page.locator('#pageWire [data-personal-wire]').count()===6,'Wire Lab opens the selected V7+ preferences');
    await page.locator('#pageWire [data-personal-open="gaia"]').click();
    check((await page.locator('[data-personal-history]').textContent()).includes('#2'),'GAIA unit history survives navigation');
    for(const id of ids.filter(key=>!['', 'gaia', 'byka7plus', 'gtone', 'gtr', 'kx', 'klp', 'dvarwcl', 'dvarwfl', 'muted', 'pmfree', 'pmstd', 'minister', 'diplomat', 'byka', 'byka7plus'].includes(key))){
     await page.locator('#atlasPlatform').selectOption(id);
     const remaining=await page.evaluate(()=>window.RTA_ATLAS_MODULES.remainingBuildLeads().map(x=>x.config.wire));
     check(await page.locator('#atlasBuilds .material-path').count()===1+remaining.length,id+' must have only the first dual K1 position plus surviving non-K1 positions');
     check(await page.locator('#atlasBuilds .material-path .material-build-facts>div').count()===(2+remaining.length)*5,id+' must display all 5 technical facts for each surviving configuration');
     check(await page.locator('#atlasBuilds .k1-dual-variant').count()===2,id+' must expose separate 28 GA and 29 GA configs in slot 01');
     check(await page.locator('#atlasBuilds .k1-dual-variant[data-geometry-ga="28"]').count()===1,id+' must expose 28 GA');
     check(await page.locator('#atlasBuilds .k1-dual-variant[data-geometry-ga="29"]').count()===1,id+' must expose 29 GA');
     check(await page.locator('#atlasBuilds [data-atlas-build]').count()>=2+remaining.length,id+' must expose both K1 handoffs plus the remaining non-K1 ones');
     const materials=await page.locator('#atlasBuilds .material-path').evaluateAll(els=>els.map(x=>x.dataset.buildWire));
     check(JSON.stringify(materials.slice(1))===JSON.stringify(remaining),id+' must preserve only non-K1 materials in original order');
     check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' cards overflow phone width');
    }
    // The retired model remains as a technical historical record only.
    check(await page.locator('#atlasPlatform option[value="asylum"]').count()===0,'Asylum excluded from active selector');
    for(const id of ['gtone', 'kx', 'klp', 'dvarwcl', 'dvarwfl', 'muted', 'pmfree', 'pmstd', 'minister', 'diplomat', 'byka', 'gtr']){
     await page.locator('#atlasPlatform').selectOption(id);
     const cards=page.locator('#atlasBuilds .k1-dual-variant');
     check((await cards.evaluateAll(items=>items.map(x=>x.dataset.buildWire+'/'+x.dataset.buildWraps).join(',')))==='k128/6,k129/6,nife30/7,nife52/6,k128/5,k129/5',id+' all three equal pairs');
     check(await page.locator('#atlasBuilds .material-path').count()===3,id+' three paired cards');
     check(await page.locator('#atlasBuilds .material-path .material-build-facts>div').count()===30,id+' all facts');
     check(await page.locator('#atlasBuilds .material-path [data-atlas-build]').count()===6,id+' six Wire Lab handoffs');
     const tcText=await page.locator('#atlasBuilds .k1-dual-card').nth(1).innerText();
     check(tcText.includes('TCR 320')&&tcText.includes('TCR 310'),id+' alloy-specific TCR');
     check((await page.locator('#atlasBuilds .k1-dual-card').first().innerText()).includes('PRIMA ALEGERE PERSONALĂ'),id+' visible personal priority');
     check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' no horizontal overflow');
    }
    check(await page.locator('#atlasAir').inputValue()==='both','GTR airflow preserved');
    const payload=await page.locator('#atlasBuilds [data-atlas-build]').first().getAttribute('data-atlas-build');
    await page.locator('#atlasBuilds [data-atlas-build]').first().click();
    check(await page.locator('#pageWire').isVisible(),'Atlas build must open Wire Lab');
    check(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config))===JSON.stringify(JSON.parse(decodeURIComponent(payload))),'Atlas to Wire Lab must preserve exact build');
    await page.locator('.bottom-tabs [data-route="atomizer"]').click();
    check(await page.locator('#pageAtomizer').isVisible(),'Return to Atlas after handoff must work');
   }
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Atlas horizontal overflow');
   // Photos load lazily. Bring the selected portrait into the viewport first,
   // then insist on successfully decoded real pixels (not merely an img node).
   await page.locator('.portrait-photo img').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const img=document.querySelector('.portrait-photo img');return img?.complete&&img.naturalWidth>0;});
   await shot(page,'atomizer-'+width+'.png');
   await page.locator('#atlasPlatform').selectOption('dvarwcl');
   await page.locator('.portrait-photo img').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const img=document.querySelector('.portrait-photo img');return img?.complete&&img.naturalWidth>0;});
   await page.waitForTimeout(700);
   check(await page.locator('.unit-row').count()===4,'Four CL profiles must remain distinct');
   check(await page.locator('.unit-row').first().textContent().then(t=>t.includes('Neînregistrat')),'Fresh test browser must not fabricate a physical mounting');
   await page.locator('#atlasSearch').fill('nonexistent-platform');
   check(await page.locator('.platform-tile').count()===0,'Missing search must show empty catalog');
   await page.locator('#atlasSearch').fill('Dvarw');
   check(await page.locator('.platform-tile').count()===2,'Search should match CL and FL independently');
   await page.locator('#atlasSearch').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForTimeout(400);
   await shot(page,'atomizer-search-'+width+'.png');
   await page.locator('[data-edit-wire]').click();
   // Expert editor is available only once an atomizer has been opened;
   // it does not duplicate the user-facing guided choice flow.
   check(await page.locator('#wireMaterial').count()===0,'No duplicate primary wire selector');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.selectAtom('klp');m.setConfig({wire:'nife30'});m.state.wirePlatformChosen=true;m.show('wire');});
   await page.locator('.wire-advanced summary').click();
   check(await page.locator('#wireWraps').inputValue()==='7','KLP Dicodes seven wraps');
   check(await page.locator('#wirePower').inputValue()==='13','KLP/7 generic TC ceiling');
   check(await page.locator('#wireTemp').inputValue()==='230','KLP/7 TC preset');
   await page.locator('.wire-product-photo').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await shot(page,'wire-material-photo-'+width+'.png');
   check(await page.locator('.wire-product-photo img').evaluate(img=>img.naturalWidth)===500,'Dicodes photograph must load');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.setConfig({wire:'nife52'});m.show('wire');});
   check(await page.locator('.wire-product-photo').count()===0,'Dicodes photograph must never represent NiFe52');
   check(await page.locator('#wireWraps').inputValue()==='6','NiFe52 remains six wraps');
   check(await page.locator('#wirePower').inputValue()==='13','NiFe52 own power limit');
   check(await page.locator('#wireTemp').inputValue()==='230','NiFe52 independent TC setting');
   const prior=await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config));
   if(await page.locator('.wire-advanced').getAttribute('open')===null)await page.locator('.wire-advanced summary').click();
   await page.locator('#wirePower').fill('200');await page.locator('#wirePower').press('Tab');
   check(await page.locator('#wireValidation').textContent().then(t=>t.includes('intervalul')),'Invalid energy explained');
   check(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config))===prior,'Invalid energy leaves config untouched');
   await page.locator('#wirePower').fill('14');await page.locator('#wirePower').press('Tab');
   check(await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.config.power)===14,'Valid power reconfigures current build');
   check(await page.evaluate(()=>!window.RTA_ATLAS_COLLECTION.activeAtoms.some(a=>a.id==='asylum')),'Asylum remains retired');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.selectAtom('415');m.setConfig({wire:'k128'});m.state.wirePlatformChosen=true;m.show('wire');});
   check(await page.locator('#wireWraps').inputValue()==='6','415 K1 28/6 second preference');
   check(await page.evaluate(()=>window.RTA_SENSORY_CORE.personalPreference(window.RTA_ATLAS_MODULES.state.config)?.tier)===2,'415 K1 is second');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.setConfig({wire:'nife30'});m.show('wire');});
   check(await page.locator('#wireWraps').inputValue()==='7','415 NiFe30 only seven');
   check(await page.locator('#wireWraps option').count()===2,'NiFe30/7 preferred, NiFe30/6 explicitly selectable for historical comparison');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.setConfig({wire:'nife52'});m.show('wire');});
   check(await page.locator('#wireWraps').inputValue()==='6','415 NiFe52 six');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.selectAtom('dvarwcl');m.state.wirePlatformChosen=true;m.show('wire');});
   await page.locator('#wireAir').selectOption('triple06');
   check(await page.locator('.coil-stage .air-beams').count()===3,'CL triple insert channels');
   await page.locator('#wireAir').selectOption('single12');
   check(await page.locator('.coil-stage .air-beams').count()===1,'CL single insert channel');
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.selectAtom('klp');m.state.wirePlatformChosen=true;m.show('wire');});
   if(await page.locator('.wire-advanced').getAttribute('open')!==null)await page.locator('.wire-advanced summary').click();
   await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(650);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Wire horizontal overflow');
   await shot(page,'wire-'+width+'.png');
   await page.locator('#pageWire [data-route="liquid"]').click();
   check(await page.locator('#selectedLiquid').textContent().then(t=>t.includes('Balkan Milestone')),'Cross-module navigation must retain liquid');
   if(await page.locator('#pageLiquid .open-builds').first().getAttribute('aria-expanded')!=='true')await page.locator('#pageLiquid .open-builds').first().click();
   const openCfg=await page.locator('#pageLiquid [data-wire-open]').first().getAttribute('data-wire-open');
   await page.locator('#pageLiquid [data-wire-open]').first().click();
   check(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config))===JSON.stringify(JSON.parse(decodeURIComponent(openCfg))),'Direct Wire opening must preserve every config field');
   await page.locator('#pageWire [data-route="liquid"]').click();
   await page.locator('#pageLiquid .card-detail [data-duel-pick]').first().click();
   check(await page.locator('#pageLiquid').isVisible(),'First selection must preserve the result list');
   check(await page.locator('[data-duel-open]').isDisabled(),'Comparison waits for two explicit selections');
   await page.locator('#pageLiquid .card-detail [data-duel-pick]').nth(1).click();
   check(await page.locator('#pageDuel').isVisible(),'Real result must open Duel');
   const duelSnapshot=await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_DUEL.state.left));
   await page.locator('[data-duel-edit="left"]').click();
   check(await page.locator('#pageWire').isVisible(),'Duel editor must use Wire Lab');
   if(await page.locator('.wire-advanced').getAttribute('open')===null)await page.locator('.wire-advanced summary').click();
   await page.locator('#wirePower').fill('15');await page.locator('#wirePower').press('Tab');
   check(await page.locator('[data-duel-update]').count()===1,'Return action must survive parameter rerenders');
   await page.locator('[data-duel-update]').click();
   check(await page.evaluate(()=>window.RTA_ATLAS_DUEL.state.left.power)===15,'Duel must receive the whole edited configuration');
   check(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_DUEL.state.left))!==duelSnapshot,'Edited configuration must change comparison');
   await page.locator('[data-duel-atom="right"]').selectOption('gtone');
   check(await page.locator('.duel-change').textContent().then(t=>t.includes('variabile')),'Multiple-variable caveat must be visible');
   await page.locator('#duelOnlyDifferences').click();
   check(await page.locator('#duelOnlyDifferences').getAttribute('aria-pressed')==='true','Difference filter must be interactive');
   await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(650);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Duel horizontal overflow');
   await shot(page,'duel-'+width+'.png');
   await page.locator('#duelIsolation').selectOption('power');
   check(await page.locator('.duel-change').textContent().then(t=>t.includes('Aceeași configurație')),'Isolated comparison must start with equal whole configurations');
   await page.locator('[data-duel-edit="right"]').click();
   if(await page.locator('.wire-advanced').getAttribute('open')===null)await page.locator('.wire-advanced summary').click();
   check(await page.locator('#wireWraps').isDisabled()&&await page.locator('#wireAir').isDisabled()&&await page.locator('#wireBell').isDisabled(),'All unrelated expert build variables must be locked');
   check(await page.locator('#wirePower').isEnabled(),'The isolated variable remains editable');
   await page.locator('#wirePower').fill('14');await page.locator('#wirePower').press('Tab');
   await page.locator('[data-duel-update]').click();
   check(await page.locator('.duel-change').textContent().then(t=>t.includes('o singură variabilă: Putere')),'Duel must explain the one-variable comparison');
   await page.locator('[data-duel-results]').click();await page.waitForTimeout(500);await shot(page,'duel-isolated-'+width+'.png');
   await page.locator('#duelIsolation').selectOption('');
   await page.locator(width<760?'.bottom-tabs [data-route="market"]':'.top-nav [data-route="market"]').click();
   check(await page.locator('#pageMarket').isVisible(),'Market navigation must open the real module');
   check(await page.locator('.bottom-tabs button').count()===6,'All six modules must be directly navigable');
   const liquidBefore=await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.liquidIndex);
   for(const [category,count] of [['NET simplu',10],['NET complex',10],['Tutun simplu',10],['Tutun complex',10]]){
    await page.locator('[data-market-category="'+category+'"]').click();
    check(await page.locator('.market-card').count()===count,'Market count '+category+' must reflect actual source records');
    check(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.liquidIndex)===liquidBefore,'Market browsing must not substitute the selected liquid');
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Market overflow '+category);
    if(category!=='NET simplu')await shot(page,'market-'+category.toLowerCase().replaceAll(' ','-')+'-'+width+'.png');
   }
   await page.locator('[data-market-category="NET simplu"]').click();
   await page.waitForTimeout(400);await shot(page,'market-'+width+'.png');
   await page.locator('[data-market-profile="lt-single-latakia"]').click();
   check(await page.locator('#selectedLiquid').textContent().then(t=>t.includes('profil din review')),'Unmatched edition is an explicit source profile');
   check(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.currentLiquid().sourceReview)==='lt-single-latakia','Exact source identity remains attached');
   check(await page.locator('#resultCards .result-card').count()===3,'Reviewed profile must produce three platforms');
   check(await page.evaluate(()=>window.RTA_LIQUIDS.length)===700,'No 701st liquid from Market profile');
   await page.locator(width<760?'.bottom-tabs [data-route="market"]':'.top-nav [data-route="market"]').click();
   await page.locator('.market-trail summary').first().click();
   await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.market-trail[open] ol')).opacity)===1);
   check(await page.locator('.market-trail').first().textContent().then(t=>t.includes('2025-04-30')&&t.includes('Selene')),'Date and source author must be visible');
   await page.locator('.market-card').first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await shot(page,'market-source-'+width+'.png');
   const visualCard=page.locator('[data-market-id="lt-single-kentucky"]');
   await visualCard.locator('.market-trail summary').click();
   await visualCard.locator('.market-review-visual').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await shot(page,'market-review-visual-'+width+'.png');
   check(await visualCard.locator('.market-review-visual img').evaluate(img=>img.naturalWidth)===1024,'Original Kentucky review image must load');
   check(await visualCard.locator('figcaption').textContent().then(t=>t.includes('ediția evaluată')),'Review image must not impersonate a current lot');
   await page.locator('#marketSearch').fill('nonexistent-product');
   check(await page.locator('.market-card').count()===0,'Market missing search must not invent a result');
   await page.locator('#marketSearch').fill('Prelude');
   check(await page.locator('.market-card').count()===1,'Explicit alias search must identify the correct record');
   await page.waitForFunction(()=>{const img=document.querySelector('.market-photo img');return img?.complete&&img.naturalWidth>0;});
   await page.locator('.market-photo img').evaluate(async img=>{await img.decode();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   check(await page.locator('.market-photo figcaption').textContent().then(t=>t.includes('Ambalaj actual')),'Current packaging must not impersonate the reviewed edition');
   await page.locator('#marketSearch').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await shot(page,'market-photo-'+width+'.png');
   await page.locator('[data-market-explore="bn-prelude"]').click();
   check(await page.locator('#pageLiquid').isVisible(),'Explicit explore action must open Liquid Match');
   check(await page.locator('#selectedLiquid').textContent().then(t=>t.includes('Virginia')),'Market must transfer the associated repertoire without adding a liquid');
   check(await page.evaluate(()=>window.RTA_LIQUIDS.length)===700,'Catalog must stay at 700');
   await page.locator('.free-profile summary').click();
   await page.locator('#freeProfileName').fill('W'.repeat(80));
   await page.locator('#freeProfileForm button[type="submit"]').click();
   await page.waitForTimeout(600);
   check(await page.locator('#resultsSummary').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Long profile name must wrap in result context');
   check(await page.locator('#selectedLiquid').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Long profile name must wrap in selected label');
   await shot(page,'long-profile-'+width+'.png');
   await page.locator('.free-profile summary').click();
   await page.locator('#freeProfileName').fill('Profil propriu de test');
   await page.locator('#freeProfileClass').selectOption('NET complex');
   await page.locator('input[name="freeTag"][value="latakia"]').check();
   await page.locator('input[name="freeTag"][value="layers"]').check();
   await page.locator('#freeProfileForm button[type="submit"]').click();
   check(await page.locator('#selectedLiquid').textContent().then(t=>t.includes('profil declarat')),'Free profile must be explicitly identified');
   await page.locator('#liquidObjective').selectOption('th');
   check(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.effectiveGoal())==='th','Liquid objective must update shared state');
   await page.locator(width<760?'.bottom-tabs [data-route="atomizer"]':'.top-nav [data-route="atomizer"]').click();
   check(await page.locator('#atlasObjective').inputValue()==='th','Atlas must inherit the explicit objective');
   check(await page.locator('#pageAtomizer .atlas-context').textContent().then(t=>t.includes('Profil propriu de test')),'Atlas must retain the free profile');
   await page.locator('[data-edit-wire]').click();
   // Entering from Atlas keeps the material gallery compact; test the actual
   // user route to change wire instead of clicking a hidden card.
   const wireDisclosure=page.locator('#pageWire .wire-gallery-disclosure');
   check(await wireDisclosure.count()===1,'A preselected Wire Lab shows one material-change disclosure');
   check(await wireDisclosure.getAttribute('open')===null,'Preselected gallery starts collapsed, not duplicated');
   await wireDisclosure.locator('summary').click();
   check(await wireDisclosure.locator('[data-wire-family]').count()===6,'All six materials remain accessible on demand');
   await wireDisclosure.locator('[data-wire-family="k128"]').click();
   await page.locator('[data-exp-final-choice="first"]').click();
   await page.locator('[data-exp-goal="smooth"]').click();
   check(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.effectiveGoal())==='smooth','Wire objective must update common context');
   await page.locator(width<760?'.bottom-tabs [data-route="duel"]':'.top-nav [data-route="duel"]').click();
   check(await page.locator('#pageDuel .atlas-context').textContent().then(t=>t.includes('Profil propriu de test')&&t.includes('Finețe')),'Duel must retain free profile and shared objective');
   await page.locator('#pageDuel [data-route="liquid"]').first().click();
   check(await page.locator('#liquidObjective').inputValue()==='smooth','Liquid controls must reflect the objective chosen in Wire');
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(450);
   await shot(page,'free-profile-'+width+'.png');
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Free profile horizontal overflow');
   const playing=await page.locator('.wave').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).strokeDashoffset));await page.waitForTimeout(450);
   check(JSON.stringify(await page.locator('.wave').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).strokeDashoffset)))!==JSON.stringify(playing),'Scene must visibly animate before pause');
   await page.locator('#scenePause').click();await page.waitForTimeout(120);
   check(await page.locator('#scenePause').getAttribute('aria-pressed')==='true','Liquid Cinema pause must be explicit');
   const wavesBefore=await page.locator('.wave').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).strokeDashoffset));await page.waitForTimeout(450);
   check(JSON.stringify(await page.locator('.wave').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).strokeDashoffset)))===JSON.stringify(wavesBefore),'Paused scene must stay static');
   await page.locator('#scenePause').click();
   await page.locator('.free-profile summary').click();await page.locator('#returnCatalog').click();
   check(await page.locator('#selectedLiquid').textContent().then(t=>t.includes('Virginia')),'Return restores the explicit preceding catalog liquid');
   check(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.freeProfile)===null,'Catalog return clears only the free profile');
   if(width===1440){
    await page.locator('.top-nav [data-route="home"]').click();await shot(page,'home-1440.png');
    await page.locator('.top-nav [data-route="liquid"]').click();await shot(page,'liquid-1440.png');
   }
   if(width===390){
    const liveFile='file://'+path.resolve('rta-lab/atlas/index.html');
    for(const id of ['gaia','byka7plus']){
     await page.goto(liveFile+'?personal='+id+'#atomizer',{waitUntil:'domcontentloaded'});
     await page.waitForSelector('#pageAtomizer .lab-personal');
     check(await page.locator('#atlasPlatform').inputValue()===id,'Direct link must select '+id);
     check(await page.locator('#pageAtomizer .lab-preferred').count()===(id==='gaia'?1:0),'Keep GAIA preference separate from V7+');
     await page.locator('#pageAtomizer '+(id==='gaia'?'.lab-observation':'.lab-personal')).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
     await shot(page,'personal-'+id+'-'+width+'.png');
    }
    await page.locator('.bottom-tabs [data-route="home"]').click();
    check(await page.locator('#k1Overview .atom-select-tile').count()===15,'Home gallery has all fifteen owned models');
    check(await page.locator('#k1Overview .atom-select-tile img').count()===15,'Every entry uses a real photo');
    for(const image of await page.locator('#k1Overview .atom-select-tile img').all()){await image.scrollIntoViewIfNeeded();check(await image.evaluate(async el=>{await el.decode();return el.naturalWidth>0;}),'Actual photo decodes on every home tile');}
    check(await page.locator('#k1Overview .k1-reference-table').count()===0,'No unsolicited configuration table on home');
    await page.locator('#gaiaQuick').click();
    check(await page.locator('#atlasPlatform').inputValue()==='gaia','Open favorite from home');
   }
   check(errors.length===0,'Module page errors: '+errors.join(' | '));
   await context.close();
  }
  console.log('ATLAS MODULE VISUAL PASS: mobile/desktop deep links, catalog search, real photos, independent CL entries, wire/airflow interactions, bounds, KLP alloy isolation and context preserved.');
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
