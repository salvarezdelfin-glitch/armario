/* ---------- uso, estadísticas, clima, agenda, maleta, respaldo ---------- */
const pad2=n=>String(n).padStart(2,'0');
const isoOf=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>isoOf(new Date());
const addDays=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return isoOf(d)};
const money=n=>'$'+Math.round(n).toLocaleString('es-MX');
function dayLabel(iso){const t=today();if(iso===t)return 'Hoy';if(iso===addDays(t,1))return 'Mañana';if(iso===addDays(t,-1))return 'Ayer';return new Date(iso+'T12:00:00').toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')}
function addWear(o){o.wears=o.wears||[];if(o.wears[o.wears.length-1]!==today())o.wears.push(today())}
function idsOfLook(r){return [r.o.top,r.o.bottom,r.o.vest,r.o.outer,r.o.shoe].filter(Boolean).map(x=>x.id).concat((r.acc||[]).map(a=>a.id))}
function wear(ids){ids.forEach(id=>{const it=byId(id);if(it)addWear(it)});S.prof=null;save();render()}
function wearLook(src,i){const r=src==='res'?S.results[i]:S.favs[i];const ids=src==='res'?idsOfLook(r):r.ids;wear(ids);toast('Registrado: '+ids.length+' prendas usadas hoy')}
function usageLine(i){
  const w=i.wears||[];if(!w.length&&!(+i.price>0))return '';
  const t=[];
  if(w.length)t.push(`Usada ${w.length} ${w.length>1?'veces':'vez'}, la última ${dayLabel(w[w.length-1]).toLowerCase()}`);
  if(+i.price>0&&w.length)t.push(`costo por uso ${money(i.price/w.length)}`);
  return t.length?`<div class="hint" style="margin-top:10px">${t.join(' · ')}</div>`:'';
}
function statsHtml(){
  const it=S.items;if(it.length<3)return '';
  const worn=it.filter(i=>(i.wears||[]).length);
  const never=it.filter(i=>!(i.wears||[]).length&&i.cat!=='accesorio');
  const val=it.reduce((a,i)=>a+(+i.price||0),0);
  let h=`<div class="dna" style="margin-top:12px"><p class="lbl">Tu clóset en números</p><div class="stats"><div><b>${it.length}</b><span>prendas</span></div><div><b>${never.length}</b><span>sin usar</span></div><div><b>${val?money(val):'—'}</b><span>valor</span></div></div>`;
  if(!worn.length)h+=`<div class="nt">Toca “Me lo puse hoy” en tus looks y aquí verás qué usas más, qué no usas y cuánto te cuesta cada uso. Agrega el precio de tus prendas para el costo por uso.</div>`;
  else{
    const top=worn.slice().sort((a,b)=>b.wears.length-a.wears.length).slice(0,3);
    h+=`<div class="nt"><b>Más usadas:</b> ${top.map(i=>`${esc(itemName(i))} (${i.wears.length})`).join(', ')}.</div>`;
    if(never.length)h+=`<div class="nt"><b>Dales una oportunidad:</b> ${never.slice(0,3).map(i=>esc(itemName(i))).join(', ')}${never.length>3?` y ${never.length-3} más`:''}.</div>`;
    const cp=worn.filter(i=>+i.price>0).map(i=>({i,c:i.price/i.wears.length})).sort((a,b)=>a.c-b.c);
    if(cp.length)h+=`<div class="nt"><b>Mejor costo por uso:</b> ${esc(itemName(cp[0].i))} (${money(cp[0].c)}).</div>`;
  }
  return h+'</div>';
}

/* clima real (Open-Meteo, sin llave) */
function wxLine(){const w=S.wx;if(!w)return '';return `<div class="hint" style="margin-top:10px">Hoy en tu zona: ${w.t}° (de ${w.min}° a ${w.max}°)${w.rain?', con probabilidad de lluvia':''}. Ya apliqué el clima.</div>`}
async function useWeather(){
  if(!navigator.geolocation){toast('Tu navegador no da la ubicación');return}
  toast('Buscando el clima…');
  try{
    const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:9000,maximumAge:1800000}));
    const la=pos.coords.latitude.toFixed(2),lo=pos.coords.longitude.toFixed(2);
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&current=apparent_temperature,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1');
    const j=await r.json();
    const mx=j.daily.temperature_2m_max[0],mn=j.daily.temperature_2m_min[0],ap=j.current.apparent_temperature;
    const feel=(ap+(mx+mn)/2)/2;
    const rain=(j.daily.precipitation_probability_max[0]||0)>=50||j.current.precipitation>0;
    S.wx={t:Math.round(ap),min:Math.round(mn),max:Math.round(mx),rain};
    S.ctl.weather=feel<15?'frio':feel<25?'templado':'calor';S.ctl.rain=rain;
    save();S.results=[];S.seen=[];render();toast('Clima aplicado: '+S.wx.t+'°');
  }catch(e){toast('No pude obtener el clima. Elígelo a mano.')}
}

/* agenda de looks */
function openPlan(src,i){
  const r=src==='res'?S.results[i]:S.favs[i];const ids=src==='res'?idsOfLook(r):r.ids;S._planSrc={ids,title:r.title||''};
  openSheet(`<h2>Planear look</h2><p style="color:var(--mute);margin:6px 0 0">¿Qué día te lo pones?</p><div class="chips" style="margin-top:16px">${[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(n=>{const d=addDays(today(),n);return `<button class="chip" onclick="setPlan('${d}')">${dayLabel(d)}${S.plan[d]?' · ya hay look':''}</button>`}).join('')}</div><div style="height:18px"></div><button class="btn ghost" onclick="closeSheet()">Cancelar</button>`);
}
function setPlan(d){S.plan[d]={ids:S._planSrc.ids,title:S._planSrc.title,done:false};save();closeSheet();toast('Planeado para '+dayLabel(d).toLowerCase());render()}
function planWear(d){const p=S.plan[d];if(!p)return;p.done=true;wear(p.ids)}
function planDel(d){delete S.plan[d];save();render()}
function agendaHtml(){
  const t=today();let h=`<div class="sec"><p class="lbl">Esta semana</p><div class="row2" style="margin:0 0 12px"><button class="btn ghost sm" onclick="openWeek()">Armar mi semana</button><button class="btn ghost sm" onclick="exportCal()">Recordatorio en calendario</button></div>`;
  for(let n=0;n<7;n++){
    const d=addDays(t,n);const p=S.plan[d];const its=p?p.ids.map(byId).filter(Boolean):[];
    h+=`<div class="day"><div class="dl">${dayLabel(d)}</div><div class="dc">${p?`<div class="mstrip">${its.map(x=>`<div class="mt">${sw(x)}</div>`).join('')}</div><div class="dact">${p.done?'<span class="fs ok">Usado</span>':`<button class="mini" onclick="planWear('${d}')">Me lo puse</button>`}<button class="mini" onclick="planDel('${d}')">Quitar</button></div>`:`<span class="mutetxt">Sin planear. Arma un look y toca Planear.</span>`}</div></div>`;
  }
  return h+'</div>';
}

/* maleta */
function packPick(cat,n,occ,wxk){
  if(!n)return [];
  const W=WX[wxk].L,ideal=OCC[occ].ideal;const P=profile();
  const l=avail().filter(i=>i.cat===cat).map(i=>({i,s:-Math.abs(i.form-ideal)*1.5-(cat==='accesorio'?0:Math.abs(i.warm-W))+(COL[i.color][1]==='n'?1:0)+(P.toneSet.includes(i.color)?.6:0)+Math.random()*.4})).sort((a,b)=>b.s-a.s);
  const out=[],seen=new Set();
  for(const x of l){if(out.length>=n)break;const k=x.i.sub+x.i.color;if(seen.has(k))continue;seen.add(k);out.push(x.i)}
  for(const x of l){if(out.length>=n)break;if(!out.includes(x.i))out.push(x.i)}
  return out;
}
function buildPack(days,wxk,occ){
  const tops=Math.min(8,Math.ceil(days*.8)),bots=Math.max(1,Math.min(4,Math.ceil(days/2.5))),outs=wxk==='frio'?2:wxk==='templado'?1:0;
  const ids=[].concat(packPick('top',tops,occ,wxk),packPick('bottom',bots,occ,wxk),packPick('capa',outs,occ,wxk),packPick('calzado',days>4?3:2,occ,wxk),packPick('accesorio',3,occ,wxk)).map(i=>i.id);
  S.pack={days,wx:wxk,occ,ids,done:{}};save();
}
const ESS=d=>['Ropa interior ×'+(d+1),'Calcetines ×'+(d+1),'Cargador y cable','Artículos de aseo','Documentos y cartera','Ropa para dormir'];
function openPack(){
  const p=S.pack;const pk=S._pk=S._pk||{days:p?p.days:3,wx:p?p.wx:'templado',occ:p?p.occ:'casual'};
  let h=`<h2>Maleta de viaje</h2><p style="color:var(--mute);margin:6px 0 0">Armo la lista con tu ropa: prendas que se combinan entre sí para llevar menos.</p>
  <label class="f">Días</label><div class="chips">${[1,2,3,4,5,7,10,14].map(n=>`<button class="chip ${pk.days===n?'on':''}" onclick="pkSet('days',${n})">${n}</button>`).join('')}</div>
  <label class="f">Destino (opcional)</label><div class="row2" style="margin:0"><input type="text" id="pcity" placeholder="Ciudad"><button class="btn ghost sm" style="flex:0 0 auto" onclick="packCity()">Ver clima</button></div>
  <label class="f">Clima del destino</label><div class="chips">${Object.entries(WX).map(([k,v])=>`<button class="chip ${pk.wx===k?'on':''}" onclick="pkSet('wx','${k}')">${v.n}</button>`).join('')}</div>
  <label class="f">Tipo de viaje</label><div class="chips">${['casual','oficina','semi','etiqueta','playa','deportivo'].map(k=>`<button class="chip ${pk.occ===k?'on':''}" onclick="pkSet('occ','${k}')">${OCC[k].n}</button>`).join('')}</div>
  <div style="height:16px"></div><button class="btn" onclick="pkBuild()">${p?'Armar de nuevo':'Armar maleta'}</button>`;
  if(p){
    const its=p.ids.map(byId).filter(Boolean);const row=(id,html)=>`<button class="prow ${p.done[id]?'ok':''}" onclick="packToggle('${id}')"><span class="ck"></span>${html}</button>`;
    h+=`<label class="f">Ropa · ${its.length} prendas para ${p.days} día${p.days>1?'s':''}</label>`+GROUPS.map(g=>{const l=its.filter(i=>i.cat===g.cat);return l.length?`<div class="pg">${g.n}</div>`+l.map(i=>row(i.id,`<span class="pt">${sw(i)}</span><span>${esc(itemName(i))}</span>`)).join(''):''}).join('');
    h+=`<label class="f">No olvides</label>`+ESS(p.days).map((t,k)=>row('e'+k,`<span>${t}</span>`)).join('');
    if(!its.length)h+=`<div class="hint">Aún no tienes prendas suficientes para armar la lista. Agrega más al clóset.</div>`;
  }
  openSheet(h+`<div style="height:16px"></div><button class="btn ghost" onclick="closeSheet()">Cerrar</button>`);
}
function pkSet(k,v){S._pk[k]=v;openPack()}
function pkBuild(){buildPack(S._pk.days,S._pk.wx,S._pk.occ);openPack()}
function packToggle(id){S.pack.done[id]=!S.pack.done[id];save();openPack()}

/* respaldo e instalación */
async function exportData(){
  const data={app:'armario',v:1,at:new Date().toISOString(),items:S.items.map(i=>Object.assign({},i,{img:imgOf(i),backImg:backOf(i)})),favs:S.favs,ctl:S.ctl,vibe:S.vibe,neg:S.neg,hideGap:S.hideGap,plan:S.plan,pack:S.pack,refs:S.refs,me:S.me,dna:S.dna,body:S.body,outfits:S.outfits,taste:S.taste,wish:S.wish,budget:S.budget,chal:S.chal};
  const name='armario-respaldo-'+today()+'.json';const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Respaldo de Armario'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Respaldo guardado');
}
function importPick(){$('#imp').click()}
function importFile(f){
  const fr=new FileReader();
  fr.onload=()=>{try{const d=JSON.parse(fr.result);if(d.app!=='armario'||!Array.isArray(d.items))throw 0;S._imp=d;
    openSheet(`<h2>Restaurar respaldo</h2><p style="color:var(--mute)">Esto reemplaza lo que tienes ahora (${S.items.length} prendas) por el respaldo (${d.items.length} prendas, ${(d.favs||[]).length} looks guardados).</p><button class="btn" onclick="doImport()">Restaurar</button><div style="height:10px"></div><button class="btn ghost" onclick="closeSheet()">Cancelar</button>`)}
    catch(e){toast('Ese archivo no es un respaldo de Armario')}};
  fr.readAsText(f);
}
function doImport(){
  const d=S._imp;
  S.items=d.items.map(i=>{const it=Object.assign({},i);if(it.backImg)putImg(it.id+'~b',it.backImg);delete it.backImg;if(it.img){IMG[it.id]=it.img;if(idbPut(it.id,it.img))it.img=''}return it});
  S.items.forEach(i=>{if(!i.sub||!SUBS[i.sub])i.sub=inferSub(i)});
  S.favs=d.favs||[];Object.assign(S.ctl,d.ctl||{});S.vibe=Object.assign({styles:[],tone:'',bold:1},d.vibe||{});S.neg=d.neg||{};S.hideGap=d.hideGap||[];S.plan=d.plan||{};S.pack=d.pack||null;S.refs=d.refs||S.refs;S.me=Object.assign(S.me,d.me||{});S.dna=d.dna||null;S.body=d.body||null;S.outfits=d.outfits||[];S.taste=d.taste||{};S.wish=d.wish||[];S.budget=d.budget||'';S.chal=d.chal||[];S.shopKey='';
  S.results=[];S.prof=null;save();closeSheet();render();toast('Respaldo restaurado');
}
let DEF=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEF=e;if(S.tab==='favs')render()});
window.addEventListener('appinstalled',()=>{DEF=null;render()});
const standalone=()=>(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
function installHtml(){
  if(standalone())return '';
  if(DEF)return `<button class="btn" style="margin-bottom:12px" onclick="doInstall()">Instalar Armario en tu celular</button>`;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="hint" style="margin:0 0 12px">${ios?'Para instalarla: toca Compartir y luego “Agregar a pantalla de inicio”.':'Para instalarla: abre el menú del navegador y elige “Instalar app” o “Agregar a pantalla de inicio”.'}</div>`;
}
async function doInstall(){if(!DEF)return;DEF.prompt();try{await DEF.userChoice}catch(e){}DEF=null;render()}

function cap(){const n=$('#nm');if(n)E.name=n.value.trim();const p=$('#pr');if(p)E.price=p.value}
function wearE(){cap();addWear(E);drawEdit()}

