/* Client-side QR generation. Same matrix for both raster and vector outputs. */
(function(root){
'use strict';
const levels=['L','M','Q','H']; const encoder=new TextEncoder();
function makeQR(url,level='M',border=4){
  // The byte-mode engine expects an ASCII string. URLs are canonicalized by the parser.
  if(/[^\x00-\x7f]/.test(url))throw new Error('URL moet ASCII zijn');
  const qr=new root.QREngine.QRCode(-1,root.QREngine.ECC[level]);qr.addData(url);qr.make();
  const n=qr.getModuleCount(); const matrix=Array.from({length:n+2*border},(_,y)=>Array.from({length:n+2*border},(_,x)=>y>=border&&y<n+border&&x>=border&&x<n+border&&qr.isDark(y-border,x-border)));
  return {version:qr.typeNumber,modules:n,matrix};
}
function options(url,border){return levels.map(ecc=>{try{return {ecc,qr:makeQR(url,ecc,border)};}catch(e){if(!/code length overflow/i.test(e.message))throw e;return {ecc,qr:null};}});}
function svgBytes(matrix){const n=matrix.length;let path='';for(let y=0;y<n;y++){let x=0;while(x<n){if(!matrix[y][x]){x++;continue;}const start=x;while(x<n&&matrix[y][x])x++;const w=x-start;path+=`M${start} ${y}h${w}v1h-${w}z`;}}return encoder.encode(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="white"/><path fill="black" d="${path}"/></svg>`);}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;}
function u32(n){return Uint8Array.of(n>>>24,n>>>16,n>>>8,n);}
function concat(...arrays){const result=new Uint8Array(arrays.reduce((n,a)=>n+a.length,0));let pos=0;for(const a of arrays){result.set(a,pos);pos+=a.length;}return result;}
function chunk(name,data){const contents=concat(encoder.encode(name),data);return concat(u32(data.length),contents,u32(crc32(contents)));}
async function pngBytes(matrix,scale){const n=matrix.length*scale;const pixels=new Uint8Array((n+1)*n);for(let y=0;y<n;y++){const row=matrix[Math.floor(y/scale)];const offset=y*(n+1)+1;for(let x=0;x<row.length;x++)pixels.fill(row[x]?0:255,offset+x*scale,offset+(x+1)*scale);}
  const compressed=new Uint8Array(await new Response(new Blob([pixels]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  return concat(Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',concat(u32(n),u32(n),Uint8Array.of(8,0,0,0,0))),chunk('IDAT',compressed),chunk('IEND',new Uint8Array()));
}
function base64(bytes){let value='';for(let i=0;i<bytes.length;i+=8192)value+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(value);}
function safeName(label){return Array.from(label.replace(/[^\p{L}\p{N}_.-]+/gu,'_').replace(/^[._]+|[._]+$/g,'')).slice(0,80).join('')||'qr';}
function csvCell(value){let text=String(value??'');if(typeof value==='string'&&/^[\s\uFEFF]*[=+@-]/u.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
const round=n=>Math.round(n*1000)/1000;
async function generate(settings={},progress=()=>{}){
  const {ecc:level='M',border=4,box_size:scale=12,print_mm:printMM=25,png=true,svg=true,text=''}=settings;
  if(![...levels,'AUTO'].includes(level))throw new Error('Kies L, M, Q, H of AUTO');
  if(!Number.isInteger(border)||border<4||border>12)throw new Error('Witte marge: 4–12 modules');
  if(!Number.isInteger(scale)||scale<2||scale>20)throw new Error('PNG-resolutie: 2–20 pixels per module');
  if(!Number.isFinite(printMM)||printMM<10||printMM>100)throw new Error('Afdrukbreedte: 10–100 mm');
  if(!png&&!svg)throw new Error('Selecteer PNG en/of SVG');
  const items=root.BibleReferences.parseInput(text,settings),rows=[],previews=[],files=Object.create(null),archive=new root.JSZip();
  const first=options(items[0].url,border);
  const comparison=first.map(({ecc,qr})=>({ecc,version:qr?.version??null,modules:qr?.modules??null,module_mm:qr?round(printMM/(qr.modules+2*border)):null}));
  let total=0;function add(name,data){total+=data.length;if(total>64*1024*1024)throw new Error('Batch te groot: maximaal 64 MiB uitvoer. Splits de invoer.');files[name]=base64(data);archive.file(name,data);}
  for(const [i,{label,url}] of items.entries()){
    let ecc=level,qr;
    try{if(level==='AUTO'){const opts=(i===0?first:options(url,border)).filter(x=>x.qr);opts.sort((a,b)=>a.qr.version-b.qr.version||levels.indexOf(b.ecc)-levels.indexOf(a.ecc));if(!opts.length)throw new Error('code length overflow');({ecc,qr}=opts[0]);}else{qr=i===0?first.find(x=>x.ecc===ecc).qr:makeQR(url,ecc,border);if(!qr)throw new Error('code length overflow');}}catch(e){if(!/code length overflow/i.test(e.message))throw e;throw new Error(`QR-capaciteit overschreden voor: ${label}. Kies lagere ECC of kortere URL.`);}
    const stem=String(i+1).padStart(3,'0')+'_'+safeName(label)+'_'+ecc;const p=png?stem+'.png':'',s=svg?stem+'.svg':'';const preview=svgBytes(qr.matrix);
    if(p)add(p,await pngBytes(qr.matrix,scale));if(s)add(s,preview);previews.push(base64(preview));
    rows.push({label,url,ecc,qr_version:qr.version,modules:qr.modules,modules_inclusief_marge:qr.matrix.length,png_pixels:png?qr.matrix.length*scale:'',afdruk_mm:printMM,module_mm:round(printMM/qr.matrix.length),png:p,svg:s});
    progress(i+1,items.length);await new Promise(resolve=>setTimeout(resolve,0));
  }
  const keys=Object.keys(rows[0]);add('overzicht.csv',encoder.encode('\uFEFF'+[keys.join(';'),...rows.map(row=>keys.map(k=>csvCell(row[k])).join(';'))].join('\r\n')+'\r\n'));
  const zip=await archive.generateAsync({type:'uint8array',compression:'DEFLATE',compressionOptions:{level:6}});
  return {rows,files,previews,comparison,zip:base64(zip)};
}
root.QRGenerator={generate,makeQR,svgBytes,pngBytes,crc32};
})(globalThis);
