/* Dutch Bible reference parsing. */
(function(root){
'use strict';
const translations = Object.freeze({NBG51:328, HSV:1990, BB:1276});
const books = `GEN|Genesis|Gen
EXO|Exodus|Ex
LEV|Leviticus|Lev
NUM|Numeri|Num
DEU|Deuteronomium|Deut
JOS|Jozua|Joz
JDG|Richteren|Rechters|Richt
RUT|Ruth|Rut
1SA|1 Samuel|1 Sam
2SA|2 Samuel|2 Sam
1KI|1 Koningen|1 Kon
2KI|2 Koningen|2 Kon
1CH|1 Kronieken|1 Kron
2CH|2 Kronieken|2 Kron
EZR|Ezra
NEH|Nehemia|Neh
EST|Esther|Ester
JOB|Job
PSA|Psalmen|Psalm|Ps
PRO|Spreuken|Spr
ECC|Prediker|Pred
SNG|Hooglied|Hoogl
ISA|Jesaja|Jes
JER|Jeremia|Jer
LAM|Klaagliederen|Klaagl
EZK|Ezechiël|Ezech
DAN|Daniël|Dan
HOS|Hosea|Hos
JOL|Joël
AMO|Amos
OBA|Obadja|Ob
JON|Jona
MIC|Micha
NAM|Nahum
HAB|Habakuk|Hab
ZEP|Sefanja|Sef
HAG|Haggaï|Hag
ZEC|Zacharia|Zach
MAL|Maleachi|Mal
MAT|Matteüs|Mattheüs|Matt|Mat
MRK|Marcus|Markus|Marc|Mark
LUK|Lucas|Lukas|Luc|Luk
JHN|Johannes|Joh
ACT|Handelingen|Hand
ROM|Romeinen|Rom
1CO|1 Korintiërs|1 Corinthiërs|1 Korinthiërs|1 Kor
2CO|2 Korintiërs|2 Corinthiërs|2 Korinthiërs|2 Kor
GAL|Galaten|Gal
EPH|Efeziërs|Efeze|Ef
PHP|Filippenzen|Filippensen|Fil
COL|Kolossenzen|Colossenzen|Kol
1TH|1 Tessalonicenzen|1 Thessalonicenzen|1 Tess|1 Thess
2TH|2 Tessalonicenzen|2 Thessalonicenzen|2 Tess|2 Thess
1TI|1 Timoteüs|1 Timotheüs|1 Tim
2TI|2 Timoteüs|2 Timotheüs|2 Tim
TIT|Titus|Tit
PHM|Filemon|Filémon|Filem
HEB|Hebreeën|Heb
JAS|Jakobus|Jacobus|Jak
1PE|1 Petrus|1 Pet
2PE|2 Petrus|2 Pet
1JN|1 Johannes|1 Joh
2JN|2 Johannes|2 Joh
3JN|3 Johannes|3 Joh
JUD|Judas|Jud
REV|Openbaring|Openb|Op`;
const norm = s => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const codes = new Map();
for (const line of books.split('\n')) { const names=line.split('|'); for(const name of names) codes.set(norm(name),names[0]); }
function validateUrl(value) {
  if (!/^https?:\/\//i.test(value) || /[\s\x00-\x1f\x7f\\]/u.test(value)) throw new Error('Ongeldige HTTP(S)-URL');
  let parsed; try { parsed=new URL(value); } catch { throw new Error('Ongeldige HTTP(S)-URL'); }
  if (!parsed.hostname || parsed.username || parsed.password || !['https:','http:'].includes(parsed.protocol)) throw new Error('Ongeldige HTTP(S)-URL');
  // ASCII URLs are preserved exactly; non-ASCII URLs use the browser's canonical URL serialization.
  const url = /[^\x00-\x7f]/.test(value) ? parsed.href : value;
  if (new TextEncoder().encode(url).length > 2000) throw new Error('URL is langer dan 2000 bytes');
  return url;
}
function makeUrl(reference, translation='NBG51', language=false, template='') {
  reference=reference.trim();
  if (/^https?:\/\//i.test(reference)) return validateUrl(reference);
  if (!Object.hasOwn(translations,translation)) throw new Error('Onbekende vertaling');
  const m=reference.match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/u);
  if (!m) throw new Error(`Onbekend formaat: ${reference}`);
  const [,name,chapterRaw,verseRaw,endRaw]=m;
  const book=codes.get(norm(name)); if (!book) throw new Error(`Onbekende boeknaam: ${name}`);
  const number = raw => { if(raw===undefined)return ''; const n=Number(raw); if(!Number.isSafeInteger(n)||n<1)throw new Error('Hoofdstuk en vers moeten positieve gehele getallen zijn'); return String(n); };
  const chapter=number(chapterRaw),verse=number(verseRaw),end=number(endRaw);
  if(end && Number(end)<Number(verse))throw new Error('Eindvers ligt voor beginvers');
  const passage=book+'.'+chapter+(verse?'.'+verse:'')+(end?'-'+end:'');
  const lang=language?'/nl':''; const id=String(translations[translation]);
  if(template){
    if(!/\{(?:passage|book)\}/.test(template))throw new Error('URL-template moet {passage} of {book} bevatten');
    const values={passage,book,chapter,verse,end,translation,id,lang};
    const url=template.replace(/\{([^{}]+)\}/g,(match,key)=>{if(!Object.hasOwn(values,key))throw new Error('Onbekende placeholder in URL-template');return values[key];});
    if(/[{}]/.test(url))throw new Error('Onbekende placeholder in URL-template');return validateUrl(url);
  }
  return validateUrl(`https://www.bible.com${lang}/bible/${id}/${passage}`);
}
function parseInput(text, options={}) {
  if(typeof text!=='string'||text.length>60000)throw new Error('Invoer te lang of ongeldig');
  const items=[],errors=[];
  for(const [i,raw] of text.split(/\r\n|\n|\r/).entries()){
    const line=raw.trim(); if(!line||line.startsWith('#'))continue;
    const split=line.indexOf('|'),label=(split<0?line:line.slice(0,split)).trim(),reference=(split<0?line:line.slice(split+1)).trim();
    try{if(!label||!reference)throw new Error('Leeg label of lege verwijzing');if(label.length>250)throw new Error('Label is langer dan 250 tekens (gebruik een kort label | URL)');items.push({label,url:makeUrl(reference,options.translation,options.language,options.template)});}catch(e){errors.push(`Regel ${i+1}: ${e.message}`);}
  }
  if(!items.length&&!errors.length)errors.push('Voeg ten minste één verwijzing toe.');
  if(items.length>100)errors.push('Maximaal 100 QR-codes per batch.');
  if(errors.length)throw new Error(errors.join('\n'));return items;
}
root.BibleReferences={makeUrl,validateUrl,parseInput,translations,books};
})(globalThis);
