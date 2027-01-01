
/* ---------- análisis de cada prenda: tela, usos y varios estilos; tú confirmas ---------- */
const FAB={algodon:['Algodón','a photo of a cotton jersey garment'],mezclilla:['Mezclilla','a photo of a denim garment'],punto:['Tejido de punto','a photo of a knitted wool sweater'],felpa:['Felpa','a photo of a fleece cotton sweatshirt'],borrego:['Polar / borrego','a photo of a sherpa fleece garment'],lino:['Lino','a photo of a linen garment'],lana:['Lana / paño','a photo of a wool coat'],piel:['Piel o vinipiel','a photo of a leather garment'],gamuza:['Gamuza','a photo of a suede garment'],nylon:['Nylon / técnico','a photo of a nylon technical garment'],pana:['Pana','a photo of a corduroy garment'],lona:['Lona / gabardina','a photo of a cotton canvas twill garment'],malla:['Malla deportiva','a photo of a mesh sports garment'],satin:['Satín / vestir','a photo of a satin garment']};
const FABSUB={playera:['algodon','lino','malla'],tank:['algodon','malla'],mangalarga:['algodon','punto'],polo:['algodon','punto'],camisa:['algodon','lino','mezclilla','pana','satin'],topdep:['malla'],sueter:['punto','lana'],cardigan:['punto','lana'],hoodie:['felpa'],sudadera:['felpa','borrego'],jeans:['mezclilla'],pantalon:['lona','lana','pana','lino','algodon'],cargo:['lona','nylon'],short:['algodon','mezclilla','lino','nylon'],jogger:['felpa','nylon'],chamarra:['piel','gamuza','nylon','mezclilla','lona','borrego','pana'],bomber:['nylon','piel','gamuza'],overshirt:['lona','mezclilla','pana','lana'],abrigo:['lana','borrego','nylon'],blazer:['lana','lino','pana'],tenis:['piel','lona','gamuza','malla'],botas:['piel','gamuza'],zapato:['piel','gamuza'],mocasin:['piel','gamuza'],sandalia:['gamuza','piel','nylon']};
const fabsOf=sub=>FABSUB[sub]||Object.keys(FAB);
var FABEMB=null;
const fabLoad=()=>FABEMB?Promise.resolve(FABEMB):fetch('clip-fabrics.json').then(r=>r.json()).then(j=>FABEMB=j);
async function guessFab(url,sub){
  const L=fabsOf(sub);if(L.length===1)return L[0];
  const C=await clipLoad(),E_=await fabLoad(),img=await C.T.RawImage.fromURL(url);const {image_embeds}=await C.vm(await C.proc(img));const e=image_embeds.data;
  let best=L[0],bv=-1e9;for(const k of L){const v=E_[k];if(!v)continue;let s=0;for(let i=0;i<v.length;i++)s+=v[i]*e[i];if(s>bv){bv=s;best=k}}
  return best;
}
/* estilos que puede cubrir una prenda (varios, no uno solo) */
const STYSUB={street:['hoodie','sudadera','cargo','tenis','bomber','playera','jogger','gorra','tank','jeans'],minimal:['playera','mangalarga','pantalon','tenis','sueter','abrigo','tank'],clasico:['camisa','polo','pantalon','mocasin','zapato','sueter','abrigo','jeans','blazer'],elegante:['blazer','abrigo','trench','zapato','mocasin','camisa','pantalon','corbata'],deportivo:['topdep','jogger','running','leggings','tank','short','hoodie','sudadera'],workwear:['overshirt','chamarra','cargo','jeans','botas','pantalon','camisa','chaleco'],starboy:['chamarra','bomber','botas','jeans','playera','tank','hoodie','lentes'],softboy:['sueter','cardigan','camisa','polo','jeans','tenis','playera','mangalarga']};
function guessStyles(i){
  const dark=['negro','gris','vino','rojo'],soft=['crema','beige','blanco','rosa','azul','gris','denim','taupe'],earth=['café','camel','oliva','denim','beige','crema','taupe'],neu=['negro','blanco','gris','beige','crema','marino'];
  const sc={};for(const y in STYSUB){let s=STYSUB[y].includes(i.sub)?2:0;if(!s)continue;
    if(y==='starboy')s+=(dark.includes(i.color)?1:-1.5)+(i.fab==='piel'?1.5:0);
    if(y==='softboy')s+=(soft.includes(i.color)?.8:-1.5)+(['punto','lino'].includes(i.fab)?.8:0);
    if(y==='workwear')s+=(earth.includes(i.color)?.8:-1)+(['lona','mezclilla','pana'].includes(i.fab)?1:0);
    if(y==='minimal')s+=(neu.includes(i.color)?.6:-2)+(i.pat?-2:0);
    if(y==='clasico')s+=(neu.includes(i.color)||i.color==='denim'?.3:-1);
    if(y==='elegante')s+=(i.form>=2?.8:-2);
    if(y==='street')s+=(i.fit===2?1:0);
    if(y==='deportivo')s+=(i.form===0||i.fab==='malla'?.8:-1.5);
    if(s>=1.5)sc[y]=s}
  return Object.entries(sc).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
}
function guessUses(i){
  return Object.keys(OCC).filter(k=>{const b=OCC_BAD[k];if(b&&b.s.includes(i.sub))return false;const d=Math.abs((i.form??1)-OCC[k].ideal);return k==='deportivo'?i.form===0:k==='playa'?i.form<=1&&i.warm===1:k==='casual'||k==='viaje'?d<=1:k==='cita'||k==='noche'?i.form>=1&&d<=1:i.form>=OCC[k].ideal&&d<=1});
}
const stysOf=i=>i.stys&&i.stys.length?i.stys:(styOf(i)?[styOf(i)]:[]);
function analyzeItem(i){if(i.ok)return i;i.stys=guessStyles(i);i.uses=guessUses(i);if(!i.fab&&fabsOf(i.sub).length===1)i.fab=fabsOf(i.sub)[0];return i}
var ANA=false;
async function analyzeAll(){
  if(ANA)return;ANA=true;let ch=0;
  try{for(const i of S.items.slice()){
    if(i.ok||(i.an&&i.fab))continue;
    while(document.body.classList.contains('sheet-open'))await sleep(800);
    const im=imgOf(i);if(!i.fab&&im){try{i.fab=await guessFab(await onWhite(im),i.sub)}catch(e){console.warn(e)}}
    analyzeItem(i);i.an=1;ch++;await sleep(40)}
  if(ch){save();S.results=[];S.prof=null;if(!document.body.classList.contains('sheet-open'))render()}}catch(e){console.warn(e)}
  ANA=false;
}
/* revisión rápida, una por una */
let RV=null;
const pendOk=()=>S.items.filter(i=>!i.ok&&i.cat!=='accesorio');
function openReview(id){const l=id?[id]:pendOk().map(i=>i.id);if(!l.length){toast('Todo confirmado');return}RV={q:l,n:0};reviewLoad()}
function reviewLoad(){const i=byId(RV.q[RV.n]);if(!i){closeSheet();render();return}analyzeItem(i);RV.d={sub:i.sub,color:i.color,fab:i.fab||'',comp:i.comp||'',stys:[...(i.stys||[])],uses:[...(i.uses||[])]};drawReview()}
function rvSet(k,v,multi){const d=RV.d;if(multi){d[k]=d[k].includes(v)?d[k].filter(x=>x!==v):d[k].concat(v)}else d[k]=v;const sc=$('#sheet').scrollTop;drawReview();$('#sheet').scrollTop=sc}
function drawReview(){
  const i=byId(RV.q[RV.n]),d=RV.d,ch=(k,opts,multi)=>`<div class="chips">${opts.map(([v,n])=>`<button class="chip ${(multi?d[k].includes(v):d[k]===v)?'on':''}" onclick="rvSet('${k}','${v}',${multi?1:0})">${n}</button>`).join('')}</div>`;
  openSheet(`<h2>¿Está bien?</h2><p class="hint">${RV.n+1} de ${RV.q.length}. Lo que confirmes ya no lo cambio.</p>
  <div class="rvimg">${garm(i)}</div>
  <label class="f">Tipo</label><select onchange="rvSet('sub',this.value)">${Object.entries(SUBS).filter(([k,v])=>subOK(k,v)||k===d.sub).map(([k,v])=>`<option value="${k}" ${d.sub===k?'selected':''}>${v.s}</option>`).join('')}</select>
  <label class="f">Color · ${d.color}</label><div class="colors">${Object.entries(COL).map(([k,v])=>`<button class="dot ${d.color===k?'on':''}" aria-label="${k}" title="${k}" style="background:${v[0]}" onclick="rvSet('color','${k}')"></button>`).join('')}</div>
  <label class="f">Tela</label>${ch('fab',Object.entries(FAB).map(([k,v])=>[k,v[0]]))}
  <div class="row2" style="margin-top:8px"><button class="btn ghost sm" onclick="$('#lbl').click()">Leer la etiqueta (tela exacta)</button></div><input type="file" accept="image/*" capture="environment" id="lbl" hidden onchange="readLabel(this.files[0]);this.value=''">
  ${d.busy?'<div class="hint">Leyendo la etiqueta… la primera vez tarda.</div>':''}${d.comp?`<div class="hint">Etiqueta: ${esc(d.comp)}</div>`:d.err?`<div class="hint">${d.err}</div>`:''}
  <label class="f">Estilos que puede cubrir</label>${ch('stys',Object.entries(STY),1)}
  <label class="f">Para qué la usas</label>${ch('uses',Object.entries(OCC).map(([k,v])=>[k,v.n]),1)}
  <div style="height:16px"></div><button class="btn" onclick="rvOk()">Está bien, confirmar</button><button class="btn ghost" style="margin-top:8px" onclick="rvNext()">${RV.q.length>1?'Después':'Cerrar'}</button>`);
}
function rvOk(){const i=byId(RV.q[RV.n]),d=RV.d;if(d.sub!==i.sub){i.sub=d.sub;i.cat=SUBS[d.sub].cat}Object.assign(i,{color:d.color,fab:d.fab,comp:d.comp,stys:d.stys,uses:d.uses,style:d.stys[0]||'',ok:1});save();S.results=[];S.prof=null;rvNext()}
function rvNext(){RV.n++;if(RV.n>=RV.q.length){closeSheet();render();return}reviewLoad();$('#sheet').scrollTop=0}
/* etiqueta: lee la composición con reconocimiento de texto en el dispositivo */
const FIBER=[[/algod|cotton|coton/,'algodón','algodon'],[/polie|polyes/,'poliéster','nylon'],[/elast|spandex|lycra/,'elastano',''],[/lino|linen/,'lino','lino'],[/lana|wool|merino/,'lana','lana'],[/nylon|nailon|poliamid|polyamid/,'nylon','nylon'],[/viscos|rayon|rayón|modal|lyocell/,'viscosa',''],[/acril|acryl/,'acrílico','punto'],[/piel|cuero|leather/,'piel','piel'],[/poliuret|polyuret/,'poliuretano','piel']];
function parseLabel(t){
  const got={};const re=/(\d{1,3})\s*%\s*([a-záéíóúñ]+)|([a-záéíóúñ]{3,})\s*:?\s*(\d{1,3})\s*%/gi;let m;
  const low=t.toLowerCase(),numFirst=/\d\s*%\s*[a-záéíóúñ]/.test(low);
  while((m=re.exec(low))){if(numFirst&&!m[1]){re.lastIndex=m.index+m[3].length;continue}const n=+(m[1]||m[4]),w=m[2]||m[3];const f=FIBER.find(x=>x[0].test(w));if(f&&n>0&&n<=100&&!got[f[1]])got[f[1]]=[n,f[2]]}
  return Object.entries(got).sort((a,b)=>b[1][0]-a[1][0]);
}
async function readLabel(f){
  if(!f||!RV)return;const d=RV.d;d.busy=1;d.err='';drawReview();
  try{const T=await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/+esm');const w=await (T.createWorker||T.default.createWorker)(['spa','eng']);
    const {data}=await w.recognize(scaled(await loadImg(f),1600));await w.terminate();const p=parseLabel(data.text);
    if(!p.length)d.err='No alcancé a leer la composición. Acerca la cámara a la parte de los porcentajes, con luz.';
    else{d.comp=p.map(([n,v])=>v[0]+'% '+n).join(', ');const main=p[0][1][1];if(main&&!['mezclilla','felpa','punto','lona','pana','gamuza'].includes(d.fab))d.fab=main}
  }catch(e){console.warn(e);d.err='No pude leer la etiqueta. Revisa tu internet e intenta de nuevo.'}
  d.busy=0;if(RV&&RV.d===d)drawReview();
}
/* tu personalidad: la mezcla de estilos de toda tu ropa y tus outfits */
function personality(){
  const st={};S.items.forEach(i=>{const l=stysOf(i),w=1+Math.min(3,(i.wears||[]).length)*.25;l.forEach(y=>st[y]=(st[y]||0)+w/l.length)});
  const t=Object.values(st).reduce((a,b)=>a+b,0)||1;const mix={};for(const y in st)mix[y]=st[y]/t;
  const D=S.dna&&S.dna.styles;if(D){for(const y in STY)mix[y]=(mix[y]||0)*.5+(D[y]||0)*.5}
  const tot=Object.values(mix).reduce((a,b)=>a+b,0)||1;
  return Object.entries(mix).map(([y,v])=>[y,v/tot]).filter(x=>x[1]>.04).sort((a,b)=>b[1]-a[1]);
}
function personaHtml(){
  if(!S.items.length)return '';const p=personality(),n=pendOk().length;if(!p.length)return '';
  return `<div class="sec"><p class="lbl">Tu personalidad</p><div class="dna"><b>${p.slice(0,3).map(x=>STY[x[0]]).join(' + ')}</b><div class="hint" style="margin:4px 0 10px">No es un solo estilo: es tu mezcla, sacada de tu ropa${S.outfits.length?' y de tus outfits':''}.</div><div class="bars">${bars(Object.fromEntries(p),5)}</div>${n?`<button class="btn" style="margin-top:12px" onclick="openReview()">Confirmar mis prendas (${n})</button><div class="hint">Entre más confirmes, más exacta es.</div>`:''}</div></div>`;
}
