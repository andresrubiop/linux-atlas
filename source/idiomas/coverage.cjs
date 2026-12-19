// Count the actual merged profiles, including editions that extend the release indexes.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs/promises');
const root=path.resolve(__dirname,'../..');

(async()=>{
 const browser=await chromium.launch({channel:process.env.ATLAS_BROWSER_CHANNEL||'chrome'});
 try {
  const page=await browser.newPage({offline:true});
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  const report=await page.evaluate(()=>{
   const families=[...releaseFamilies,'-'].map(f=>{
    const systems=releaseCatalog.filter(o=>o.f===f).sort((a,b)=>a.name.localeCompare(b.name,'es')).map(o=>{
     const rows=releaseAtlas.records(o.id);
     const editions=rows.flatMap(row=>row.editions);
     return {name:o.name,entries:rows.length,history:rows.some(row=>row.kind!=='setup'),
      visual:rows.filter(row=>row.editions.some(e=>editionAtlas.photoFor(e))).length,
      photos:editions.filter(e=>editionAtlas.photoFor(e)).length,
      specs:editions.filter(e=>e.requirements).length,editions:editions.length};
    });
    return {name:f==='-'?'Núcleo Linux':releaseFamily(f),systems};
   });
   return {date:RELEASE_ARCHIVE.checked,families};
  });
  const lines=['# Cobertura de Linux Atlas','', 'Corte del '+report.date+'. Los registros incluyen lanzamientos, series, compilaciones, actualizaciones, imágenes fechadas y configuraciones identificadas. Una misma versión puede tener varias ediciones con capturas. La columna de requisitos cuenta ediciones con una referencia de hardware, incluida la orientación general del proyecto o del dispositivo. Un cero indica que el atlas carece de ese dato.',''];
  const keys=['entries','editions','visual','photos','specs'];
  const all=report.families.flatMap(f=>f.systems);
  const sum=rows=>keys.map(k=>rows.reduce((total,row)=>total+row[k],0));
  const table=label=>['| '+label+' | Registros | Ediciones | Versiones con captura | Capturas | Con requisitos |','| --- | ---: | ---: | ---: | ---: | ---: |'];
  lines.push(...table('Familia'));
  for(const family of report.families)lines.push('| '+family.name+' | '+sum(family.systems).join(' | ')+' |');
  lines.push('| Total | '+sum(all).join(' | ')+' |');
  for(const {name,systems} of report.families){
   lines.push('','## '+name,'',...table('Sistema'));
   for(const row of systems)lines.push('| '+row.name.replaceAll('|','&#124;')+(row.history?'':' (configuración)')+' | '+keys.map(k=>row[k]).join(' | ')+' |');
  }
  await fs.writeFile(path.join(root,'COBERTURA.md'),lines.join('\n')+'\n');
  console.log('Fichas',all.length,'con historial',all.filter(row=>row.history).length,'con capturas',all.filter(row=>row.photos).length);
  console.log(lines.slice(4,14).join('\n'));
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
