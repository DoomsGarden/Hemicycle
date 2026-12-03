/* Caché progresiva: el juego entra con sus recursos esenciales y completa el resto en reposo. */
(function(root){
 'use strict';
 var queued=false,running=null,activeForce=false,last=null;
 var expectedVersion=document.currentScript&&document.currentScript.dataset.workerVersion;
 function status(text){document.querySelectorAll('[data-offline-resources-status]').forEach(function(n){n.textContent=text;});}
 function warm(force){
  if(running)return force&&!activeForce?running.then(function(){return warm(true);}):running;
  var serviceWorker=navigator.serviceWorker;
  if(!serviceWorker||!serviceWorker.controller){
   status('La caché estará disponible tras completar la primera carga.');
   return Promise.resolve(null);
  }
  activeForce=!!force;
  status('Preparando recursos en segundo plano. Puedes seguir jugando.');
  running=new Promise(function(resolve){
   var channel=null,requestedWorker=null;
   var timer=setTimeout(function(){
    finish(null,'La preparación continúa en segundo plano. Puedes seguir jugando.');
   },120000);
   function finish(result,text){
    clearTimeout(timer);
    serviceWorker.removeEventListener('controllerchange',request);
    if(channel)channel.port1.close();
    running=null;
    if(result)last=result;
    status(text);
    resolve(result);
   }
   function request(){
    var worker=serviceWorker.controller;
    if(!worker||worker===requestedWorker)return;
    // The new page may still be controlled by the preceding site's worker.
    var version=new URL(worker.scriptURL).searchParams.get('v');
    if(expectedVersion&&version!==expectedVersion)return;
    if(channel)channel.port1.close();
    channel=new MessageChannel();
    requestedWorker=worker;
    channel.port1.onmessage=function(event){
     if(event.data.type!=='hemicycle:cache-done'||serviceWorker.controller!==worker)return;
     var result=event.data;
     finish(result,result.available===result.total?'Recursos preparados para usarlos sin conexión.':'Recursos preparados: '+result.available+' de '+result.total+'. Puedes reintentar cuando tengas conexión.');
    };
    worker.postMessage({type:'hemicycle:cache-warm',force:!!force,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches},[channel.port2]);
   }
   serviceWorker.addEventListener('controllerchange',request);
   request();
  });
  return running;
 }
 function schedule(){
  if(queued||!root.HemicycleEntered||navigator.connection&&navigator.connection.saveData)return;
  queued=true;
  var begin=function(){queued=false;if(!document.hidden)warm(false);};
  setTimeout(function(){if(root.requestIdleCallback)requestIdleCallback(begin,{timeout:5000});else begin();},3000);
 }
 if('serviceWorker' in navigator){
  document.addEventListener('hemicycle:entered',schedule);
  navigator.serviceWorker.addEventListener('controllerchange',schedule);
  root.addEventListener('online',schedule);
 }
 document.addEventListener('click',function(e){if(e.target.closest('[data-offline-resources]'))warm(true);});
 root.HemicycleResources={download:function(){return warm(true);},inspect:function(){return {running:!!running,last:last};}};
})(window);
