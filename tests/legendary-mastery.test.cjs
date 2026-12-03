const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../js/legendary-mastery.js'),P=require('../js/cosmetic-entitlements.js'),B=require('../js/player-backup.js'),{cards}=require('../_dev/market/catalog.cjs'),{loadBattle}=require('./helpers/battle.cjs');
const id='donald-trump';
test('every legendary, including normal Trump, has exactly one mastery edition',()=>{assert.deepEqual(M.ids.slice().sort(),cards.filter(c=>c.r==='legendario').map(c=>c.id).sort());assert.equal(M.finalWins,250);});
test('249 victories do not unlock; the 250th permits a one-time permanent claim and reversible equipment',()=>{let p={leaderMastery:{wins:{[id]:249},unlocked:[],active:[]}};assert.throws(()=>M.claim(p,id));p.leaderMastery=M.recordWin(p,id);assert.equal(p.leaderMastery.wins[id],250);assert.equal(p.leaderMastery.unlocked.length,0);p.leaderMastery=M.claim(p,id);p.leaderMastery=M.claim(p,id);assert.deepEqual(p.leaderMastery.unlocked,[id]);p.leaderMastery=M.equip(p,id,true);assert.equal(M.enabled(p,id),true);p.leaderMastery=M.equip(p,id,false);assert.equal(M.enabled(p,id),false);assert.deepEqual(p.leaderMastery.unlocked,[id]);});
test('old profiles gain no invented historical wins and hidden gold progress remains independent',()=>{const p={w:500,dtWins:10,dtGoldUnlocked:true,dtGoldActive:true},before=JSON.stringify(p);assert.deepEqual(M.state(p),{wins:{},unlocked:[],active:[]});assert.equal(JSON.stringify(p),before);assert.throws(()=>M.equip(p,id,true));});
test('unknown leaders, unsafe counts, duplicate claims and locked equipment are rejected',()=>{for(const raw of [{wins:{x:250},unlocked:[],active:[]},{wins:{[id]:-1},unlocked:[],active:[]},{wins:{[id]:1.5},unlocked:[],active:[]},{wins:{[id]:249},unlocked:[id],active:[]},{wins:{[id]:250},unlocked:[id,id],active:[]},{wins:{[id]:250},unlocked:[],active:[id]}])assert.throws(()=>M.validate(raw));});
test('a completed match counts once for its legendary leader; loss and practice do not count',()=>{for(const [result,tutorial,expected] of [['p',false,1],['e',false,0],['p',true,0]]){const c=loadBattle();c.HemicycleMastery=M;c.G.leader.p.k=id;c.G.tutorial=tutorial;c.finish(result);c.finish(result);assert.equal(M.state(c.D()).wins[id]||0,expected);}});
test('250-victory edition survives backup validation and preserves the old hidden golden achievement',()=>{const p={fs:1500,elo:0,w:250,l:0,album:[id],lastDaily:0,lastWeekly:0,dtWins:10,dtGoldUnlocked:true,dtGoldActive:false,leaderMastery:{wins:{[id]:250},unlocked:[id],active:[id]}};const raw={format:'hemiciclo-backup',schemaVersion:1,identity:{id:'HC-12345678-1234-1234-1234-123456789abc'},profile:p,league:null};const parsed=B.validate(raw,cards.map(c=>c.id));assert.deepEqual(parsed.profile.leaderMastery,p.leaderMastery);assert.equal(parsed.profile.dtGoldUnlocked,true);assert.equal(parsed.profile.dtWins,10);});
test('the golden edition uses the dated win threshold, independently of the 250-win edition',()=>{
 for(const [now,previousWins,unlocked] of [[P.cutoff-1,9,true],[P.cutoff,9,false],[P.cutoff,999,true]]){
  const c=loadBattle('ranked',0.25,{HemicycleMastery:M,HemicycleAppearance:{...P,goldWins:profile=>P.goldWins(profile,now)}});
  const d=c.D();
  d.dtWins=previousWins;
  d.dtGoldUnlocked=false;
  c.saveD(d);
  c.G.leader.p.k=id;
  c.finish('p');
  c.finish('p');
  assert.equal(c.D().dtWins,previousWins+1);
  assert.equal(c.D().dtGoldUnlocked,unlocked);
  assert.equal(M.state(c.D()).wins[id],1);
  assert.equal(M.state(c.D()).unlocked.length,0);
 }
});
test('confetti on a normal legendary does not alter its combat statistics',()=>{const c=loadBattle();c.HemicycleMastery=M;let d=c.D();d.dtGoldActive=false;d.leaderMastery={wins:{[id]:250},unlocked:[id],active:[id]};c.saveD(d);const card=c.CARDS.find(x=>x.id===id),stats=c.cardStats(card);assert.equal(stats.a,card.a);assert.equal(stats.h,card.h);assert.equal(stats.gold,false);});

test('normal confetti appears in player combat artwork, never on the AI',()=>{const c=loadBattle();c.HemicycleMastery=M;c.ART_BASE='cards/';const d=c.D();d.dtGoldActive=false;d.leaderMastery={wins:{[id]:250},unlocked:[id],active:[id]};c.saveD(d);const card=c.CARDS.find(x=>x.id===id),own=c.mk(card,true,'p'),rival=c.mk(card,true,'e');c.G.field.p=[own];c.G.field.e=[rival];c.G.leader.p=own;c.G.leader.e=rival;assert.match(c.cromoBattle(own,'p'),/legendary-confetti/);assert.doesNotMatch(c.cromoBattle(rival,'e'),/legendary-confetti|gold-slot/);});
