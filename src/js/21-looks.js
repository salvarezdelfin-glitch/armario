
/* ---------- Looks: tres opciones para hoy, consejo de asesor y la semana ---------- */
var LPAGE=0;
const usedLately=i=>(i.wears||[]).some(d=>String(d)>=addDays(today(),-1));
const lookPieces=o=>[o.outer,o.vest||o.top,o.vest?null:o.bottom,o.shoe].filter(Boolean);
/* agrupa los resultados de tres en tres, procurando que no repitan arriba ni abajo */
function lookTrios(){
  const rest=S.results.map((r,i)=>({r,i,w:lookPieces(r.o).some(usedLately)?1:0})).sort((a,b)=>a.w-b.w||a.i-b.i),out=[];
  const key=(x,k)=>x.r.o[k]?x.r.o[k].id:'';
  while(rest.length){const trio=[rest.shift()];
    for(let k=0;k<rest.length&&trio.length<3;){const c=rest[k];if(trio.every(t=>['top','bottom','outer'].every(s=>!key(c,s)||key(c,s)!==key(t,s))))trio.push(...rest.splice(k,1));else k++}
    while(trio.length<3&&rest.length)trio.push(rest.shift());
    out.push(trio.map(x=>x.i))}
  return out;
}
/* consejos de cómo ponérselo, según las prendas del look */
function advice(o){
  const t=[],all=lookPieces(o),top=o.vest||o.top,bot=o.bottom,out=o.outer;
  const calidos=all.filter(p=>['vino','café','camel','beige','crema','marino','oliva'].includes(p.color));
  if(calidos.length)t.push(`El ${calidos[0].color} es de los tonos que más te favorecen.`);
  if(out&&['chamarra','bomber','overshirt'].includes(out.sub))t.push('Déjala abierta: una capa corta marca hombros y alarga la pierna.');
  if(top&&['polo','camisa'].includes(top.sub)&&bot&&bot.sub!=='jogger')t.push('Faja la parte de arriba y ponte cinturón.');
  if(bot&&['jeans','pantalon','cargo'].includes(bot.sub))t.push('Que el pantalón no se amontone en el tobillo; si pasa, súbele el dobladillo.');
  if(top&&top.pat)t.push('Que el estampado sea lo único llamativo.');
  if(all.length>2&&all.every(p=>['negro','gris','blanco','denim'].includes(p.color)))t.push('Va en neutros: súmale reloj o una pieza de color.');
  all.forEach(p=>{if(p.tip&&t.length<4)t.push(itemName(p)+': '+p.tip.charAt(0).toLowerCase()+p.tip.slice(1))});
  return t.slice(0,4);
}
const lookStack=o=>`<span class="lstack">${lookPieces(o).map(p=>`<span class="ls ${p.cat}">${garm(p)}</span>`).join('')}</span>`;
var LVIEW='me';
function lookOnMe(i){const r=S.results[i];openTry(Object.fromEntries(['top','bottom','shoe','outer','vest'].filter(k=>r.o[k]).map(k=>[k,{id:r.o[k].id}])))}
function openLook(i){
  const r=S.results[i];if(!r)return;const fav=isFav(r),me=!!meGet(),sin=lookPieces(r.o).filter(p=>!(p.cut&&imgOf(p)));
  openSheet(`<h2>${esc(r.title||'Tu look')}</h2>${me?`<div class="seg pbseg"><button class="${LVIEW==='me'?'on':''}" onclick="LVIEW='me';openLook(${i})"><b>En mí</b></button><button class="${LVIEW!=='me'?'on':''}" onclick="LVIEW='';openLook(${i})"><b>Prendas</b></button></div>`:''}
    ${me&&LVIEW==='me'?`${avatarHtml(r.o)}${sin.length?`<p class="hint">No salen en tu foto (les falta recorte): ${sin.map(p=>esc(itemName(p))).join(', ')}.</p>`:''}`:`<div class="lbig">${lookStack(r.o)}</div>`}
    <button class="btn ghost" style="margin-top:10px" onclick="lookOnMe(${i})">${me?'Ajustar cómo me queda':'Verlo puesto en mí'}</button>
    <p class="lnames">${lookPieces(r.o).map(p=>esc(itemName(p))).join(' · ')}</p>
    <div class="itlooks"><b>Cómo ponértelo</b><ul>${advice(r.o).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <button class="btn" onclick="wearLook('res',${i});closeSheet();render()">Me lo puse hoy</button>
    <div class="row2" style="margin-top:8px"><button class="btn ghost sm" onclick="toggleFav(${i});openLook(${i})">${fav?'♥ Guardado':'♡ Guardar'}</button><button class="btn ghost sm" onclick="openSwap(${i})">Cambiar pieza</button></div>
    <div class="row2" style="margin-top:8px"><button class="btn ghost sm" onclick="closeSheet();shareLook(${i})">Compartir</button><button class="btn ghost sm" onclick="openWhyNot(${i})">No va conmigo</button></div>`);
}
function weekStrip(){
  const t=today();let h='';
  for(let n=0;n<7;n++){const d=addDays(t,n),p=S.plan[d],its=p?p.ids.map(byId).filter(x=>x&&x.cat!=='accesorio'):[];
    h+=`<button class="wd${p&&p.done?' done':''}" onclick="${p?`openDay('${d}')`:'openWeek()'}"><b>${esc(dayLabel(d))}</b><span>${its.length?its.slice(0,3).map(x=>`<i>${garm(x)}</i>`).join(''):'+'}</span></button>`}
  return `<div class="sec"><p class="lbl">Tu semana</p><div class="week">${h}</div><div class="row2" style="margin-top:12px"><button class="btn ghost sm" onclick="openWeek()">Armar mi semana</button><button class="btn ghost sm" onclick="exportCal()">Recordatorio</button></div></div>`;
}
function openDay(d){
  const p=S.plan[d];if(!p)return;const its=p.ids.map(byId).filter(Boolean);
  openSheet(`<h2>${esc(dayLabel(d))}</h2><div class="lbig"><span class="lstack">${its.filter(x=>x.cat!=='accesorio').map(x=>`<span class="ls ${x.cat}">${garm(x)}</span>`).join('')}</span></div><p class="lnames">${its.map(x=>esc(itemName(x))).join(' · ')}</p>
    ${p.done?'<p class="hint">Ya lo usaste.</p>':`<button class="btn" onclick="planWear('${d}');closeSheet();render()">Me lo puse</button>`}<button class="btn ghost" style="margin-top:8px" onclick="delete S.plan['${d}'];save();closeSheet();render()">Quitar del día</button>`);
}
function hoyPage(){
  const c=S.ctl;if(c.sec==='buy')return `<button class="mini" onclick="setSec('own')">← Con mi ropa</button>`+genView();
  const A=c.anchor?byId(c.anchor):null;if(c.anchor&&!A)c.anchor=null;
  if(!S.results.length)autoGen();
  let h=`<div class="lctx"><div class="chips scroll">${Object.entries(OCC).map(([k,v])=>`<button class="chip ${k===c.occ?'on':''}" onclick="LPAGE=0;setO('${k}')">${v.n}</button>`).join('')}</div>
    <div class="chips scroll">${Object.entries(WX).map(([k,v])=>`<button class="chip ${k===c.weather?'on':''}" onclick="LPAGE=0;setW('${k}')">${v.n}</button>`).join('')}<button class="chip ${c.rain?'on':''}" onclick="setCtl('rain',!S.ctl.rain)">Lluvia</button><button class="chip" onclick="useWeather()">Mi ubicación</button></div></div>`;
  if(A)h+=`<p class="hint">Armando con: <b>${esc(itemName(A))}</b> <button class="mini" onclick="setCtl('anchor',null)">Quitar</button></p>`;
  const trios=lookTrios();
  if(!trios.length)h+='<div class="empty"><h2>Faltan prendas</h2>Necesito una parte de arriba y una de abajo para esta ocasión.</div>';
  else{const trio=trios[LPAGE%trios.length];
    h+=`<p class="lbl">Tu look de hoy</p><div class="trio">${trio.map((i,n)=>`<button class="lcard" onclick="openLook(${i})" aria-label="Opción ${n+1}">${lookStack(S.results[i].o)}<small>${esc(S.results[i].title||'Opción '+(n+1))}</small></button>`).join('')}</div>
      ${trios.length>1?`<button class="btn ghost" onclick="LPAGE++;render()">Ver otras tres</button>`:''}`}
  h+=weekStrip();
  h+=`<div class="sec"><button class="btn ghost sm" onclick="setSec('buy')">Ideas con cosas que puedo comprar</button></div>`;
  return h;
}
