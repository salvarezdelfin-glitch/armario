/* ---------- reconocimiento de prendas con un modelo de imagen (MobileCLIP, corre en tu dispositivo) ---------- */
let CLIPP=null,CLIPL=null,CLIPDT='fp16';
function clipLoad(){
  if(CLIPP)return CLIPP;
  CLIPP=(async()=>{
    const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm');
    CLIPL=await (await fetch('clip-labels.json')).json();
    const proc=await T.AutoProcessor.from_pretrained('Xenova/mobileclip_s0');
    let vm;try{vm=await T.CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0',{dtype:CLIPDT,device:'wasm'})}catch(e){if(CLIPDT==='fp16'){CLIPDT='fp32';vm=await T.CLIPVisionModelWithProjection.from_pretrained('Xenova/mobileclip_s0',{dtype:'fp32',device:'wasm'})}else throw e}
    return {T,proc,vm};
  })().catch(e=>{CLIPP=null;throw e});
  return CLIPP;
}
function warmClip(){try{if(navigator.connection&&navigator.connection.saveData)return;clipLoad().catch(()=>{})}catch(e){}}
function onWhite(url){return new Promise(res=>{const im=new Image();im.onload=()=>{const s=224,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,s,s);const k=Math.min(s/im.width,s/im.height)*.92,w=im.width*k,h=im.height*k;x.drawImage(im,(s-w)/2,(s-h)/2,w,h);res(c.toDataURL('image/jpeg',.92))};im.onerror=()=>res(url);im.src=url})}
async function clipClassify(url,retry){
  try{return await clipRun(url)}catch(e){if(!retry&&CLIPDT==='fp16'){CLIPDT='fp32';CLIPP=null;return clipClassify(url,true)}throw e}
}
async function clipRun(url){
  const C=await clipLoad();
  const img=await C.T.RawImage.fromURL(url);
  const inp=await C.proc(img);const {image_embeds}=await C.vm(inp);
  const e=image_embeds.data;let n=0;for(const v of e)n+=v*v;n=Math.sqrt(n)||1;
  const cand=Object.entries(CLIPL).filter(([k])=>SUBS[k]&&(!SUBS[k].g||SUBS[k].g===GEN));
  const sc=cand.map(([k,v])=>{let s=0;for(let i=0;i<v.length;i++)s+=v[i]*e[i];return [k,s/n*100]});
  const mx=Math.max(...sc.map(x=>x[1]));const ex=sc.map(([k,s])=>[k,Math.exp(s-mx)]);const z=ex.reduce((a,b)=>a+b[1],0);
  return ex.map(([k,v])=>[k,v/z]).sort((a,b)=>b[1]-a[1]).slice(0,4);
}
function centerColor(c){
  try{const w=c.width,h=c.height,x0=Math.round(w*.3),y0=Math.round(h*.3),cw=Math.max(1,Math.round(w*.4)),ch=Math.max(1,Math.round(h*.4));
    const d=c.getContext('2d',{willReadFrequently:true}).getImageData(x0,y0,cw,ch).data;const r=[],g=[],b=[];
    const pxs=[];for(let i=0;i<d.length;i+=16)pxs.push([d[i],d[i+1],d[i+2]]);
    return colorOfPixels(pxs,null)}catch(e){return 'negro'}
}
function pickSub(k){cap();E._userSub=true;E._det={sub:k,src:'tú'};E.sub=k;E.cat=SUBS[k].cat;if(E._new){E.warm=SUBS[k].w;E.form=SUBS[k].f}E._msg='';drawEdit()}
async function smartGuess(){
  if(!E._new||E._userSub||!E.img)return;
  const id=E.id,tk=E._tk=(E._tk||0)+1;
  if(!E.cut&&E._src&&!E._userColor)E.color=centerColor(E._src);
  E._analyzing=true;if($('#ov').classList.contains('open'))drawEdit();
  try{
    const url=E.cut?await onWhite(E.img):E.img;
    const top=await clipClassify(url);
    if(!E||E.id!==id||E._tk!==tk)return;
    if(!E._userSub){const sub=top[0][0];E.sub=sub;E.cat=SUBS[sub].cat;E.warm=SUBS[sub].w;E.form=SUBS[sub].f;E._det={sub,src:'modelo',p:top[0][1]}}
    E._cands=top.map(x=>x[0]);E._analyzing=false;E._msg='';
  }catch(err){
    if(E&&E.id===id&&E._tk===tk){E._analyzing=false;E._msg=E._det?'No pude usar el reconocimiento avanzado (¿sin internet?). Usé la forma de la prenda; corrígelo si hace falta.':'Elige el tipo de prenda abajo.'}
  }
  if(E&&E.id===id&&$('#ov').classList.contains('open'))drawEdit();
}
function detCard(){
  if(E._analyzing&&!E._det)return '<div class="detc"><div class="dl">Analizando la prenda…</div></div>';
  if(!E._det)return '';
  const k=E._det.sub;const al=(E._cands||[]).filter(x=>x!==k).slice(0,3);
  return `<div class="detc"><div class="dl">${E._analyzing?'Afinando con el reconocimiento…':E._det.src==='tú'?'Tu elección':'Detecté'}</div><div class="dv">${SUBS[k].s}</div><div class="dm">Categoría: <b>${CATS[SUBS[k].cat]}</b> · Color: <b>${esc(E.color)}</b></div>${al.length?`<div class="hint" style="margin:10px 0 6px">¿Es otra cosa?</div><div class="chips">${al.map(x=>`<button class="chip" onclick="pickSub('${x}')">${SUBS[x].s}</button>`).join('')}</div>`:''}</div>`;
}
/* ---------- aprender de tus fotos: estilos, prendas y colores que más usas ---------- */
let CLIPS=null,CLIPW=null;
async function learnLabels(){if(!CLIPS){CLIPS=await (await fetch('clip-styles.json')).json();CLIPW=await (await fetch('clip-worn.json')).json()}}
async function clipEmbed(url,retry){
  try{
    const C=await clipLoad();const img=await C.T.RawImage.fromURL(url);
    const inp=await C.proc(img);const {image_embeds}=await C.vm(inp);
    const e=Float32Array.from(image_embeds.data);let n=0;for(const v of e)n+=v*v;n=Math.sqrt(n)||1;
    return e.map(v=>v/n);
  }catch(err){if(!retry&&CLIPDT==='fp16'){CLIPDT='fp32';CLIPP=null;return clipEmbed(url,true)}throw err}
}
function clipRank(e,L,ok){
  const cand=Object.entries(L).filter(([k])=>ok(k));
  const sc=cand.map(([k,v])=>{let s=0;for(let i=0;i<v.length;i++)s+=v[i]*e[i];return [k,s*100]});
  const mx=Math.max(...sc.map(x=>x[1]));const ex=sc.map(([k,s])=>[k,Math.exp(s-mx)]);const z=ex.reduce((a,b)=>a+b[1],0);
  return ex.map(([k,v])=>[k,v/z]).sort((a,b)=>b[1]-a[1]);
}
function cropURL(c,x0,y0,x1,y1){
  const w=c.width,h=c.height;const sx=Math.round(w*x0),sy=Math.round(h*y0),sw=Math.max(8,Math.round(w*(x1-x0))),sh=Math.max(8,Math.round(h*(y1-y0)));
  const k=224/Math.max(sw,sh);const o=document.createElement('canvas');o.width=o.height=224;const x=o.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,224,224);const dw=sw*k,dh=sh*k;x.drawImage(c,sx,sy,sw,sh,(224-dw)/2,(224-dh)/2,dw,dh);
  return o.toDataURL('image/jpeg',.9);
}
function regionColor(c,x0,y0,x1,y1){
  try{const w=c.width,h=c.height;const sx=Math.round(w*x0),sy=Math.round(h*y0),sw=Math.max(4,Math.round(w*(x1-x0))),sh=Math.max(4,Math.round(h*(y1-y0)));
    const d=c.getContext('2d',{willReadFrequently:true}).getImageData(sx,sy,sw,sh).data;const px=[];
    for(let i=0;i<d.length;i+=24){const r=d[i],g=d[i+1],b=d[i+2];
      if(r>95&&g>40&&b>20&&r>g&&g>b&&r-g>12&&r-b>25&&Math.max(r,g,b)-Math.min(r,g,b)>15&&r<250)continue; /* piel */
      px.push([r,g,b])}
    return px.length>20?colorOfPixels(px,null):null}catch(e){return null}
}
async function analyzePhoto(file){
  const im=await loadImg(file);const c=scaled(im,640);await learnLabels();
  const grp=cats=>k=>SUBS[k]&&cats.includes(SUBS[k].cat)&&(!SUBS[k].g||SUBS[k].g===GEN);
  const st=clipRank(await clipEmbed(cropURL(c,0,0,1,1)),CLIPS,()=>true);
  const up=clipRank(await clipEmbed(cropURL(c,.15,.14,.85,.52)),CLIPW,grp(['top','capa']))[0];
  const low=clipRank(await clipEmbed(cropURL(c,.2,.5,.8,.88)),CLIPW,grp(['bottom']))[0];
  const feet=clipRank(await clipEmbed(cropURL(c,.1,.84,.9,1)),CLIPW,grp(['calzado']))[0];
  const tc=scaled(c,320);return {thumb:tc.toDataURL('image/jpeg',.72),st:st.slice(0,3),up,low,feet,cu:regionColor(c,.3,.2,.7,.5),cl:regionColor(c,.3,.52,.7,.85)};
}
function learnAggregate(list){
  const sty={},col={},sub={};
  list.forEach(r=>{r.st.forEach(([k,p])=>sty[k]=(sty[k]||0)+p);
    [[r.up,1],[r.low,1],[r.feet,.8]].forEach(([x,wt])=>{if(x&&x[1]>.3)sub[x[0]]=(sub[x[0]]||0)+wt});
    [r.cu,r.cl].forEach(c=>{if(c)col[c]=(col[c]||0)+1})});
  const tot=Object.values(sty).reduce((a,b)=>a+b,0)||1;Object.keys(sty).forEach(k=>sty[k]=+(sty[k]/tot).toFixed(3));
  const mx=Math.max(1,...Object.values(sub));Object.keys(sub).forEach(k=>sub[k]=+(sub[k]/mx).toFixed(2));
  return {n:list.length,styles:sty,colors:col,subs:sub,t:Date.now()};
}
let LRN={items:[],busy:false,total:0,done:0,err:''};
function openLearn(){LRN={items:[],busy:false,total:0,done:0,err:''};drawLearn();warmClip()}
function bars(o,n){return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,p])=>`<div class="bar"><span>${STY[k]||k}</span><i><u style="width:${Math.round(p*100)}%"></u></i><b>${Math.round(p*100)}%</b></div>`).join('')}
function drawLearn(){
  const agg=LRN.items.length?learnAggregate(LRN.items):null;const D=S.dna;
  const pcs=o=>Object.entries(o||{}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k])=>SUBS[k]?SUBS[k].s:k).join(', ');
  openSheet(`<h2>Aprender de mis fotos</h2>
  <p class="hint" style="margin-top:8px">Sube fotos tuyas con tus outfits; de cuerpo completo se lee mejor. Se analizan en tu dispositivo. Guardo en tu cuenta una miniatura de cada outfit y lo que aprendo de él; puedes borrarlos cuando quieras.</p>
  <input type="file" id="lfiles" accept="image/*" multiple hidden>
  <div class="row2"><button class="btn ghost sm" ${LRN.busy?'disabled':''} onclick="$('#lfiles').click()">${LRN.busy?`Analizando ${LRN.done} de ${LRN.total}…`:LRN.items.length?'Agregar más fotos':'Elegir fotos'}</button></div>
  ${LRN.busy?`<div class="pbar"><u style="width:${Math.round(LRN.done/Math.max(1,LRN.total)*100)}%"></u></div><div class="hint">La primera vez descarga el reconocimiento (unos 25 MB). Puede tardar un poco.</div>`:''}
  ${LRN.err?`<div class="au-e">${esc(LRN.err)}</div>`:''}
  ${agg?`<label class="f">Lo que veo en estas fotos</label><div class="bars">${bars(agg.styles,5)}</div>
   <div class="hint" style="margin-top:10px">Colores que repites</div><div class="colors" style="margin-top:6px">${Object.entries(agg.colors).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([c])=>`<span class="dot" title="${c}" style="background:${COL[c][0]}"></span>`).join('')}</div>
   <div class="hint" style="margin-top:10px">Prendas que más aparecen: ${esc(pcs(agg.subs))}.</div>
   <div class="lthumbs">${LRN.items.map(r=>`<div><img src="${r.thumb}" alt=""><small>${STY[r.st[0][0]]}</small></div>`).join('')}</div>
   <div style="height:12px"></div><button class="btn" onclick="learnApply()" ${LRN.busy?'disabled':''}>Guardar lo aprendido</button>`
  :D?`<label class="f">Lo que ya aprendí (${D.n} fotos)</label><div class="bars">${bars(D.styles,5)}</div><div class="hint" style="margin-top:10px">Prendas que más repites: ${esc(pcs(D.subs))}.</div><div style="height:10px"></div><button class="btn danger sm" onclick="learnReset()">Borrar lo aprendido</button>`:''}
  <div style="height:10px"></div><button class="btn ghost" onclick="closeSheet()">Cerrar</button>`);
  $('#lfiles').onchange=e=>{const f=[...e.target.files];e.target.value='';learnRun(f)};
}
async function learnRun(files){
  files=files.filter(f=>/^image\//.test(f.type)||!f.type);if(!files.length)return;
  LRN.busy=true;LRN.total+=files.length;LRN.err='';drawLearn();let fail=0;
  for(const f of files){
    try{LRN.items.push(await analyzePhoto(f))}catch(e){fail++;console.warn(e)}
    LRN.done++;drawLearn();await sleep(20);
  }
  LRN.busy=false;if(fail)LRN.err=fail===files.length?'No pude analizar esas fotos. Revisa tu conexión (la primera vez descarga el modelo) e intenta otra vez.':`No pude leer ${fail} foto${fail>1?'s':''}.`;
  drawLearn();
}
function learnApply(){
  if(!LRN.items.length)return;const a={n:LRN.items.length};
  S.outfits=LRN.items.map(r=>Object.assign({id:uid(),d:today()},r)).concat(S.outfits).slice(0,40);
  S.dna=learnAggregate(S.outfits);
  const ranked=Object.entries(S.dna.styles).sort((x,y)=>y[1]-x[1]);
  S.vibe.styles=ranked.filter(([k,p],i)=>i<2&&p>=.14).map(x=>x[0]);
  const tot=Object.values(S.dna.colors).reduce((x,y)=>x+y,0)||1;
  const share=ks=>ks.reduce((x,k)=>x+(S.dna.colors[k]||0),0)/tot;
  const best=Object.keys(TONES).map(k=>[k,share(TONES[k])]).sort((x,y)=>y[1]-x[1])[0];
  if(best&&best[1]>=.55)S.vibe.tone=best[0];
  S.prof=null;S.results=[];S.seen=[];save();closeSheet();render();toast('Aprendí de '+a.n+' foto'+(a.n>1?'s':'')+': ahora tus looks se parecen más a ti');
}
function learnReset(){S.outfits=[];S.dna=null;S.prof=null;S.results=[];save();closeSheet();render();toast('Listo, borré lo aprendido')}
function starter(){
  const PM=[['Playera blanca','playera','blanco',1,1],['Playera negra','playera','negro',1,1],['Camisa de lino','camisa','beige',1,2],['Camisa blanca','camisa','blanco',1,3],['Camisa azul marino','camisa','marino',2,2],['Polo','polo','azul',1,2],['Suéter gris','sueter','gris',3,2],['Suéter vino','sueter','vino',3,2],['Sudadera gris','hoodie','gris',2,1],
  ['Jeans oscuros','jeans','denim',2,1],['Jeans negros','jeans','negro',2,1],['Chinos beige','pantalon','beige',2,2],['Pantalón de vestir gris','pantalon','gris',2,3],['Shorts','short','beige',1,0],['Joggers','jogger','gris',2,0],
  ['Chamarra de mezclilla','chamarra','denim',2,1],['Overshirt oliva','overshirt','oliva',1,1],['Blazer marino','blazer','marino',2,3],['Abrigo largo','abrigo','negro',3,3],
  ['Tenis blancos','tenis','blanco',2,1],['Botines café','botas','café',3,2],['Zapatos de vestir','zapato','negro',2,3],['Sandalias','sandalia','café',1,1],
  ['Reloj clásico','reloj','negro',2,3],['Lentes de sol','lentes','negro',1,1],['Bufanda','bufanda','gris',3,1],['Gorra','gorra','marino',1,1],['Cinturón de piel','cinturon','café',2,2]];
  const PW=[['Blusa blanca','blusa','blanco',1,2],['Crop top negro','crop','negro',1,1],['Playera básica blanca','playera','blanco',1,1],['Top de tirantes','tank','beige',1,1],['Blusa satinada','blusa','crema',1,3],['Camisa oversize azul','camisa','azul',1,2,2],['Suéter crema','sueter','crema',3,2,2],['Cárdigan beige','cardigan','beige',2,2],['Hoodie gris','hoodie','gris',2,1,2],
  ['Jeans mom','jeans','denim',2,1,2],['Jeans negros','jeans','negro',2,1],['Pantalón de sastre negro','pantalon','negro',2,3,2],['Falda midi','falda','café',1,2],['Short de mezclilla','short','denim',1,1],['Leggings','leggings','negro',2,0],
  ['Vestido negro midi','vestido','negro',1,3],['Vestido de lino','vestido','beige',1,2],
  ['Chamarra de mezclilla','chamarra','denim',2,1],['Blazer camel','blazer','camel',2,3,2],['Trench','trench','camel',2,2],['Chamarra de piel','chamarra','negro',2,1],
  ['Tenis blancos','tenis','blanco',2,1],['Botines negros','botas','negro',3,2],['Tacones negros','tacones','negro',2,2],['Bailarinas','bailarinas','beige',1,1],['Sandalias','sandalia','café',1,1],
  ['Bolsa de hombro','bolsa','café',2,2],['Aretes dorados','joyeria','camel',2,2],['Lentes de sol','lentes','negro',1,1],['Cinturón','cinturon','café',2,2],['Bufanda','bufanda','gris',3,1]];
  const P=GEN==='m'?PW:PM;
  P.forEach(([name,sub,color,warm,form,fit])=>S.items.push({id:uid(),name,sub,cat:SUBS[sub].cat,color,warm,form,style:'',fit:fit==null?1:fit,img:'',cut:false}));
  save();S.prof=null;render();toast('Listo. Cámbialas por las tuyas cuando quieras')}

if(SESS){$('#who').textContent='@'+SESS.u;setSync('ok')}else{$('#who').style.display='none';showAuth('in')}
render();
(async()=>{DB=await idbOpen();await idbAll();render();if(SESS)pullAll()})();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
$('#imp').onchange=e=>{const f=e.target.files[0];if(f)importFile(f);e.target.value=''};
var APP_VERSION = "2027-01-01.1";
if(/github\.io$/.test(location.hostname)){
  try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(r=>{try{r.update()}catch(e){}})}catch(e){}
  let lastUpdateCheck=0;window.__upd=null;
  window.armUpd=v=>location.replace(location.pathname+'?v='+encodeURIComponent(v));
  const busy=()=>{const ae=document.activeElement;return (ae&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName))||$('#ov').classList.contains('open')||$('#auth').classList.contains('open')};
  const checkForUpdate=()=>{
    const now=Date.now();if(now-lastUpdateCheck<30000||!window.fetch)return;lastUpdateCheck=now;
    fetch(location.pathname+'?_='+now,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
      const m=t.match(new RegExp('APP_'+'VERSION = "([^"]+)"'));if(!m||m[1]===APP_VERSION)return;
      if(busy()){if(!window.__upd)toast('Hay una versión nueva. Se instala al cerrar esto');window.__upd=m[1];return}
      armUpd(m[1]);
    }).catch(()=>{});
  };
  window.checkForUpdate=checkForUpdate;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForUpdate()});
  window.addEventListener('focus',checkForUpdate);window.addEventListener('online',checkForUpdate);
  setTimeout(checkForUpdate,1200);setInterval(checkForUpdate,5*60000);
}
