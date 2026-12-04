/* La entrada se reproduce una vez por apertura, sin cambiar el guardado. */
(function(){
'use strict';
var screen=document.getElementById('launchScreen'),app=document.getElementById('app');
if(!screen||!app)return;
window.HemicycleLaunchReady=true;
var button=screen.querySelector('.launch-start'),musicButton=screen.querySelector('[data-intro-music]'),musicRequested=false,musicTouched=false,leaving=false,ended=false,presented=false,timer;
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function finish(){
 if(ended)return;ended=true;clearTimeout(timer);screen.hidden=true;
 var entry=window.HemicycleLegal?HemicycleLegal.enter():Promise.resolve(true);
 entry.then(function(allowed){
  if(!allowed){ended=false;leaving=false;screen.hidden=false;screen.classList.remove('leaving');button.disabled=false;button.focus({preventScroll:true});return;}
  screen.remove();app.inert=false;app.removeAttribute('aria-hidden');
  var target=app.querySelector('[data-act="play"]');if(target)target.focus({preventScroll:true});
  window.HemicycleEntryRequested=true;document.dispatchEvent(new Event('hemicycle:entry-request'));
  window.HemicycleEntered=true;document.dispatchEvent(new Event('hemicycle:entered'));
 });
}
function musicLabel(){
 if(!musicButton||!window.HemicycleAudio)return;var prefs=HemicycleAudio.preferences(),active=musicRequested&&prefs.musicEnabled;
 musicButton.setAttribute('aria-pressed',String(active));musicButton.setAttribute('aria-label',active?'Desactivar música de inicio':'Activar música de inicio');
 musicButton.querySelector('[data-intro-music-label]').textContent=active?(prefs.muted||!prefs.master||!prefs.music?'Volumen silenciado en Opciones':'Música activada'):'Activar música';
}
if(musicButton){musicButton.addEventListener('pointerdown',function(){musicTouched=true;});musicButton.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')musicTouched=true;});}
if(musicButton)musicButton.addEventListener('click',function(){
 if(ended||leaving||!window.HemicycleAudio)return;musicRequested=!musicRequested;HemicycleAudio.set({musicEnabled:musicRequested});HemicycleAudio.unlock().then(musicLabel);musicLabel();
});
function ready(){if(ended)return;button.disabled=false;button.focus({preventScroll:true});}
function present(){
 if(presented||ended)return;
 presented=true;
 clearTimeout(presentationDeadline);
 screen.classList.remove('launch-preparing');
 if(reduced)ready();else setTimeout(ready,550);
}
var audio=window.HemicycleAudio;
function presentWithoutAudio(){
 if(audio)audio.cancelIntro();
 present();
}
var presentationDeadline=setTimeout(function(){
 if(audio&&audio.status().context==='running'){
  presentationDeadline=setTimeout(presentWithoutAudio,750);
 }else presentWithoutAudio();
},750);
if(audio)audio.prepareIntro().then(function(playing){
 if(playing&&!ended&&!musicTouched){musicRequested=true;musicLabel();}
 present();
});else present();
button.addEventListener('click',function(){
 if(leaving||button.disabled)return;leaving=true;button.disabled=true;
 screen.classList.add('leaving');
 timer=setTimeout(finish,reduced?200:1400);
});
screen.addEventListener('animationend',function(ev){if(leaving&&ev.target===screen&&ev.animationName==='launchExit')finish();});
screen.addEventListener('keydown',function(ev){if(ev.key==='Tab'){var items=Array.from(screen.querySelectorAll('button:not(:disabled)')),i=items.indexOf(document.activeElement);if(items.length){ev.preventDefault();items[(i+(ev.shiftKey?-1:1)+items.length)%items.length].focus({preventScroll:true});}}});
// The still is immediately readable. Animate only after critical scripts/controls.
if(!reduced&&!(navigator.connection&&navigator.connection.saveData)){var animateIntro=function(){if(!ended&&!leaving){var image=screen.querySelector('.launch-backdrop img');if(image){image.fetchPriority='low';image.src='assets/launch/chamber-loop.webp';}}};if(window.requestIdleCallback)requestIdleCallback(animateIntro,{timeout:2500});else setTimeout(animateIntro,1800);}

})();
