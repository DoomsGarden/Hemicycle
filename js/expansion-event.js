/* Entregas independientes por evento: los recibos de noviembre se conservan. */
(function(root,factory){var api=factory(typeof module==='object'&&module.exports?require('./cosmetic-entitlements.js'):root.HemicycleAppearance,function(){return typeof module==='object'&&module.exports?require('./orator-catalog.js'):root.HemicycleCatalog;});if(typeof module==='object'&&module.exports)module.exports=api;else root.HemicycleExpansionEvent=api;})(typeof globalThis!=='undefined'?globalThis:this,function(A,getCatalog){'use strict';
function create(config){
 var id=config.id,key=config.profileKey,grants=[{key:'fs',fs:10000,name:'10.000 FS'}].concat(['comun','raro','legendario','mitico'].map(function(kind){return {key:kind,kind:kind,quantity:3,name:'3 sobres '+({comun:'comunes',raro:'raros',legendario:'legendarios',mitico:'míticos'})[kind]};}));
 var presentation=Object.freeze({id:id,title:config.title,image:config.image||'assets/events/expansion-gift.webp',imageAlt:config.imageAlt||'Regalo con sobres y monedas FS',durationMs:15000,buttonLabel:'Genial!',reminder:'¡Tienes recompensas sin reclamar!',paragraphs:config.paragraphs});
 function eligible(profile,now){
  if(config.available&&!config.available())return false;
  var cutoff=A.cutoff;
  if(config.schedule){
   var schedule=config.schedule();
   now=now===undefined?Date.now():now;
   if(!schedule||now<schedule.startsAt)return false;
   cutoff=schedule.registrationCutoff;
  }
  return Date.parse(A.state(profile,now).firstSeenAt)<cutoff;
 }
 function validate(raw){if(!raw||raw.id!==id||typeof raw.announced!=='boolean'||raw.mailVisited!==undefined&&typeof raw.mailVisited!=='boolean'||!Array.isArray(raw.claimed)||new Set(raw.claimed).size!==raw.claimed.length||raw.claimed.some(function(k){return !grants.some(function(g){return g.key===k;});}))throw Error('Recibo del evento no válido.');return {id:id,announced:raw.announced,mailVisited:raw.mailVisited===true||raw.mailVisited===undefined&&raw.claimed.length>0,claimed:raw.claimed.slice()};}
 function state(profile){var saved=profile&&profile[key];return saved?validate(saved):{id:id,announced:false,mailVisited:false,claimed:[]};}
 function pending(profile,now){if(!eligible(profile,now))return [];var saved=state(profile);return grants.filter(function(g){return !saved.claimed.includes(g.key);});}
 function announce(profile,now){if(!eligible(profile,now))return false;var saved=state(profile);saved.announced=true;profile[key]=saved;return true;}
 function visit(profile,now){if(!eligible(profile,now))return false;var saved=state(profile);saved.mailVisited=true;profile[key]=saved;return true;}
 function claim(profile,grantKey,now){if(!eligible(profile,now))throw Error('El periodo de acceso a este evento ha terminado.');var grant=grants.find(function(g){return g.key===grantKey;}),saved=state(profile);if(!grant||saved.claimed.includes(grantKey))throw Error('Esta recompensa ya se ha reclamado o no está disponible.');saved.claimed.push(grantKey);profile[key]=saved;return Object.assign({},grant);}
 function merge(profile,receipt){var saved=state(profile);if(receipt){var prior=validate(receipt);saved.announced=saved.announced||prior.announced;saved.mailVisited=saved.mailVisited||prior.mailVisited;grants.forEach(function(g){if(prior.claimed.includes(g.key)&&!saved.claimed.includes(g.key))saved.claimed.push(g.key);});}profile[key]=saved;return saved;}
 return Object.freeze({id:id,profileKey:key,name:config.name,presentation:presentation,grants:grants,state:state,validate:validate,eligible:eligible,pending:pending,announce:announce,visit:visit,claim:claim,merge:merge});
}
var expansion=create({id:'expansion-2026-11',profileKey:'expansionEvent',name:'Evento de ampliación',title:'¡Celebramos la ampliación!',paragraphs:['Tu buzón tiene 10.000 FS y 3 sobres generales de cada tipo: común, raro, legendario y mítico.','Cinco entregas para reclamar por separado, una vez por cuenta. ¡Prueba las novedades y prepara tus gabinetes!']});
var review=create({id:'revision-gabinetes-2026-11',profileKey:'revisionEvent',name:'Evento de revisión y gabinetes',title:'¡Tu gabinete crece!',paragraphs:['Celebramos la revisión de cromos y los gabinetes de 8 oradores y 4 acciones.','Te esperan otros 10.000 FS y 3 sobres generales de cada tipo en el buzón, aunque ya recogieras el evento de ampliación.','Son cinco entregas independientes, una vez por cuenta. Los premios anteriores que aún tengas pendientes se conservan.']});
// The release marker is written only by the reviewed catalog activation. Keeping
// this event dormant prevents gifts announcing cards that are still editorial drafts.
function gbdeAvailable(){var catalog=getCatalog();return !!(catalog&&Array.isArray(catalog.expansions)&&catalog.expansions.includes('gb-de-2010-2026')&&['GB','DE'].every(function(country){return catalog.cards.filter(function(c){return c.country===country;}).length>=436;}));}
var gbde=create({id:'expansion-gb-de-2026-11',profileKey:'gbdeExpansionEvent',available:gbdeAvailable,name:'Ampliación de Gran Bretaña y Alemania',title:'¡Nuevas voces en el hemiciclo!',paragraphs:['Celebramos la ampliación de Gran Bretaña y Alemania. Sus oradores se pueden conseguir en sobres generales y en los de su país.','Tu buzón tiene otros 10.000 FS y 3 sobres generales de cada tipo: común, raro, legendario y mítico.','Cinco entregas independientes, una vez por cuenta. Los premios de eventos anteriores se conservan.']});
function itruSchedule(){
 var catalog=getCatalog();
 if(!catalog||!catalog.expansions?.includes('it-ru-2010-2026')||
    !['IT','RU'].every(function(country){return catalog.countryRoster?.[country]?.length>=436;}))return null;
 var schedule=catalog.expansionEvents?.[itruId];
 var startsAt=Date.parse(schedule?.startsAt),registrationCutoff=Date.parse(schedule?.registrationCutoff);
 if(!Number.isFinite(startsAt)||!Number.isFinite(registrationCutoff)||startsAt>=registrationCutoff)return null;
 return {startsAt:startsAt,registrationCutoff:registrationCutoff};
}
var itruId='expansion-it-ru-2010-2026';
var itru=create({
 id:itruId,profileKey:'itruExpansionEvent',available:function(){return !!itruSchedule();},schedule:itruSchedule,
 name:'Ampliación de Italia y Rusia',title:'¡Italia y Rusia toman la palabra!',
 image:'assets/events/expansion-gift-it-ru.webp',imageAlt:'Cofre de Italia y Rusia con sobres y monedas FS',
 paragraphs:[
  'Los nuevos oradores de Italia y Rusia ya están en los sobres generales y en los de su país.',
  'En tu buzón tienes 10.000 FS y tres sobres generales de cada tipo: común, raro, legendario y mítico.',
  'Puedes reclamar las cinco entregas por separado, una vez por cuenta.'
 ]
});
var receiptEvents=Object.freeze([expansion,review,gbde,itru]);
function activeEvents(){
 return Object.freeze([expansion,review].concat(gbdeAvailable()?[gbde]:[],itruSchedule()?[itru]:[]));
}
var api=Object.assign({},expansion,{review:review,gbde:gbde,itru:itru,receiptEvents:receiptEvents,forEvent:function(id){var event=activeEvents().find(function(e){return e.id===id;});if(!event)throw Error('Evento no disponible.');return event;}});Object.defineProperty(api,'all',{enumerable:true,get:activeEvents});return Object.freeze(api);
});
