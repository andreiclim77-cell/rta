'use strict';
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve('.'),folder=path.resolve('artifacts/atlas-v02-mobile');fs.mkdirSync(folder,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));});
async function shot(page,name){await page.waitForFunction(()=>{const p=document.querySelector('.page:not([hidden])');return !p||Number(getComputedStyle(p).opacity)>=.999;});await page.locator('.page:not([hidden]) img').evaluateAll(async images=>{for(const img of images){if(img.closest('details:not([open])'))continue;const b=img.getBoundingClientRect();if(b.height>0&&b.top<innerHeight&&b.bottom>0)await img.decode();}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});await page.screenshot({path:path.join(folder,name)});}
async function chartShot(page,locator,name){await locator.evaluate(el=>{const header=document.querySelector('.mast')?.getBoundingClientRect().height||60;scrollTo({top:Math.max(0,scrollY+el.getBoundingClientRect().top-header-12),behavior:'instant'});});await locator.screenshot({path:path.join(folder,name)});}
async function main(){await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=process.env.RTA_ATLAS_LIVE_ORIGIN||'http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});try{
 for(const [width,height] of [[360,800],[390,844],[1440,1000]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const storageKey='rta-cl-physical-units-v1-20261014',saved=JSON.stringify({schema:1,units:[{saved:{atom:'dvarwcl',wire:'k128',wraps:6},draft:{atom:'dvarwcl',wire:'k128',wraps:5}},{saved:null,draft:null},{saved:{atom:'dvarwcl',wire:'k129',wraps:5},draft:null}]});
  await page.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,value);},{key:storageKey,value:saved});
  await page.goto(origin+'/rta-lab/atlas/');await page.waitForSelector('#matchButton',{state:'attached'});
  assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('atlas-loading')),false,'Ready app must finish its loading state');
  const nav=width<760?'.bottom-tabs':'.top-nav';
  assert.equal(await page.locator('a[href*="view=v10"],a[href*="#atomExplorer"]').count(),0,'Atlas must not expose the old interface');
  await page.locator(nav+' [data-route="atomizer"]').click();await page.locator('#atlasPlatform').selectOption('klp');
  await page.locator(nav+' [data-route="wire"]').click();await page.locator('[data-wire-family="nife52"]').click();
  assert.equal(await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.config.wire),'nife52','Selected material follows user choice');
  assert.equal(await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.atom),'klp','Atlas atom context persists until final guided choice');
  assert.equal(await page.locator('#expWireFinalAtoms').count(),0,'No atomizers before choosing goal and liquid');
  await page.goto(origin+'/rta-lab/atlas/');await page.waitForSelector('#matchButton',{state:'attached'});
  await page.locator(nav+' [data-route="wire"]').click();
  assert.equal(await page.locator('#wireLibrary [data-wire-family]').count(),6,'All materials shown at entrance');
  assert.equal(await page.locator('#expWireWizard').count(),1,'Single wizard');
  assert.equal(await page.locator('#wirePlatformCatalog').count(),0,'No duplicate early platform grid');
  for(const wire of ['k128','k129','k1clap','ssclap','nife30','nife52']){
   // The six-wire gallery is intentionally collapsed after any selection.
   // Reopen it using the visible summary to change material again.
   const disclosure=page.locator('#pageWire .wire-gallery-disclosure');
   if(await disclosure.count()&&await disclosure.getAttribute('open')===null)
    await disclosure.locator('summary').click();
   await page.locator('#wireLibrary [data-wire-family="'+wire+'"]').click();
   assert.equal(await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.config.wire),wire);
   assert.ok(await page.locator('#expWireWraps option').count()>=1);
   if(wire==='nife30'){
     assert.deepEqual(await page.locator('#expWireWraps option').evaluateAll(els=>els.map(x=>x.value)),['6','7'],'Only the preferred /7 and historical /6 options should be selectable');
     assert.equal(await page.locator('#expWireWraps').inputValue(),'7','NiFe30/7 stays the active default');
    }
  }
  await shot(page,'flow-wire-first-'+width+'.png');
  await page.locator('[data-exp-final-choice="first"]').click();
  await page.locator('[data-exp-goal="complete"]').click();
  const example=await page.evaluate(()=>({index:0,family:window.RTA_LIQUIDS[0].class}));
  await page.locator('[data-exp-family="wire"][data-exp-value="'+example.family+'"]').click();
  await page.locator('#expWireLiquid').selectOption(String(example.index));
  assert.equal(await page.locator('#expWireFinalAtoms > .exp-top-atoms > article').count(),3);
  await page.locator('#expWireFinalAtoms > .exp-top-atoms button').first().click();
  assert.equal(await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.wirePlatformChosen),true);
  await page.locator('#atlasBack').click();await page.waitForFunction(()=>window.RTA_ATLAS_PREVIEW.state.route==='home');
  await page.locator(nav+' [data-route="atomizer"]').click();await page.locator('#atlasPlatform').selectOption('klp');
  assert.deepEqual(await page.locator('#atlasBuilds .material-path').evaluateAll(cards=>cards.map(el=>el.dataset.buildWire)),['k128+k129','nife30+nife52','k128+k129'],'Three paired personal positions');
  const configurations=page.locator('#atlasBuilds .k1-dual-variant, #atlasBuilds .material-path:not(.k1-dual-card)');
  assert.deepEqual(await configurations.evaluateAll(els=>els.map(el=>el.dataset.buildWire)),['k128','k129','nife30','nife52','k128','k129'],'Six exact coils');
  assert.equal(await configurations.locator('[data-atlas-build]').count(),6,'Each configuration opens its own build');
  for(const card of await configurations.all()){
   // Personal-first build cards can intentionally differ from generic wireConfig().
   // Verify the exact encoded build used by this card and its one-click Wire handoff.
   const raw=await card.locator('[data-atlas-build]').getAttribute('data-atlas-build');
   const cfg=JSON.parse(decodeURIComponent(raw));
   assert.equal(cfg.wire,await card.getAttribute('data-build-wire'),'Card wire must equal transfer payload');
   assert.equal(String(cfg.wraps),await card.getAttribute('data-build-wraps'),'Card wraps must equal transfer payload');
   assert.equal(cfg.air,await card.getAttribute('data-build-air'),'Card insert must equal transfer payload');
   const actual=await card.locator('[data-journey-liquid]').evaluateAll(buttons=>buttons.map(b=>Number(b.dataset.journeyLiquid)));
   const expected=await page.evaluate(cfg=>{
    const m=window.RTA_ATLAS_MODULES;
    return window.RTA_ATLAS_SEARCH.top(cfg,m.state.objective,5).map(r=>r.index);
   },cfg);
   assert.deepEqual(actual,expected,'Each card must show exact top-five for its own coil/air/material');
  }
  await page.locator('.material-paths').scrollIntoViewIfNeeded();await shot(page,'flow-atlas-three-wires-'+width+'.png');
  await page.goto(origin+'/rta-lab/atlas/');await page.waitForSelector('#matchButton',{state:'attached'});
  assert.equal(await page.locator('.mast a[href*="view=v10"]').count(),0,'Legacy interface must not compete in the Atlas header');
  await page.locator('.primary-action').click();
  assert.equal(await page.locator('#liquidSearch').inputValue(),'');
  assert.equal(await page.locator('#matchButton').isDisabled(),true);
  assert.equal(await page.locator('.result-card').count(),0);
  assert.equal(await page.locator('.live-scene').isVisible(),false);
  const firstField=await page.locator('#liquidSearch').boundingBox();assert.ok(firstField.y>=50&&firstField.y+firstField.height<height-60,'Liquid choice must be in the first viewport');
  await shot(page,'liquid-first-empty-'+width+'.png');
  assert.equal(await page.locator('.quick-liquids').count(),0,'Fixed three-liquid demos must be removed');
  await page.locator('#clearSearch').click();await page.locator('[data-liquid-picker="liquid"] .liquid-facets summary').click();
  await page.locator('[data-liquid-picker="liquid"] [data-lp-filter="family"]').selectOption('NET complex');await page.locator('[data-liquid-picker="liquid"] [data-lp-filter="brand"]').selectOption('Centenary Mods');await page.locator('#liquidSearch').fill('Milestone Balkan');
  assert.ok(await page.locator('#liquidSuggestions [data-lp-index]').count()>0);await page.locator('#liquidSearch').press('Enter');
  assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.currentLiquid().name),'Balkan Milestone');
  assert.equal(await page.locator('#matchButton').isEnabled(),true);assert.equal(await page.locator('.result-card').count(),3);assert.equal(await page.locator('.live-scene').isVisible(),true);
  await page.locator('#liquidSearch').fill('Virgnia');assert.ok(await page.locator('[data-liquid-picker="liquid"] [data-lp-count]').textContent().then(t=>t.includes('Nicio potrivire exactă')||t.includes('0 din')));await page.locator('#liquidSearch').press('Escape');await page.locator('#liquidSearch').press('Enter');assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.currentLiquid().name),'Balkan Milestone');
  await page.locator('#liquidSearch').fill('Milestone Balkan');await shot(page,'smart-liquid-'+width+'.png');await page.locator('#liquidSearch').press('Escape');
  assert.equal(await page.locator('#liquidComparison .comparison-track').count(),21,'Three actual atomizers on seven model signals');
  await page.locator('[data-compare-atoms]').click();await chartShot(page,page.locator('#liquidComparison .sensory-comparison'),'flow-liquid-comparison-'+width+'.png');
  await page.locator(nav+' [data-route="atomizer"]').click();
  await page.locator('#atlasPlatform').selectOption('klp');await page.locator('#atlasWire').selectOption('k128');await page.locator('#atlasObjective').selectOption('th');
  const assertTop=async()=>assert.equal(await page.evaluate(()=>JSON.stringify([...document.querySelectorAll('#atlasTopLiquids [data-context-liquid]')].map(b=>Number(b.dataset.contextLiquid)))===JSON.stringify(window.RTA_ATLAS_SEARCH.top(window.RTA_ATLAS_MODULES.state.config,window.RTA_ATLAS_MODULES.state.objective,5).map(r=>r.index))),true,'Top five must follow the exact current full config and objective');
  await assertTop();await page.locator('#atlasTopLiquids').scrollIntoViewIfNeeded();await shot(page,'smart-atlas-top5-'+width+'.png');
  await page.locator('#atlasWire').selectOption('nife52');await page.locator('#atlasObjective').selectOption('layers');await assertTop();
  let config=await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config));
  const choose=async(prefix,index)=>{const l=await page.evaluate(i=>window.RTA_LIQUIDS[i],index);await page.locator('#'+prefix+'LiquidSearch').fill(l.brand+' '+l.name);const opt=page.locator('#'+prefix+'LiquidOptions [data-lp-index="'+index+'"]');if(await opt.count()===0){await page.locator('#'+prefix+'LiquidOptions [data-lp-page="1"]').click();}await opt.click();assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.liquidIndex),index);};
  await choose('atlas',619);assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.route),'atomizer');assert.equal(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config)),config);await assertTop();await chartShot(page,page.locator('.material-paths .sensory-comparison'),'flow-atlas-comparison-'+width+'.png');await page.evaluate(()=>scrollTo(0,0));await shot(page,'smart-atlas-picker-'+width+'.png');
  await page.locator(nav+' [data-route="wire"]').click();
  await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.selectAtom('dvarwcl');m.setConfig({wire:'k128',air:'triple06'});m.state.wirePlatformChosen=true;m.show('wire');});
  config=await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config));
  await page.evaluate(()=>{window.RTA_ATLAS_PREVIEW.selectLiquid(0);window.RTA_ATLAS_MODULES.show('wire');});
  assert.equal(await page.evaluate(()=>JSON.stringify(window.RTA_ATLAS_MODULES.state.config)),config);assert.equal(decodeURIComponent(await page.locator('#pageWire [data-duel-pick]').first().getAttribute('data-duel-pick')),config,'Current Wire configuration must be the actual Duel payload');assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.route),'wire');const extras=page.locator('#pageWire .wire-extras-optional');if(await extras.count())await extras.locator('summary').click();await chartShot(page,page.locator('#pageWire .wire-extras-optional .sensory-comparison').first(),'flow-wire-comparison-'+width+'.png');await shot(page,'smart-wire-picker-'+width+'.png');
  await page.locator(nav+' [data-route="duel"]').click();await page.locator('[data-duel-confirm="left"]').click();await page.locator('[data-duel-confirm="right"]').click();
  const duel=await page.evaluate(()=>JSON.stringify([window.RTA_ATLAS_DUEL.state.left,window.RTA_ATLAS_DUEL.state.right,window.RTA_ATLAS_DUEL.state.picked]));await choose('duel',619);await page.locator('#duelObjective').selectOption('smooth');assert.equal(await page.evaluate(()=>JSON.stringify([window.RTA_ATLAS_DUEL.state.left,window.RTA_ATLAS_DUEL.state.right,window.RTA_ATLAS_DUEL.state.picked])),duel);assert.equal(await page.evaluate(()=>window.RTA_ATLAS_DUEL.compare().liquid===window.RTA_LIQUIDS[619]),true);await page.evaluate(()=>scrollTo(0,0));await shot(page,'smart-duel-picker-'+width+'.png');await chartShot(page,page.locator('#pageDuel .sensory-comparison'),'flow-duel-comparison-'+width+'.png');
  await page.locator(nav+' [data-route="market"]').click();await page.locator('[data-market-category="all"]').click();await page.locator('#marketSearch').fill('Tribeca Halo');assert.equal(await page.locator('.market-card').count(),1);
  const kept=await page.evaluate(()=>JSON.stringify([window.RTA_ATLAS_PREVIEW.state.liquidIndex,window.RTA_ATLAS_MODULES.state.config,window.RTA_ATLAS_DUEL.state.left,window.RTA_ATLAS_DUEL.state.right]));
  for(const previous of ['duel','wire','atomizer','liquid','home']){
   assert.equal(await page.locator('#atlasBack').isVisible(),true);await page.locator('#atlasBack').click();await page.waitForFunction(route=>window.RTA_ATLAS_PREVIEW.state.route===route,previous);
   assert.equal(await page.evaluate(()=>JSON.stringify([window.RTA_ATLAS_PREVIEW.state.liquidIndex,window.RTA_ATLAS_MODULES.state.config,window.RTA_ATLAS_DUEL.state.left,window.RTA_ATLAS_DUEL.state.right])),kept,'Back must retain liquid and all configurations');
  }
  assert.equal(await page.locator('#atlasBack').isVisible(),false);
  await page.locator(nav+' [data-route="wire"]').click();
  // Navigation back intentionally preserves a previously chosen atomizer.
  // Without such a choice the advanced context stays hidden, but if the
  // atomizer is already confirmed the controls must remain available.
  const atomWasChosen=await page.evaluate(()=>window.RTA_ATLAS_MODULES.state.wirePlatformChosen);
  assert.equal(await page.locator('#pageWire .context-settings').isVisible(),atomWasChosen,
    'Wire contextual controls must exactly follow whether an atomizer has been confirmed');
  if(!atomWasChosen){
   // Exercise a final explicit atomizer confirmation without altering any
   // selected build, liquid or Duel configuration in the Back-stack test.
   await page.evaluate(()=>{const m=window.RTA_ATLAS_MODULES;m.state.wireChosen=true;m.state.wirePlatformChosen=true;m.show('wire');});
  }
  assert.equal(await page.locator('#pageWire .context-settings').isVisible(),true,
    'Wire contextual settings must be available after atomizer confirmation');
  await page.locator('#pageWire .context-settings summary').click();
  await page.locator('#pageWire [data-context-field="moment"]').selectOption('coffee');
  assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.route),'wire');assert.equal(await page.evaluate(()=>window.RTA_ATLAS_PREVIEW.state.moment),'coffee');
  assert.equal(await page.evaluate(()=>JSON.stringify([window.RTA_ATLAS_PREVIEW.state.liquidIndex,window.RTA_ATLAS_MODULES.state.config,window.RTA_ATLAS_DUEL.state.left,window.RTA_ATLAS_DUEL.state.right])),kept,'Context edits must preserve configurations');
  await page.evaluate(()=>scrollTo(0,0));await shot(page,'flow-wire-context-'+width+'.png');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),saved);
  // Old installed launch URLs now land in Atlas; explicit V10 and its tool anchors still work.
  await page.goto(origin+'/rta-lab/?v=10');await page.waitForURL(/\/rta-lab\/atlas\/\?v=guided-20261015$/);await page.waitForSelector('#matchButton',{state:'attached'});
  await page.goto(origin+'/rta-lab/?view=v10');await page.waitForFunction(()=>window.RTA_LIQUIDS?.length===620&&window.RTA_HOME_UI);assert.ok(page.url().includes('?view=v10'));
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),saved);assert.equal(errors.length,0,errors.join(' | '));await context.close();
 }
 const recovering=await browser.newContext({viewport:{width:390,height:844}}),recoverPage=await recovering.newPage();let aborted=0;
 await recovering.route('**/catalog.js?*',route=>{if(aborted++===0)return route.abort();return route.continue();});
 await recoverPage.goto(origin+'/rta-lab/atlas/#liquid');await recoverPage.waitForFunction(()=>!!window.RTA_ATLAS_PREVIEW&&window.RTA_LIQUIDS?.length===700&&!document.querySelector('.atlas-unavailable'),null,{timeout:30000});
 assert.ok(aborted>=1,'The first incomplete load must actually be injected');assert.equal(await recoverPage.locator('#liquidSearch').inputValue(),'');assert.equal(await recoverPage.locator('.result-card').count(),0);
 await shot(recoverPage,'flow-recovered-incomplete-390.png');await recovering.close();
 const missingModule=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await missingModule.route('**/duel.js?*',route=>route.abort());const missingPage=await missingModule.newPage();await missingPage.goto(origin+'/rta-lab/atlas/');await missingPage.waitForSelector('.atlas-unavailable');await missingPage.locator('.identity').click();assert.equal(await missingPage.locator('.page:not([hidden])').count(),0,'A missing instrument must not appear as a complete application');assert.equal(await missingPage.locator('#atlasLoading').isVisible(),false);await shot(missingPage,'flow-missing-module-390.png');await missingModule.close();
 console.log('ATLAS FILTERS VISUAL PASS: explicit liquid-first entry, wire-first full compatibility, three material paths with exact top-five liquids, model charts, inline context, Back with state/CL preservation, incomplete-load recovery and current entry.');
}finally{await browser.close();await new Promise(r=>server.close(r));}}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
