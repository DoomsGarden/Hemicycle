/* La llamada principal conserva composición, volumen y acabado dorado en cada idioma. */
(function(root){'use strict';
var artwork={
 en:{name:'Hemicycle',lines:['Take the','floor'],sizes:[145,220]},
 fr:{name:'Hémicycle',lines:['Prenez','la parole'],sizes:[154,148]},
 de:{name:'Hemizykel',lines:['Ergreife','das Wort'],sizes:[145,155]},
 it:{name:'Emiciclo',lines:['Prendi','la parola'],sizes:[156,157]},
 ru:{name:'Гемицикл',lines:['Слово','за вами'],sizes:[175,155]}
};
function title(locale){var art=artwork[locale]||artwork.en,lines=art.lines,sizes=art.sizes,key='localized-gold-'+locale;
 var font=locale==='ru'?'Hemicycle UI,sans-serif':'Anton,Impact,sans-serif',weight=locale==='ru'?900:400;
 function lettering(fill,stroke,width,dy){return '<g transform="translate(0 '+dy+')" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" paint-order="stroke fill" stroke-linejoin="round">'+lines.map(function(line,i){return '<text x="400" y="'+(i?405:200)+'" font-size="'+sizes[i]+'" text-anchor="middle">'+line+'</text>';}).join('')+'</g>';}
 return '<svg class="localized-title-art" viewBox="0 0 800 510" aria-hidden="true" focusable="false"><defs><linearGradient id="'+key+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbe0"/><stop offset=".32" stop-color="#fff0b3"/><stop offset=".52" stop-color="#f6ca51"/><stop offset=".74" stop-color="#e5a72c"/><stop offset="1" stop-color="#b87318"/></linearGradient><filter id="'+key+'-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="2" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".75"/></filter></defs><g font-family="'+font+'" font-weight="'+weight+'" transform="rotate(-3 400 255)" filter="url(#'+key+'-shadow)">'+lettering('#15283b','#102437',26,26)+lettering('#765020','#55351c',12,16)+lettering('#bd842a','#a26821',10,8)+lettering('url(#'+key+')','#fff0bc',5,0)+'</g></svg>';
}
function wordmark(locale){var name=artwork[locale]?artwork[locale].name:'Hemiciclo',font=locale==='ru'?'Hemicycle UI,sans-serif':'Orbitron,sans-serif';return '<svg class="localized-wordmark-art" viewBox="0 0 460 65" aria-hidden="true" focusable="false"><text x="230" y="48" text-anchor="middle" textLength="450" lengthAdjust="spacingAndGlyphs" fill="none" stroke="#ead39d" stroke-width="1" font-family="'+font+'" font-size="45" font-weight="400">'+name+'</text></svg>';}
root.HemicycleLocalizedTitle={html:title,wordmark:wordmark};
})(typeof globalThis!=='undefined'?globalThis:this);
