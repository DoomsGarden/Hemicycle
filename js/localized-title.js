/* La llamada principal conserva composición, volumen y acabado dorado en cada idioma. */
(function(root){'use strict';
var artwork={
 en:{name:'Hemicycle',lines:['Take the','floor'],sizes:[145,220]},
 fr:{name:'Hémicycle',lines:['Prenez','la parole'],sizes:[154,148]},
 de:{name:'Hemizykel',lines:['Ergreife','das Wort'],sizes:[145,155]},
 it:{name:'Emiciclo',lines:['Prendi','la parola'],sizes:[156,157]},
 ru:{name:'Гемицикл'}
};
function russianTitle(){
 function layer(fill,stroke,width,y){
  return '<g transform="translate(0 '+y+')" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"><use href="#senate-ru-first"/><use href="#senate-ru-second"/></g>';
 }
 return '<svg class="localized-title-art localized-title-art-ru" viewBox="0 0 640 460" aria-hidden="true" focusable="false">'
  +'<defs><path id="senate-ru-first-arc" d="M 76,242 Q 305,203 564,235"/><path id="senate-ru-second-arc" d="M 21,367 Q 320,316 619,368"/>'
  +'<text id="senate-ru-first" font-size="130"><textPath href="#senate-ru-first-arc" startOffset="50%" textLength="339" lengthAdjust="spacingAndGlyphs">Вам</textPath></text>'
  +'<text id="senate-ru-second" font-size="134"><textPath href="#senate-ru-second-arc" startOffset="50%" textLength="532" lengthAdjust="spacingAndGlyphs">слово!</textPath></text>'
  +'<linearGradient id="senate-ru-ivory" gradientUnits="userSpaceOnUse" x2="0" y1="96" y2="240"><stop stop-color="#fffdf2"/><stop offset=".53" stop-color="#fff2bd"/><stop offset=".82" stop-color="#ffe5a0"/><stop offset="1" stop-color="#edac47"/></linearGradient>'
  +'<linearGradient id="senate-ru-gold" gradientUnits="userSpaceOnUse" x2="0" y1="215" y2="365"><stop stop-color="#fff6c4"/><stop offset=".42" stop-color="#ffdc68"/><stop offset=".62" stop-color="#ffc436"/><stop offset="1" stop-color="#cd7c14"/></linearGradient>'
  +'<radialGradient id="senate-ru-light"><stop stop-color="#ffc850" stop-opacity=".7"/><stop offset=".5" stop-color="#e79728" stop-opacity=".2"/><stop offset="1" stop-color="#e79728" stop-opacity="0"/></radialGradient></defs>'
  +'<g class="senate-ru-rays" fill="url(#senate-ru-light)"><ellipse cx="322" cy="265" rx="302" ry="146"/><path d="M81 322 147 166 546 111 455 298Z" opacity=".55"/></g>'
  +'<g font-family="Hemicycle UI,system-ui,sans-serif" font-weight="900" text-anchor="middle" paint-order="stroke fill" stroke-linejoin="round">'
  +layer('#08192f','#061225',24,23)+layer('#1b3d66','#0a203d',17,17)
  +layer('#92501b','#2d1d19',12,10)+layer('#efad39','#b07124',10,5)
  +'<use href="#senate-ru-first" fill="url(#senate-ru-ivory)" stroke="#ffe4a0" stroke-width="4"/><use href="#senate-ru-second" fill="url(#senate-ru-gold)" stroke="#ffdf78" stroke-width="4"/></g>'
  +'<g class="senate-ru-glints" fill="#fff4bc"><path d="M116 144q3 10 13 13-10 3-13 13-3-10-13-13 10-3 13-13Z"/><path d="M505 232q4 14 18 18-14 4-18 18-4-14-18-18 14-4 18-18Z"/><path d="M533 138q2 6 8 8-6 2-8 8-2-6-8-8 6-2 8-8Z"/></g></svg>';
}
function title(locale){
 if(locale==='ru')return russianTitle();
 var art=artwork[locale]||artwork.en,lines=art.lines,sizes=art.sizes,key='localized-gold-'+locale;
 var font='Anton,Impact,sans-serif',weight=400;
 function lettering(fill,stroke,width,dy){return '<g transform="translate(0 '+dy+')" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" paint-order="stroke fill" stroke-linejoin="round">'+lines.map(function(line,i){return '<text x="400" y="'+(i?405:200)+'" font-size="'+sizes[i]+'" text-anchor="middle">'+line+'</text>';}).join('')+'</g>';}
 return '<svg class="localized-title-art" viewBox="0 0 800 510" aria-hidden="true" focusable="false"><defs><linearGradient id="'+key+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbe0"/><stop offset=".32" stop-color="#fff0b3"/><stop offset=".52" stop-color="#f6ca51"/><stop offset=".74" stop-color="#e5a72c"/><stop offset="1" stop-color="#b87318"/></linearGradient><filter id="'+key+'-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="2" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".75"/></filter></defs><g font-family="'+font+'" font-weight="'+weight+'" transform="rotate(-3 400 255)" filter="url(#'+key+'-shadow)">'+lettering('#15283b','#102437',26,26)+lettering('#765020','#55351c',12,16)+lettering('#bd842a','#a26821',10,8)+lettering('url(#'+key+')','#fff0bc',5,0)+'</g></svg>';
}
function wordmark(locale){var name=artwork[locale]?artwork[locale].name:'Hemiciclo',font=locale==='ru'?'Hemicycle UI,sans-serif':'Orbitron,sans-serif';return '<svg class="localized-wordmark-art" viewBox="0 0 460 65" aria-hidden="true" focusable="false"><text x="230" y="48" text-anchor="middle" textLength="450" lengthAdjust="spacingAndGlyphs" fill="none" stroke="#ead39d" stroke-width="1" font-family="'+font+'" font-size="45" font-weight="400">'+name+'</text></svg>';}
root.HemicycleLocalizedTitle={html:title,wordmark:wordmark};
})(typeof globalThis!=='undefined'?globalThis:this);
