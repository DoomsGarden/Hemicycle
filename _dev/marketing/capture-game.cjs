'use strict';
// Isolated local demo account. Never signs in, writes production, or edits game code.
const fs=require('node:fs'),a=require('node:assert/strict'),{chromium}=require('playwright'),legal=require('../../js/legal-documents.js'),catalog=require('../../js/orator-catalog.js'),actions=require('../../js/action-cards.js').cards;
const base=new URL(process.env.HEMICYCLE_MARKETING_BASE||'http://127.0.0.1:8055/Hemicycle/');
const injection=`window.PromoScenes={ready:()=>ACCOUNT_ENTRY_READY,render:async function(scene){
 HemicycleExpansionEvent.all.forEach(event=>lsSet(eventNoticeKey(event),HemicycleEventPresenter.dismissal(event,Date.now())));
 clearAI();clearBattleClock();closeModal();G=null;
 if(scene==='inicio'){go('menu');MENU_FEATURED=['mario-draghi','barack-obama','sergey-lavrov'];paint();}
 if(scene==='coleccion'){COL_MODE='oradores';CABINET_EDIT=null;COL_FILTER_OPEN=false;FIL={q:'',r:'',d:'',country:''};go('coleccion');}
 if(scene==='gabinete'){loadSelectedCabinet();go('builder',{mode:'normal'});}
 if(scene==='sobres'){STORE_COUNTRY='IT';go('tienda');}
 if(scene==='liga')go('liga');
 if(scene==='mercado'){lsSet('hemiciclo_market_tutorial_v1:'+backupSnapshot().identity.id,{status:'completed'});go('mercado');}
 if(scene==='profile'||scene==='editor'){go('menu');await HemicycleCosmeticUI.prepare('menu','hologram');var demo=D();demo.cosmetics.menu='hologram';saveD(demo);HemicycleCosmeticUI.apply(demo);await HemicycleUIPreferences.selectTypeface('cats');PLAYER_PROFILE.open();if(scene==='editor')document.querySelector('[data-profile=edit]').click();}
 if(scene==='combate'){
  loadSelectedCabinet();newBattle('normal');clearAI();clearBattleClock();if(HemicycleCoinToss.cancel)HemicycleCoinToss.cancel();
  var p=mk(BYID['mario-draghi'],true,'p'),p2=mk(BYID['yolanda-diaz'],false,'p'),e=mk(BYID['sergey-lavrov'],true,'e'),e2=mk(BYID['christian-lindner'],false,'e');
  p.enteredTurn=2;HemicycleActionStatus.grant(p,'strength',1,2,4,0);p2.enteredTurn=1;p2.guard=true;p2.ready=false;e.enteredTurn=1;e2.enteredTurn=2;e2.guard=true;e2.ready=false;
  G.leader={p:p,e:e};G.field={p:[p,p2],e:[e,e2]};G.n=7;G.turns={p:4,e:3};G.first='p';G.side='p';G.votes={p:52,e:41};G.tdp={p:4,e:2};G.tdpMax={p:6,e:5};G.rival='Coalición Improbable';G.sel=null;G.move=null;G.turnDeadline=Date.now()+80000;
  G.hand.p=[mk(BYID['angela-merkel'],false,'p'),mk(BYID['gabriel-rufian'],false,'p'),{uid:'promo-action',k:'receso',n:BYID.receso.n,r:BYID.receso.r,c:BYID.receso.cost,action:true,a:0,h:0,hm:0,v:0,ready:false}];
  G.deck.p=[mk(BYID['barack-obama'],false,'p')];G.log=[];BATTLE_LOG_OPEN=false;await HemicycleCosmeticUI.prepare('mat','cats');await HemicycleCosmeticUI.prepare('mat','classic');go('battle');clearAI();clearBattleClock();
 }
 return scene;
}};function boot(){`;
const gameVersion=fs.readFileSync('index.html','utf8').match(/var VERSION='([^']+)'/)[1];
const captureDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
const names=['inicio','combate','coleccion','gabinete','sobres','liga','mercado'];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const c=await b.newContext({viewport:{width:393,height:851},deviceScaleFactor:2,reducedMotion:'reduce',serviceWorkers:'block'});
 await c.addInitScript(({legal,cards,actions,demoXP,demoAppearance})=>{
  const ids=['alberto-nunez-feijoo','yolanda-diaz','angela-merkel','gabriel-rufian','barack-obama','keir-starmer','christian-lindner','mark-spencer'];
  const first=new Set([...ids,'mario-draghi','sergey-lavrov']);
  const countries=['IT','RU','GB','DE','FR','ES'];
  for(const country of countries){
   for(const rarity of ['comun','raro','especial','legendario']){
    const available=cards.filter(c=>c.country===country&&c.r===rarity);
    for(const card of available.filter((c,i)=>i%Math.max(1,Math.floor(available.length/5))===0).slice(0,6))first.add(card.id);
   }
  }
  localStorage.setItem('hemicycle_legal_acceptance_v1',JSON.stringify({id:crypto.randomUUID(),version:legal.version,hash:legal.hash,accepted:true,acceptedAt:new Date().toISOString(),ageBand:'18+',syncedAccounts:[]}));
  for(const key of ['hemiciclo_tutorial_v1','hemiciclo_menu_tutorial_v1','hemiciclo_market_tutorial_v1'])localStorage.setItem(key,JSON.stringify({status:'completed'}));
  localStorage.setItem('hemiciclo_objectives_intro_v1','true');localStorage.setItem('hemicycle_battle_tips_v1',JSON.stringify({action:true,heal:true,strong:true}));localStorage.setItem('hemicycle_audio_v1',JSON.stringify({muted:true,musicEnabled:false,effectsEnabled:false}));
  localStorage.setItem('hemicycle_ui_v1',JSON.stringify({textSize:100,iconSize:100,typeface:'clear'}));
  localStorage.setItem('hemiciclo_v21',JSON.stringify({xp:demoXP,appearance:demoAppearance,cosmetics:{menu:'classic',mat:'cats',back:'garden',coin:'marble'},fs:1500,elo:2750,w:48,l:12,album:[...first,...ids],actionAlbum:actions.map(c=>c.id),cabinets:{selected:0,slots:Array.from({length:5},(_,i)=>({ids:i<2?ids:[],leader:i<2?ids[0]:null,actions:i<2?['replica','receso','carpeta-protectora','acuerdo-de-estado']:[]}))},lastDaily:0,lastWeekly:0,dtWins:0,dtGoldUnlocked:false,dtGoldActive:false}));
  const teams=Array.from({length:30},(_,i)=>{const w=i===0?4:i===1?5:i===2?4:i%4,d=i===2?1:i<3?0:(i%3),loss=5-w-d;return {n:i===0?'Tu grupo':['Grupo Nacional','Bancada Popular','Unión Cívica','Frente Común','Alianza Soberana','Grupo Liberal','Coalición Verde','Bloque Regional','Partido del Centro','Unión Patriótica','Frente Amplio','Grupo Federal','Nueva Bancada','Coalición Cívica','Bloque Obrero','Grupo Democrático','Unión Progresista','Frente Nacional','Grupo Social','Alianza Popular','Bloque Ciudadano','Grupo Reformista','Frente Cívico','Grupo del Norte','Bancada del Sur','Alianza Federal','Grupo Radical','Frente del Centro','Mesa Cívica'][i-1],pts:w*3+d,w,d,l:loss,you:i===0,str:60};});localStorage.setItem('hemiciclo_liga_v9',JSON.stringify({div:3,jor:6,temp:1,teams}));
 },{legal,cards:catalog.cards,actions,demoXP:require('../../js/progression-xp.js').thresholds[27]+18,
   demoAppearance:require('../../js/cosmetic-entitlements.js').fresh(Date.now(),'2026-11-22T12:00:00Z')});
 await c.route('https://**/*',r=>r.abort());await c.route('**/api/market/**',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({enabled:false})}));
 await c.route(url=>url.origin===base.origin&&url.pathname===base.pathname,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('function boot(){',injection)}));
 const p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base.href);
 await p.locator('#launchScreen .launch-start').click();
 await p.waitForFunction(()=>window.HemicycleEntered&&(window.PromoScenes?.ready()||document.querySelector('[data-profile=guest]')));
 const guest=p.locator('[data-profile=guest]');
 if(await guest.count())await guest.click();
 await p.waitForFunction(()=>window.PromoScenes?.ready()&&!document.querySelector('.account-entry'));
 const manifest=[];
 for(const [index,name]of names.entries()){
  await p.evaluate(name=>PromoScenes.render(name),name);await p.waitForTimeout(180);
  if(name!=='combate'){await p.waitForFunction(()=>HemicycleMenuSenate.inspect().ready);await p.evaluate(()=>{HemicycleMenuSenate.seek(1000);HemicycleMenuSenate.pause(true);});}
  await p.evaluate(()=>document.fonts.ready);await p.evaluate(async()=>{await Promise.all(Array.from(document.querySelectorAll('#screen img')).filter(im=>{const r=im.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight;}).map(im=>im.decode().catch(()=>{})));});
  if(name==='sobres'){
   await p.locator('.country-packs .country-strip').evaluate(el=>el.closest('.country-packs').scrollIntoView({block:'start'}));
   await p.waitForFunction(()=>document.querySelector('.country-packs .country-strip button[aria-pressed="true"]')?.dataset.country==='IT');
   const selector=p.locator('.country-packs .country-strip button[data-country="IT"]');
   await selector.scrollIntoViewIfNeeded();
  }
  if(name==='mercado')a.equal(await p.locator('#marketTutorialRoot .tutorial-coach:visible').count(),0);
  a.equal(await p.locator('.legal-panel,.account-entry,#launchScreen,#modalRoot .modal').count(),0,name);a.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name);
  const file='docs/media/screenshots/'+String(index+1).padStart(2,'0')+'-'+name+'.png';await p.screenshot({path:file,animations:'disabled'});manifest.push({name,path:file,width:786,height:1702,source:'Interfaz real, estado de demostración local aislado',view:await p.locator('#screen').getAttribute('data-view')});
 }
 await p.setViewportSize({width:844,height:390});await p.evaluate(()=>PromoScenes.render('combate'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(180);await p.screenshot({path:'docs/media/screenshots/02-combate-wide.png',animations:'disabled'});await p.setViewportSize({width:393,height:851});
 fs.mkdirSync('docs/media/profile-v11',{recursive:true});for(const name of ['profile','editor']){await p.evaluate(name=>PromoScenes.render(name),name);await p.waitForSelector(name==='profile'?'.personal-profile':'.cosmetic-editor');await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('#profileRoot img')).map(im=>im.decode().catch(()=>{}))));if(name==='editor')a.equal(await p.locator('[data-ui-typeface]').count(),8);await p.screenshot({path:'docs/media/profile-v11/'+name+'.png',animations:'disabled'});await p.locator('[data-profile=close]').click();}
 a.deepEqual(errors,[]);fs.writeFileSync('_dev/marketing/captures.json',JSON.stringify({gameVersion,date:captureDate,viewport:{width:393,height:851,scale:2},network:'Sin cuentas reales ni llamadas a servicios de producción',manifest,errors},null,2));console.log('PASS: seven real game captures, local demo state, no legal overlays, no page errors.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
