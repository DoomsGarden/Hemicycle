const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto'),{execFileSync}=require('child_process'),A=require('../_dev/online/actions.cjs'),E=require('../_dev/online/combat.cjs');
test('support draw never displaces either orator and a used action misses two complete own turns',()=>{const cards=[{uid:'o1'},{uid:'o2'},{uid:'o3'},{uid:'a',action:true,availableTurn:4}];for(const turn of [2,3]){const r=A.renewBalanced([],cards,turn,()=>.2);a.equal(r.hand.length,2);a.equal(r.hand.filter(c=>c.action).length,0);}const r=A.renewBalanced([],cards,4,()=>.2);a.equal(r.hand.filter(c=>!c.action).length,2);a.equal(r.hand.filter(c=>c.action).length,1);a.equal(new Set([...r.hand,...r.deck].map(c=>c.uid)).size,4);});
test('historical replay bundles remain byte-identical to the released engine',()=>{for(const [old,current]of [['_dev/online/offline-v1.cjs','_dev/online/offline-v1.cjs'],['js/offline-rules.js','js/offline-rules-v1.js']])a.deepEqual(fs.readFileSync(current),execFileSync('git',['show','028239a:'+old]));});
test('new download engine negotiates v2 while old server engine still accepts v1',()=>{a.equal(require('../_dev/online/offline-v2.cjs').version,'offline2');a.equal(require('../_dev/online/offline-v1.cjs').version,'offline1');});
test('all newly created battles carry the new rules tag',()=>a.equal(E.initial().ruleset,'actions2'));
test('second player has one extra initial resource, not a recurring bonus',()=>{const ids=E.cards.filter(c=>c.r==='comun').slice(0,5).map(c=>c.id),cabinet=require('./helpers/current-cabinet.cjs').complete({orators:ids,leader:ids[0],actions:[]});let s=E.apply(E.initial(),0,{type:'ready',cabinet},0,()=>.1);s=E.apply(s,1,{type:'ready',cabinet},0,()=>.1);a.equal(s.players[0].tdp,3);s=E.apply(s,0,{type:'end'},0,()=>.1);a.equal(s.players[1].tdp,4);s=E.apply(s,1,{type:'end'},0,()=>.1);s=E.apply(s,0,{type:'end'},0,()=>.1);a.equal(s.players[1].tdp,4);a.equal(s.players[1].turn,2);});
test('new guardia grants no immediate entry damage while legacy rooms retain theirs',()=>{const ids=E.cards.filter(c=>c.pa==='guardia'&&c.r==='comun').slice(0,5).map(c=>c.id),cabinet=require('./helpers/current-cabinet.cjs').complete({orators:ids,leader:ids[0],actions:[]});for(const ruleset of ['actions1','actions2']){let s={...E.initial(),ruleset};s=E.apply(s,0,{type:'ready',cabinet},0,()=>.1);s=E.apply(s,1,{type:'ready',cabinet},0,()=>.1);const c=s.players[0].hand.find(c=>c.id===ids[0]);s=E.apply(s,0,{type:'play',uid:c.uid},0,()=>.1);a.equal(s.players[0].field[0].buff,ruleset==='actions1'?1:0);}});
test('learning actions add only missing protected cards and never charge or grant duplicate copies',()=>{
 const Econ=require('../_dev/online/economy.cjs'),id='actor',now=Date.UTC(2026,0,1);
 const payload=Econ.starter('HC-'+crypto.randomUUID(),now);
 const initialActions=payload.profile.actionAlbum.filter(id=>id!=='replica').concat('apatia');
 // Model an existing collection already above the format migration floor.
 payload.profile.actionAlbum=initialActions;
 const input={now,version:0,market:{players:[],listings:[],trades:[],quotes:[],receipts:[]},accounts:{[id]:{revision:1,payload}}};
 const command={type:'learning-actions'};
 const first=Econ.operate(input,id,command,now);
 a.equal(first.updates.length,1);
 const updated=first.updates[0].payload.profile;
 a.deepEqual(updated.actionAlbum,[...initialActions,'replica']);
 a.equal(updated.fs,payload.profile.fs);
 a.deepEqual(updated.album,payload.profile.album);
 input.accounts[id].payload=first.updates[0].payload;
 a.equal(Econ.operate(input,id,command,now).updates.length,0);
});
test('new normal rivals match selected cabinet rarities and ranked rivals respect its rarity floor',()=>{const AI=require('../_dev/online/ai.cjs'),orators=E.cards.filter(c=>c.r==='legendario').slice(0,8).map(c=>c.id),human=require('./helpers/current-cabinet.cjs').complete({orators,leader:orators[0],actions:[]});const cabinet=AI.cabinet(human,50,()=>.2);a.equal(cabinet.orators.filter(id=>E.catalog[id].r==='legendario').length,8);const normal=AI.cabinet(human,0,()=>.2,human.orators.map(id=>E.catalog[id].r));a.equal(normal.orators.filter(id=>E.catalog[id].r==='legendario').length,8);a.equal(new Set(normal.orators).size,8);});
