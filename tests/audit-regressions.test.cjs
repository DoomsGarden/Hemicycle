'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../_dev/online/combat.cjs'),{loadBattle}=require('./helpers/battle.cjs'),Market=require('../js/market-rules.js'),Actions=require('../js/action-cards.js'),Offline=require('../_dev/online/offline-rules.cjs'),AI=require('../_dev/online/ai.cjs');
const candidate=E.cards.find(c=>c.r==='comun'&&c.c<=2&&c.pa==='guardia'),ids=[candidate.id,...E.cards.filter(c=>c.r==='comun'&&c.id!==candidate.id).slice(0,4).map(c=>c.id)],cabinet=require('./helpers/current-cabinet.cjs').complete({orators:ids,leader:ids[0],actions:[]});
function game(){let s=E.apply(E.initial(),0,{type:'ready',cabinet},0,()=>.25);return E.apply(s,1,{type:'ready',cabinet},0,()=>.25);}
function play(s){for(let i=0;i<2;i++){let side=s.side,c=s.players[side].hand.find(c=>c.id===candidate.id);s=E.apply(s,side,{type:'play',uid:c.uid},0);s=E.apply(s,side,{type:'end'},0);}return s;}
test('the reproduced empty-bench stalemate now reaches 100 votes through legal actions',()=>{let s=play(game()),steps=0;while(s.status==='active'&&steps++<600){const p=s.players[s.side],c=p.field[0];s=E.apply(s,s.side,c.ready&&(p.emptyVotesTaken||0)<3?{type:'attack',uid:c.uid,variant:'normal',target:'empty'}:{type:'end'},0);}assert.equal(s.status,'finished');assert.ok(s.players[s.winner].votes>=100);});
test('the native engine closes the same repeated empty-bench pattern',()=>{const c=loadBattle();c.BUILD={ids:cabinet.orators,leader:cabinet.leader,actions:cabinet.actions};c.buildEnemyTeam=()=>cabinet.orators;c.newBattle('normal');c.G.first='p';c.beginDebate();for(let i=0;i<2;i++){const side=c.G.side,card=c.G.hand[side].find(x=>x.k===candidate.id);c.playCard(side,card.uid);c.completeTurn(side);}for(let i=0;i<600&&!c.G.over;i++){const side=c.G.side,card=c.G.field[side][0];if(card.ready&&(c.G.emptyVotesTaken[side]||0)<3)c.attack(card,'__EMPTY',side,'normal');else c.completeTurn(side);}assert.equal(c.G.over,true);assert.ok(Math.max(c.G.votes.p,c.G.votes.e)>=100);});
test('empty-bench cap is shared by all orators and rejected attacks spend no readiness or health',()=>{let s=play(game()),p=s.players[s.side],c=p.field[0];s.players[1-s.side].votes=30;s=E.apply(s,s.side,{type:'attack',uid:c.uid,variant:'normal',target:'empty'},0);assert.equal(s.players[s.side].emptyVotesTaken,3);c=s.players[s.side].field[0];c.ready=true;const before=structuredClone(s);assert.throws(()=>E.apply(s,s.side,{type:'attack',uid:c.uid,variant:'strong',target:'empty'},0));assert.deepEqual(s,before);const side=s.side;s=E.apply(s,side,{type:'end'},0);s=E.apply(s,1-side,{type:'end'},0);assert.equal(s.players[side].emptyVotesTaken,0);});
test('old in-flight remote matches keep the rules they started with',()=>{const s=play(game());delete s.emptyVoteLimit;const p=s.players[s.side],c=p.field[0];s.players[1-s.side].votes=50;const next=E.apply(s,s.side,{type:'attack',uid:c.uid,variant:'normal',target:'empty'},0);assert.equal(next.players[1-s.side].votes,50-E.power(s,s.side,c));});
test('remote semantic effects use increasing sequences and reveal no hidden hand',()=>{let s=game();const uid=s.players[s.side].hand[0].uid;s=E.apply(s,s.side,{type:'play',uid},0);assert.ok(s.visualEvents.some(e=>e.kind==='card'&&e.uid===uid));s=E.apply(s,s.side,{type:'guard',uid},0);assert.equal(s.visualEvents.at(-1).kind,'guard');assert.equal(new Set(s.visualEvents.map(e=>e.sequence)).size,s.visualEvents.length);const view=E.project(s,1-s.side,1,0);assert.equal(view.players[s.side].hand,undefined);assert.ok(!view.visualEvents.some(e=>e.kind==='hand'||e.kind==='draw'));});
test('action duplicate sales preserve one action, all orators and unrelated progression',()=>{const rules=Market.create([...E.cards,...Actions.cards]),p={fs:10,album:['joe-biden'],actionAlbum:['replica','replica','replica'],elo:500,w:5};const next=rules.machineSale(p,'replica',2,'operation-action');assert.deepEqual(next.actionAlbum,['replica']);assert.deepEqual(next.album,p.album);assert.equal(next.elo,500);assert.throws(()=>rules.machineSale(next,'replica',1,'another-operation'));assert.deepEqual(rules.machineSale(next,'replica',2,'operation-action'),next);});
test('downloaded replay agrees with uninterrupted play, rejects illegal or forged commands and uses owned cards',()=>{const ticket={seed:123,profile:{album:cabinet.orators,actionAlbum:cabinet.actions,elo:0},rules:Offline.version};let {state,rng}=Offline.start(ticket,cabinet,'normal'),commands=[];for(let i=0;state.status==='active'&&i<1000;i++){const command=AI.choose(state,0,0);commands.push({at:0,command});state=Offline.move(state,command,0,rng);}assert.equal(state.status,'finished');assert.deepEqual(Offline.replay(ticket,{cabinet,mode:'normal',commands}),state);assert.throws(()=>Offline.replay(ticket,{cabinet,mode:'normal',commands:[{at:0,command:{type:'grant',fs:999999}}]}));assert.throws(()=>Offline.start(ticket,{...cabinet,actions:['mocion-de-censura']},'normal'));assert.throws(()=>Offline.replay(ticket,{cabinet,mode:'normal',commands:[]}));});

test('AI keeps stamina when a strong attack cannot remove any extra empty-bench votes',()=>{const s=play(game()),p=s.players[s.side],c=p.field[0];p.turn=3;c.enteredTurn=1;p.hand=[];p.tdp=0;s.players[1-s.side].field=[];s.players[1-s.side].votes=20;assert.equal(E.strong(p,c),true);assert.equal(AI.choose(s,s.side,0).variant,'normal');});

test('verified wins use the settlement date for the golden edition and preserve existing unlocks',()=>{
 const {progress}=require('../_dev/online/progression.cjs'),{cutoff}=require('../js/cosmetic-entitlements.js');
 const s=game();
 s.mode='ranked';
 s.status='finished';
 s.winner=0;
 s.players[0].leader='donald-trump';
 const profile={fs:1500,album:ids,w:10,l:0,elo:0,dtWins:9,dtGoldUnlocked:false};
 for(const [now,previousWins,unlocked] of [[cutoff-1,9,true],[cutoff,9,false],[cutoff,999,true]]){
  const next=progress({...profile,dtWins:previousWins},s,0,now,()=>0.25);
  assert.equal(next.dtWins,previousWins+1);
  assert.equal(next.dtGoldUnlocked,unlocked);
 }
 assert.equal(progress({...profile,dtWins:10,dtGoldUnlocked:true},s,0,cutoff,()=>0.25).dtGoldUnlocked,true);
 s.mode='normal';
 const casual=progress(profile,s,0,cutoff-1,()=>0.25);
 assert.equal(casual.dtWins,9);
 assert.equal(casual.dtGoldUnlocked,false);
});
