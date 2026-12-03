'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{createServer}=require('../../_dev/online/server.cjs');
const id='11111111-1111-4111-8111-111111111111';
async function server(t,extra={}){const calls=[],s=createServer({url:'https://example.supabase.co',key:'public-test',origins:'https://hemicycle.online',fetch:async(u,o)=>{calls.push({u,o});return {ok:true,json:async()=>({id,status:'waiting'})};},...extra});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>s.close(r)));return {base:'http://127.0.0.1:'+s.address().port,calls};}
const headers={Authorization:'Bearer test.jwt.signature','Content-Type':'application/json',Origin:'https://hemicycle.online','X-Hemicycle-Catalog':'it-ru-2010-2026'};
test('Health distingue configuración de disponibilidad de combate',async t=>{const s=await server(t),r=await fetch(s.base+'/health');const health=await r.json();a.equal(health.combatEnabled,false);a.equal(health.version,'v34.0.0.0');a.equal(health.catalogEdition,'it-ru-2010-2026');a.equal(health.catalogOrators,2636);a.ok(health.revision===null||/^[0-9a-f]{40}$/.test(health.revision));a.equal(r.headers.get('cache-control'),'no-store');const html=await fetch(s.base+'/rooms-test/');a.equal(html.status,200);const callback=await fetch(s.base+'/rooms-test/?code=test-pkce-callback');a.equal(callback.status,200);a.match(await callback.text(),/Continuar con Google/);a.equal((await fetch(s.base+'/rooms-test?code=test-pkce-callback',{redirect:'manual'})).headers.get('location'),'/rooms-test/?code=test-pkce-callback');a.match(html.headers.get('content-security-policy'),/frame-ancestors 'none'/);const config=await fetch(s.base+'/rooms-test/config');a.deepEqual(await config.json(),{url:'https://example.supabase.co',publishableKey:'public-test',catalogEdition:'it-ru-2010-2026'});});
test('Sin configuración no acepta operaciones',async t=>{const s=await server(t,{key:''}),r=await fetch(s.base+'/rooms',{method:'POST',headers,body:JSON.stringify({operationId:id})});a.equal(r.status,503);a.equal(s.calls.length,0);});
test('Un origen ajeno no puede usar el servicio',async t=>{const s=await server(t),r=await fetch(s.base+'/rooms',{headers:{...headers,Origin:'https://other.example'}});a.equal(r.status,403);const own=await server(t,{serviceOrigin:'https://hemicycle-example.onrender.com'});a.equal((await fetch(own.base+'/rooms',{method:'OPTIONS',headers:{Origin:'https://hemicycle-example.onrender.com'}})).status,204);});
test('La petición previa de CORS permite solo los métodos previstos',async t=>{const s=await server(t),r=await fetch(s.base+'/rooms',{method:'OPTIONS',headers:{Origin:headers.Origin}});a.equal(r.status,204);a.equal(r.headers.get('access-control-allow-origin'),headers.Origin);a.equal(s.calls.length,0);});
test('Sin sesión no crea una identidad ficticia',async t=>{const s=await server(t),r=await fetch(s.base+'/rooms',{method:'POST'});a.equal(r.status,401);a.equal(s.calls.length,0);});
test('Crear reenvía el JWT y la operación; ignora un ID de jugador aportado',async t=>{const s=await server(t),r=await fetch(s.base+'/rooms',{method:'POST',headers,body:JSON.stringify({operationId:id,userId:'attacker'})});a.equal(r.status,200);a.equal(s.calls[0].o.headers.Authorization,headers.Authorization);a.deepEqual(JSON.parse(s.calls[0].o.body),{p_request_id:id});});
test('Unirse solo envía un código validado en mayúsculas',async t=>{const s=await server(t);a.equal((await fetch(s.base+'/rooms/join',{method:'POST',headers,body:'{"code":"abcdef123456"}'})).status,200);a.deepEqual(JSON.parse(s.calls[0].o.body),{p_code:'ABCDEF123456'});a.equal((await fetch(s.base+'/rooms/join',{method:'POST',headers,body:'{"code":{}}'})).status,400);});
test('Consultar una sala necesita UUID; no hay listado público',async t=>{const s=await server(t);a.equal((await fetch(s.base+'/rooms/'+id,{headers})).status,200);a.equal((await fetch(s.base+'/rooms/all',{headers})).status,404);a.equal(s.calls.length,1);});
test('JSON mal formado, tipo incorrecto y exceso de tamaño se rechazan',async t=>{const s=await server(t);for(const [body,h,status]of [['{',headers,400],['null',headers,400],['{}',{Authorization:headers.Authorization},415],['a'.repeat(2049),headers,413]])a.equal((await fetch(s.base+'/rooms',{method:'POST',headers:h,body})).status,status);a.equal(s.calls.length,0);});
test('Fallos de autenticación y red no se presentan como salas válidas ni filtran datos',async t=>{let fail=false;const s=await server(t,{fetch:async()=>{if(fail)throw Error('private-debug-secret');return {ok:false,status:401};}});a.equal((await fetch(s.base+'/rooms/'+id,{headers})).status,401);fail=true;const r=await fetch(s.base+'/rooms/'+id,{headers});a.equal(r.status,503);a.equal((await r.text()).includes('private-debug'),false);});

test('El catálogo y la configuración se pueden leer desde el dominio del juego con CORS',async t=>{const s=await server(t);for(const path of ['/rooms-test/catalog','/rooms-test/config']){const r=await fetch(s.base+path,{headers:{Origin:headers.Origin}});a.equal(r.status,200);a.equal(r.headers.get('access-control-allow-origin'),headers.Origin);a.equal(r.headers.get('vary'),'Origin');a.equal((await fetch(s.base+path,{headers:{Origin:'https://other.example'}})).status,403);}a.equal(s.calls.length,0);});

test('un catálogo anterior necesita actualizarse para comenzar online y conserva el directorio, sus salas y la cancelación',async t=>{
 const s=await server(t),{'X-Hemicycle-Catalog':edition,...withoutEdition}=headers;
 const newerRoom={mode:'normal',operationId:id};
 const requests=[['/ai',{operationId:id}],['/queue',{mode:'ranked'}],['/rooms',newerRoom],['/rooms/join',{code:'ABCDEF123456'}],
  ['/rooms/invite',{...newerRoom,playerId:id}],['/rooms/accept',{roomId:id}],['/combats/'+id,{operationId:id,command:{type:'ready'}}]];
 for(const stale of [withoutEdition,{...withoutEdition,'X-Hemicycle-Catalog':'gb-de-2010-2026'}]){
  for(const [path,data] of requests){
   const response=await fetch(s.base+path,{method:'POST',headers:stale,body:JSON.stringify(data)});
   a.equal(response.status,503,path);a.equal((await response.json()).code,'CATALOG_UPDATE_REQUIRED');
  }
 }
 a.equal(s.calls.length,0,'ninguna solicitud desactualizada altera la cola ni las salas');
 a.equal((await fetch(s.base+'/players',{headers:withoutEdition})).status,200);
 a.equal((await fetch(s.base+'/rooms/'+id,{headers:withoutEdition})).status,200);
 a.equal((await fetch(s.base+'/queue/cancel',{method:'POST',headers:withoutEdition,body:'{}'})).status,200);
 a.equal((await fetch(s.base+'/queue',{method:'POST',headers,body:'{"mode":"ranked"}'})).status,200);
});

test('una partida en curso sigue jugable en un cliente antiguo si su gabinete es compatible',async t=>{
 const E=require('../../_dev/online/combat.cjs'),actions=require('../../js/game-format.js').starterActions;
 const old=E.cards.filter(card=>card.country==='ES'&&card.r==='comun').slice(0,8).map(card=>card.id);
 const makeBattle=rival=>[old,rival].reduce((state,orators,side)=>E.apply(state,side,{type:'ready',cabinet:{orators,leader:orators[0],actions}},1000,()=>.1),E.initial('normal'));
 let state=makeBattle(old),revision=2,writes=0;
 const s=await server(t,{secret:'test-secret',fetch:async(url,options)=>{
  if(url.endsWith('/auth/v1/user'))return {ok:true,json:async()=>({id})};
  if(url.endsWith('/hemicycle_combat_load'))return {ok:true,json:async()=>({state,side:0,mode:'normal',revision,now:1000})};
  if(url.endsWith('/hemicycle_combat_commit')){state=JSON.parse(options.body).p_state;revision++;writes++;return {ok:true,json:async()=>true};}
  throw Error('Ruta inesperada '+url);
 }});
 const {'X-Hemicycle-Catalog':edition,...withoutEdition}=headers;
 const url=s.base+'/combats/'+id;
 const move=header=>fetch(url,{method:'POST',headers:header,body:JSON.stringify({operationId:id,command:{type:'end'}})});
 a.equal((await fetch(url,{headers:withoutEdition})).status,200);
 a.equal((await move(withoutEdition)).status,200);
 a.equal(writes,1);

 const rival=['piero-fassino',...old.slice(1)];
 state=makeBattle(rival);
 for(const request of [await fetch(url,{headers:withoutEdition}),await move(withoutEdition)]){
  a.equal(request.status,503);a.equal((await request.json()).code,'CATALOG_UPDATE_REQUIRED');
 }
 a.equal(writes,1,'la petición incompatible nunca ejecuta la jugada');
 const current=await fetch(url,{headers});a.equal(current.status,200);a.equal((await current.json()).players[1].leader,rival[0]);
 a.equal((await move(headers)).status,200);a.equal(writes,2);
});
