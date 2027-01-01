/* ---------- semana, calendario, maleta por destino ---------- */
let WK={work:'oficina',end:'casual'};
function openWeek(){
  const ch=(k)=>`<div class="chips">${['casual','oficina','semi','cita','noche','deportivo','viaje'].map(o=>`<button class="chip ${WK[k]===o?'on':''}" onclick="WK.${k}='${o}';openWeek()">${OCC[o].n}</button>`).join('')}</div>`;
  openSheet(`<h2>Armar mi semana</h2><p class="hint">Uso el clima que tienes elegido (${WX[S.ctl.weather].n}). Los días que ya planeaste no se tocan.</p><label class="f">Lunes a viernes</label>${ch('work')}<label class="f">Fin de semana</label>${ch('end')}<div style="height:14px"></div><button class="btn" onclick="planWeek()">Armar 7 días</button><button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cancelar</button>`);
}
function planWeek(){
  const keep={occ:S.ctl.occ,res:S.results,seen:S.seen,a:S.ctl.anchor};S.ctl.anchor=null;const used=new Set();let n=0;
  for(let d=0;d<7;d++){
    const iso=addDays(today(),d);if(S.plan[iso])continue;const wd=new Date(iso+'T12:00:00').getDay();
    S.ctl.occ=(wd===0||wd===6)?WK.end:WK.work;S.seen=[];if(generate(false)!=='ok')continue;
    const rep=x=>[x.o.top,x.o.bottom,x.o.vest].filter(Boolean).reduce((n,p)=>n+(used.has(p.id)?1:0),0);const r=S.results.slice().sort((a,b)=>rep(a)-rep(b))[0];if(!r)continue;[r.o.top,r.o.bottom,r.o.vest].filter(Boolean).forEach(p=>used.add(p.id));S.plan[iso]={ids:idsOfLook(r),title:r.title||'',done:false};n++;
  }
  S.ctl.occ=keep.occ;S.ctl.anchor=keep.a;S.results=keep.res;S.seen=keep.seen;save();closeSheet();render();toast(n?'Planeé '+n+' día'+(n>1?'s':''):'No pude armar días: falta ropa o ya estaban planeados');
}
async function shareFile(name,type,data){
  const f=new File([data],name,{type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function exportCal(){
  const esc2=t=>String(t).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');const d8=i=>i.replace(/-/g,'');
  const ev=(uidv,start,title,desc,extra)=>['BEGIN:VEVENT','UID:'+uidv+'@armario','DTSTAMP:'+d8(today())+'T000000Z','DTSTART:'+start,'DURATION:PT10M','SUMMARY:'+esc2(title),'DESCRIPTION:'+esc2(desc),...(extra||[]),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Armario','TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n');
  const url=location.origin+location.pathname;const L=[ev('daily',d8(addDays(today(),1))+'T070000','Elige tu look en Armario',url,['RRULE:FREQ=DAILY'])];
  for(let n=0;n<7;n++){const iso=addDays(today(),n),p=S.plan[iso];if(p)L.push(ev('look-'+iso,d8(iso)+'T071000','Tu look: '+(p.title||'planeado'),p.ids.map(byId).filter(Boolean).map(itemName).join(', ')))}
  shareFile('armario-semana.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Armario//ES',...L,'END:VCALENDAR'].join('\r\n'));
}
async function packCity(){
  const q=$('#pcity').value.trim();if(!q)return;toast('Buscando el clima…');
  try{const g=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name='+encodeURIComponent(q))).json();const p=g.results&&g.results[0];if(!p)return toast('No encontré esa ciudad');
    const w=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`)).json();
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;const hi=avg(w.daily.temperature_2m_max),lo=avg(w.daily.temperature_2m_min),t=(hi+lo)/2;
    S._pk.wx=t<15?'frio':t<24?'templado':'calor';openPack();toast(`${p.name}: ${Math.round(lo)}° a ${Math.round(hi)}° los próximos días`);
  }catch(e){toast('No pude obtener el clima. Elígelo a mano.')}
}
/* ---------- estilo: reto, evolución, inspiración, cuidado ---------- */
const weekKey=()=>String(Math.floor((Date.parse(today()+'T12:00:00Z')/864e5+3)/7));
function challenge(){
  const it=S.items.filter(i=>i.cat!=='accesorio');const least=it.slice().sort((a,b)=>(a.wears||[]).length-(b.wears||[]).length)[0];
  const L=[least?`Arma un look con ${itemName(least)}, lo que menos usas.`:'Sube 3 prendas nuevas a tu clóset.','Un look de un solo tono, de arriba a abajo.','Usa una capa abierta sobre una playera lisa.','Repite tu prenda favorita de una forma que nunca hayas usado.','Un look con un solo color que resalte y lo demás neutro.','Sube una foto de tu outfit tres días seguidos.','Cambia tus tenis de siempre por otro calzado.','Un accesorio protagonista: lentes, reloj o cadena.'];
  return L[+weekKey()%L.length];
}
function chalHtml(){
  const k=weekKey(),done=(S.chal||[]).includes(k);
  return `<div class="sec"><p class="lbl">Reto de la semana</p><div class="dna"><div style="margin-bottom:10px">${esc(challenge())}</div>${done?'<span class="fs ok">Cumplido</span>':'<button class="mini" onclick="chalDone()">Lo cumplí</button>'}<div class="hint" style="margin-top:8px">Retos cumplidos: ${(S.chal||[]).length}</div></div></div>`;
}
function chalDone(){S.chal=S.chal||[];const k=weekKey();if(!S.chal.includes(k))S.chal.push(k);save();render();toast('¡Eso! Reto cumplido')}
function evoHtml(){
  const M={};(S.outfits||[]).forEach(r=>{const m=r.d.slice(0,7);(M[m]=M[m]||[]).push(r)});const keys=Object.keys(M).sort().reverse();if(!keys.length)return '';
  return `<div class="sec"><p class="lbl">Tu evolución</p>${keys.map(m=>{const a=learnAggregate(M[m]);const top=Object.entries(a.styles).sort((x,y)=>y[1]-x[1])[0];return `<div class="day"><div class="dl">${new Date(m+'-15T12:00:00').toLocaleDateString('es-MX',{month:'long'})}</div><div class="dc">${M[m].length} outfit${M[m].length>1?'s':''} · sobre todo ${STY[top[0]]} (${Math.round(top[1]*100)}%)</div></div>`}).join('')}</div>`;
}
function inspoHtml(){return `<div class="sec"><p class="lbl">Inspiración</p><p class="hint" style="margin:0 0 12px">Sube una captura de un look que te guste y lo armo con tu ropa.</p><button class="btn ghost" onclick="$('#insf').click()">Subir captura</button><input type="file" id="insf" accept="image/*" hidden onchange="inspo(this.files[0]);this.value=''"></div>`}
async function inspo(f){
  if(!f)return;openSheet('<h2>Inspiración</h2><p class="hint">Analizando… la primera vez tarda un poco.</p>');
  try{
    const r=await analyzePhoto(f);const slots=[['Arriba',r.up,r.cu],['Abajo',r.low,r.cl],['Calzado',r.feet,null]];const used=new Set();
    const rows=slots.map(([n,x,col])=>{const sub=x&&SUBS[x[0]]?x[0]:null;if(!sub)return '';const cat=SUBS[sub].cat;
      const best=avail().filter(i=>i.cat===cat&&!used.has(i.id)).map(i=>({i,s:(i.sub===sub?3:0)+(col&&i.color===col?2:col&&COL[i.color][1]==='n'&&COL[col][1]==='n'?.5:0)+(cat==='calzado'&&!['sandalia','chanclas'].includes(sub)&&!['sandalia','chanclas'].includes(i.sub)?.6:0)})).sort((a,b)=>b.s-a.s)[0];
      const ok=best&&(best.s>=3||(best.s>=2&&col));if(best)used.add(best.i.id);const label=SUBS[sub].s+(col?' '+col:'');
      return `<div class="wrow"><div class="wt">${best?sw(best.i):flat({cat,color:col||'negro'})}</div><div class="wb"><b>${n}: ${label}</b><span>${ok?'Úsalo con tu '+esc(itemName(best.i)):best?'Lo más parecido: '+esc(itemName(best.i)):'No tienes nada así'}</span>${ok?'':`<div><button class="mini" onclick="addWish('${sub}','${col||'negro'}','${SUBS[sub].s} ${col||''}');toast('En tu lista de deseos')">A deseos</button></div>`}</div></div>`}).join('');
    openSheet(`<h2>Así lo armas</h2><img class="obig" src="${r.thumb}" alt="Inspiración"><p class="hint">Estilo: ${STY[r.st[0][0]]}. Lectura estimada.</p>${rows||'<p>No distingo las prendas. Prueba una foto de cuerpo completo.</p>'}<button class="btn ghost" style="margin-top:12px" onclick="closeSheet()">Cerrar</button>`);
  }catch(e){openSheet('<h2>Inspiración</h2><p class="hint">No pude analizar esa imagen. Revisa tu conexión e intenta otra.</p><button class="btn ghost" onclick="closeSheet()">Cerrar</button>')}
}
const FACE={'Ovalado':['Casi todo te va; un degradado medio con textura arriba es apuesta segura.','Barba corta y pareja.','Lentes rectangulares o redondos suaves.'],
 'Redondo':['Volumen arriba y lados cortos para alargar.','Barba más larga en el mentón que en las mejillas.','Lentes cuadrados o rectangulares.'],
 'Cuadrado':['Degradado bajo o corte clásico corto que respete la mandíbula.','Barba de pocos días, bien delineada.','Lentes redondos u ovalados.'],
 'Alargado':['Menos altura arriba y lados no tan rapados; flequillo corto ayuda.','Barba con volumen a los lados, corta abajo.','Lentes amplios, de aro alto.'],
 'Corazón':['Largo medio arriba, sin demasiado volumen a los lados.','Barba llena para equilibrar el mentón.','Lentes tipo aviador o de aro ligero.']};
function careHtml(){
  const f=S.body&&S.body.face;
  return `<div class="sec"><p class="lbl">Cuidado personal</p><p class="hint" style="margin:0 0 10px">¿Qué forma tiene tu cara?</p><div class="chips">${Object.keys(FACE).map(k=>`<button class="chip ${f===k?'on':''}" onclick="setFace('${k}')">${k}</button>`).join('')}</div>${f?`<ul class="tips" style="margin-top:12px"><li><b>Corte:</b> ${FACE[f][0]}</li><li><b>Barba:</b> ${FACE[f][1]}</li><li><b>Lentes:</b> ${FACE[f][2]}</li></ul><div class="hint">Son guías generales; tu barbero manda.</div>`:''}</div>`;
}
function setFace(k){S.body=Object.assign({build:[]},S.body,{face:k});save();render()}
/* ---------- compartir look, corregir outfit, varias prendas en una foto ---------- */
async function shareLook(i){
  const r=S.results[i];if(!r)return;const l=[r.o.top,r.o.outer,r.o.vest,r.o.bottom,r.o.shoe].filter(Boolean);
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,1080,1350);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.fillText(r.title||'Mi look',60,110);
  for(let n=0;n<l.length;n++){const p=l[n],x=60+(n%2)*500,y=170+Math.floor(n/2)*380;g.fillStyle='#1d1d1d';g.fillRect(x,y,460,340);const src=imgOf(p);
    if(src){try{const im=await new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src=src});const k=Math.min(420/im.width,270/im.height);g.drawImage(im,x+230-im.width*k/2,y+150-im.height*k/2,im.width*k,im.height*k)}catch(e){}}
    else{g.fillStyle=COL[p.color][0];g.fillRect(x+130,y+50,200,210)}
    g.fillStyle='#fff';g.font='32px sans-serif';g.fillText(itemName(p).slice(0,26),x+20,y+320)}
  c.toBlob(b=>b&&shareFile('mi-look.png','image/png',b),'image/png');
}
function fixOutfit(id,k,v){
  const r=S.outfits.find(x=>x.id===id);if(!r)return;if(k==='cu'||k==='cl')r[k]=v||null;else r[k]=v?[v,1]:null;
  S.dna=learnAggregate(S.outfits);S.prof=null;S.results=[];S.shopKey='';save();render();openOutfit(id);
}
function fixHtml(r){
  const sel=(k,cats,val)=>`<select onchange="fixOutfit('${r.id}','${k}',this.value)"><option value="">No se ve</option>${Object.entries(SUBS).filter(([s,v])=>cats.includes(v.cat)&&subOK(s,v)).map(([s,v])=>`<option value="${s}" ${val===s?'selected':''}>${v.s}</option>`).join('')}</select>`;
  const col=(k,val)=>`<select onchange="fixOutfit('${r.id}','${k}',this.value)"><option value="">No se ve</option>${Object.keys(COL).map(c=>`<option ${val===c?'selected':''}>${c}</option>`).join('')}</select>`;
  return `<label class="f">¿Leí mal? Corrígeme</label><div class="fix"><span>Arriba</span>${sel('up',['top','capa'],r.up&&r.up[0])}${col('cu',r.cu)}<span>Abajo</span>${sel('low',['bottom'],r.low&&r.low[0])}${col('cl',r.cl)}<span>Calzado</span>${sel('feet',['calzado'],r.feet&&r.feet[0])}<span></span></div>`;
}
async function splitPhoto(f){
  if(!f)return;toast('Separando prendas…');
  try{const im=await loadImg(f);const src=scaled(im,900);const mk=await segMask(src).catch(()=>null);SPLIT=[];SHAPE=null;cutout(src,2,mk);const parts=SPLIT;SPLIT=null;
    if(!parts||parts.length<2){toast('Solo veo una prenda. Sepáralas más sobre un fondo liso.');return batchAdd([f])}
    const files=await Promise.all(parts.map((c,n)=>new Promise(ok=>c.toBlob(b=>ok(new File([b],'p'+n+'.jpg',{type:'image/jpeg'})),'image/jpeg',.9))));
    batchAdd(files);
  }catch(e){SPLIT=null;toast('No pude separar esa foto')}
}
