'use strict';
const files={offline1:'./offline-v1.cjs',offline2:'./offline-v2.cjs',offline3:'./offline-v3.cjs',offline4:'./offline-v4.cjs',offline5:'./offline-v5.cjs',offline6:'./offline-v6.cjs',offline7:'./offline-v7.cjs',offline8:'./offline-v8.cjs',offline9:'./offline-v9.cjs',offline10:'./offline-v10.cjs',offline11:'./offline-v11.cjs',offline12:'./offline-v12.cjs',offline13:'./offline-v13.cjs'};
function supports(rules){return typeof rules==='string'&&Object.hasOwn(files,rules);}
function forTicket(ticket){if(!ticket||!supports(ticket.rules))throw Error('Versión de partida descargada no compatible.');return require(files[ticket.rules]);}
module.exports={forTicket,supports,versions:Object.freeze(Object.keys(files))};
