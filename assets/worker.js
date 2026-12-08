'use strict';
try {
  importScripts('vendor/qrcode.js','vendor/jszip.min.js','../src/bible-references.js','../src/qr-generator.js');
  self.onmessage=async ({data})=>{
    if(data.type==='init'){self.postMessage({type:'ready'});return;}
    if(data.type!=='generate')return;
    try{const result=await QRGenerator.generate(data.settings,(done,total)=>self.postMessage({type:'progress',done,total}));self.postMessage({type:'result',result});}
    catch(e){self.postMessage({type:'error',message:String(e.message||e)});}
  };
} catch(e){self.postMessage({type:'init-error',message:String(e.message||e)});}
