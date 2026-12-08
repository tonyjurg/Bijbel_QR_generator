'use strict';
const $ = id => document.getElementById(id);
const EXAMPLE = 'Genesis 37:1-11\nPsalm 23:1\nJohannes 3:16\n1 Korintiërs 16:2';
let worker, latest, submittedSettings, ready = false, busy = false, stale = false, objectUrls = [];
function element(tag, text, cls) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; }
function showError(message) { $('error').textContent = message; $('error').hidden = false; }
function resetError() { $('error').hidden = true; $('error').textContent = ''; }
function releaseUrls() { for (const url of objectUrls) URL.revokeObjectURL(url); objectUrls = []; }
function bytes(base64) { return Uint8Array.from(atob(base64), c => c.charCodeAt(0)); }
function download(base64, name, mime) {
  const url = URL.createObjectURL(new Blob([bytes(base64)], {type:mime}));
  const link = element('a'); link.href = url; link.download = name; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function updateCount() { const n = $('references').value.split(/\r?\n/).filter(s => s.trim() && !s.trim().startsWith('#')).length; $('count').textContent = `${n} verwijzing${n === 1 ? '' : 'en'}`; }
function setBusy(value) { busy = value; $('generate').disabled = !ready || busy; $('generate').textContent = busy ? 'Genereren…' : 'Genereer QR-codes'; }
function markStale() { updateCount(); if (latest) { stale = true; $('result-summary').textContent = 'Instellingen gewijzigd. Genereer opnieuw om de resultaten bij te werken.'; for (const id of ['zip','csv','print']) $(id).disabled = true; $('results').querySelectorAll('button').forEach(b=>b.disabled=true); } }
function handleMessage(data) {
  if (data.type === 'ready') { ready = true; setBusy(false); $('status').textContent = 'Gereed. Alle QR-berekeningen gebeuren in deze browser.'; }
  else if(data.type==='progress') $('status').textContent=`Lokaal gegenereerd: ${data.done} / ${data.total}`;
  else if (data.type === 'init-error') { initError(data.message); }
  else if (data.type === 'error') { setBusy(false); $('status').textContent = 'Gereed.'; showError(data.message); }
  else if (data.type === 'result') { latest = data.result; stale = false; render(latest); if (JSON.stringify(settings()) !== submittedSettings) markStale(); setBusy(false); $('status').textContent = 'Generatie voltooid.'; }
}
function start() {
  if (worker) worker.terminate(); ready = false; setBusy(false); resetError(); $('retry').hidden = true;
  $('status').textContent = 'JavaScript voorbereiden…';
  if (!globalThis.QRGenerator || !globalThis.QREngine || !globalThis.JSZip || !globalThis.CompressionStream) return initError('Gebruik een recente browser en controleer of alle bestanden aanwezig zijn.');
  // file:// often blocks workers; a local main-thread fallback supports double-click use offline.
  if (location.protocol === 'file:' || !globalThis.Worker) {
    worker = {terminate(){},async postMessage(data){if(data.type==='init')return handleMessage({type:'ready'});try{const result=await QRGenerator.generate(data.settings,(done,total)=>handleMessage({type:'progress',done,total}));handleMessage({type:'result',result});}catch(e){handleMessage({type:'error',message:e.message});}}};
  } else {
    try {worker = new Worker('assets/worker.js');}catch(e){return initError(e.message);}
    worker.onmessage = ({data}) => handleMessage(data);
    worker.onerror = event => initError(event.message || 'Onbekende browserfout');
  }
  worker.postMessage({type:'init'});
}
function initError(message) { ready = false; setBusy(false); $('status').textContent = 'JavaScript kon niet worden geladen.'; $('retry').hidden = false; showError(message); }
function settings() { return {text:$('references').value, translation:$('translation').value, ecc:document.querySelector('input[name=ecc]:checked').value, border:Number($('border').value), box_size:Number($('box-size').value), print_mm:Number($('print-mm').value), language:$('language').checked, png:$('png').checked, svg:$('svg').checked, template:$('template').value.trim()}; }
$('settings').addEventListener('submit', event => { event.preventDefault(); if (!ready || busy) return; resetError(); if (!$('png').checked && !$('svg').checked) return showError('Kies minstens één uitvoerformaat.'); releaseUrls(); latest = undefined; $('output').hidden = true; $('results').replaceChildren(); $('print-sheet').replaceChildren(); setBusy(true); $('status').textContent = 'QR-codes worden lokaal gegenereerd…'; const config = settings(); submittedSettings = JSON.stringify(config); worker.postMessage({type:'generate',settings:config}); });
$('settings').addEventListener('input', markStale);
$('example').onclick = () => {$('references').value=EXAMPLE;markStale();};
$('clear').onclick = () => {$('references').value='';markStale();};
$('retry').onclick = start;
$('zip').onclick = () => {if(latest && !stale) download(latest.zip,'qr_codes.zip','application/zip');};
$('csv').onclick = () => {if(latest && !stale) download(latest.files['overzicht.csv'],'overzicht.csv','text/csv;charset=utf-8');};
$('print').onclick = () => {if(latest && !stale) window.print();};
function render(data) {
  releaseUrls(); $('compare').replaceChildren(); $('results').replaceChildren(); $('print-sheet').replaceChildren();
  $('result-summary').textContent = `${data.rows.length} QR-codes · ${Object.keys(data.files).length} bestanden inclusief CSV`;
  for(const id of ['zip','csv','print']) $(id).disabled=false;
  for (const c of data.comparison) { const tr=element('tr'); for (const val of [c.ecc,c.version,c.modules,c.module_mm]) tr.append(element('td',val ?? 'Past niet')); $('compare').append(tr); }
  data.rows.forEach((row,i)=>{
    const card=element('article',undefined,'result-card'); card.append(element('h3',row.label));
    const url=URL.createObjectURL(new Blob([bytes(data.previews[i])],{type:'image/svg+xml'})); objectUrls.push(url);
    const img=element('img'); img.src=url; img.alt='QR-code voor '+row.label; card.append(img);
    const link=element('a',row.url); link.href=row.url; link.target='_blank'; link.rel='noopener noreferrer'; card.append(link);
    card.append(element('p',`ECC ${row.ecc} · versie ${row.qr_version} · ${row.modules} × ${row.modules} modules`,'hint'),element('p',`Modulebreedte ${row.module_mm} mm bij ${row.afdruk_mm} mm totale breedte`,'hint'));
    if(row.png) card.append(element('p',`${row.png_pixels} × ${row.png_pixels} px`,'hint'));
    const actions=element('div',undefined,'actions');
    for (const [file,mime,label] of [[row.png,'image/png','PNG'],[row.svg,'image/svg+xml','SVG']]) if(file){const b=element('button',label,'secondary');b.type='button';b.onclick=()=>{if(!stale) download(data.files[file],file,mime);};actions.append(b);}
    card.append(actions); $('results').append(card);
    const fig=element('figure'); fig.style.setProperty('--qr-width',`${row.afdruk_mm}mm`);const printImg=element('img');printImg.src=url;printImg.alt=img.alt;fig.append(printImg,element('figcaption',row.label));$('print-sheet').append(fig);
  });
  $('output').hidden=false;
}
// CSV reader supports quoted fields, escaped quotes, CRLF and embedded newlines.
function parseCsv(text, delimiter) {
  let rows=[], row=[], field='', quoted=false;
  for(let i=0;i<text.length;i++) {const c=text[i];if(c==='"'){if(quoted && text[i+1]==='"'){field+='"';i++;}else if(quoted || field==='') quoted=!quoted;else field+=c;}else if(!quoted && c===delimiter){row.push(field);field='';}else if(!quoted && (c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field='';}else field+=c;}
  if(quoted)throw new Error('CSV bevat een niet-afgesloten aanhalingsteken.');row.push(field);rows.push(row);return rows.filter(r=>r.some(v=>v.trim()));
}
$('import').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;resetError();try{if(file.size>250000)throw new Error('Bestand te groot (maximaal 250 kB).');let text=(await file.text()).replace(/^\uFEFF/,'');if(file.name.toLowerCase().endsWith('.csv')){let delimiter=text.split(/\r?\n/,1)[0].includes(';')?';':',';const rows=parseCsv(text,delimiter);if(!rows.length)throw new Error('Leeg CSV-bestand.');const headers=rows.shift().map(x=>x.trim().toLowerCase());const ref=headers.findIndex(x=>['reference','verwijzing','url'].includes(x));const label=headers.indexOf('label');if(ref<0)throw new Error('CSV mist een kolom reference, verwijzing of url.');text=rows.map(r=>{const value=(r[ref]||'').trim();const name=label>=0?(r[label]||'').trim():'';if(/[\r\n]/.test(value)||/[\r\n|]/.test(name))throw new Error('CSV-label of verwijzing bevat ongeldige regeleinden of scheidingstekens.');return name?`${name} | ${value}`:value;}).join('\n');}if(text.length>60000)throw new Error('Invoer te lang.');$('references').value=text;markStale();}catch(e){showError(e.message);}finally{event.target.value='';}});
updateCount(); start();
