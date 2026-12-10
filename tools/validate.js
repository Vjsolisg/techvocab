// Comprueba vocab.json antes de publicar: ids únicos, campos obligatorios, categorías existentes, versión nueva.
const fs=require('fs'),path=require('path');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'..','vocab.json'),'utf8'));
const err=[];
if(!/^\d{4}\.\d{2}\.\d{2}(\.\d+)?$/.test(d.version||''))err.push('version debe ser AAAA.MM.DD o AAAA.MM.DD.N');
const ids=new Set();
d.V.forEach((v,i)=>{
  const w=`#${i} (${v.id||'sin id'})`;
  for(const k of ['id','term','type','cat','en','es','ex'])if(!v[k])err.push(`${w}: falta ${k}`);
  if(ids.has(v.id))err.push(`${w}: id duplicado`);ids.add(v.id);
  if(!d.CATS[v.cat])err.push(`${w}: categoría desconocida ${v.cat}`);
  if(v.prep&&!d.PREPS[v.prep])err.push(`${w}: preposición desconocida ${v.prep}`);
  if(v.connCat&&!d.CONN_CATS[v.connCat])err.push(`${w}: tipo de conector desconocido ${v.connCat}`);
  if(v.cat==='connectors'&&v.register&&!d.REGISTERS[v.register])err.push(`${w}: registro desconocido ${v.register}`);
});
if(d.PV9){const pvIds=new Set();d.PV9.forEach((v,i)=>{const w=`PV9 #${i} (${v.id||'sin id'})`;
  for(const k of ['id','term','base','es','ex'])if(!v[k])err.push(`${w}: falta ${k}`);
  if(pvIds.has(v.id)||ids.has(v.id))err.push(`${w}: id duplicado`);pvIds.add(v.id);
  if(d.PV9_META&&!d.PV9_META.verbs[v.base])err.push(`${w}: verbo base desconocido ${v.base}`);});}
if(d.PRON){const pr=new Set(),M=d.PRON_META||{},L=new Set((M.lessons||[]).map(l=>l.id));
  d.PRON.forEach((v,i)=>{const w=`PRON #${i} (${v.id||'sin id'})`;
    for(const k of ['id','word','es','uk','us','pat','lesson'])if(!v[k])err.push(`${w}: falta ${k}`);
    if(pr.has(v.id)||ids.has(v.id))err.push(`${w}: id duplicado`);pr.add(v.id);
    if(!L.has(v.lesson))err.push(`${w}: lección desconocida ${v.lesson}`);
    if(!(M.patterns||{})[v.pat])err.push(`${w}: patrón desconocido ${v.pat}`);
    if(v.len&&!['short','long','exc'].includes(v.len))err.push(`${w}: len no válido ${v.len}`);
    if(v.len&&!(M.vowels||{})[v.vowel])err.push(`${w}: vocal no válida ${v.vowel}`);
    if(v.len==='exc'&&!(v.pred&&v.snd))err.push(`${w}: excepción sin pred/snd`);});
  d.PRON.forEach(v=>{if(v.pair){const p=d.PRON.find(x=>x.id===v.pair);if(!p)err.push(`PRON ${v.id}: pareja inexistente ${v.pair}`);else if(p.pair!==v.id)err.push(`PRON ${v.id}: pareja no recíproca`);}});}
if(!d.changelog||d.changelog[0].version!==d.version)err.push('changelog[0] debe corresponder a la versión actual');
if(err.length){console.error(err.join('\n'));process.exit(1);}
console.log(`OK v${d.version}: ${d.V.length} términos`);
