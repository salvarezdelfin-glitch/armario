
/* ---------- probador: el look armado, dejas lo que te gusta y cambias lo demás ---------- */
var PB={sel:{},lock:{},open:''};
const PBS=[['outer','Capa'],['top','Arriba'],['bottom','Abajo'],['shoe','Calzado'],['acc','Accesorio']];
function pbPool(k){
  const c=S.items.filter(i=>!i.away);
  if(k==='outer')return c.filter(i=>i.cat==='capa');
  if(k==='top')return c.filter(i=>i.cat==='top'||i.cat==='vestido');
  if(k==='bottom')return c.filter(i=>i.cat==='bottom');
  if(k==='shoe')return c.filter(i=>i.cat==='calzado');
  return c.filter(i=>i.cat==='accesorio');
}
function pbOutfit(){const o={};for(const [k] of PBS){const p=byId(PB.sel[k]);if(!p||p.away)continue;if(k==='top'&&p.cat==='vestido')o.vest=p;else o[k]=p}if(o.vest)delete o.bottom;return o}
/* opciones de una pieza, de la que mejor combina con lo demás a la que menos */
function pbRank(k){
  if(!S.prof)S.prof=profile();
  const base=pbOutfit(),ctl=Object.assign({},S.ctl,{anchor:null});
  return pbPool(k).map(p=>{const o=Object.assign({},base);if(k==='acc')return {p,s:-Math.abs(p.form-OCC[ctl.occ].ideal)};
    if(k==='top'){delete o.top;delete o.vest;if(p.cat==='vestido'){o.vest=p;delete o.bottom}else o.top=p}else o[k]=p;delete o.acc;return {p,s:score(o,ctl,0)}}).sort((a,b)=>b.s-a.s).map(x=>x.p);
}
function pbFill(){
  for(const k of ['top','bottom','shoe','outer']){
    if(PB.lock[k]&&byId(PB.sel[k]))continue;
    delete PB.sel[k];
    if(k==='bottom'&&pbOutfit().vest)continue;
    if(k==='outer'&&S.ctl.weather==='calor')continue;
    const l=pbRank(k);if(l.length)PB.sel[k]=l[Math.floor(Math.random()*Math.min(3,l.length))].id;
  }
}
const pbKeep=()=>{const y=window.scrollY,x={};document.querySelectorAll('.pbstrip').forEach(e=>x[e.dataset.k]=e.scrollLeft);render();window.scrollTo(0,y);document.querySelectorAll('.pbstrip').forEach(e=>e.scrollLeft=x[e.dataset.k]||0)};
function pbStep(k,d){const l=pbRank(k);if(!l.length)return;const i=l.findIndex(p=>p.id===PB.sel[k]);PB.sel[k]=l[(i<0?0:(i+d+l.length)%l.length)].id;pbKeep()}
function pbPick(k,id){PB.sel[k]=id;pbKeep()}
function pbLock(k){PB.lock[k]=!PB.lock[k];pbKeep()}
function pbOff(k){delete PB.sel[k];delete PB.lock[k];pbKeep()}
function pbOpen(k){PB.open=PB.open===k?'':k;pbKeep()}
function pbShuffle(){PB.open='';S.prof=null;pbFill();pbKeep()}
function pbSave(){
  const ids=PBS.map(([k])=>PB.sel[k]).filter(id=>byId(id));if(ids.length<2){toast('Elige al menos dos prendas');return}
  const key='pb:'+ids.join('|');if(S.favs.some(f=>f.key===key)){toast('Ese look ya está guardado');return}
  S.favs.unshift({key,ids,occ:S.ctl.occ,weather:S.ctl.weather});S.prof=null;save();toast('Look guardado en Mis looks');pbKeep();
}
function pbSlot(k,name){
  const pool=pbPool(k);if(!pool.length)return '';
  const p=byId(PB.sel[k]),open=PB.open===k;
  if(k==='bottom'&&pbOutfit().vest)return '';
  const img=p?(p.cut&&imgOf(p)?`<img src="${imgOf(p)}" alt="${esc(itemName(p))}">`:garm(p)):`<span class="pbnone">+ ${name}</span>`;
  return `<div class="pbslot s-${k}${p?'':' vacio'}">
    <div class="pbrow"><button class="pbarr" aria-label="Anterior: ${name}" onclick="pbStep('${k}',-1)">‹</button>
    <button class="pbpiece" onclick="pbOpen('${k}')" aria-expanded="${open}" aria-label="Ver opciones de ${name}">${img}</button>
    <button class="pbarr" aria-label="Siguiente: ${name}" onclick="pbStep('${k}',1)">›</button></div>
    <div class="pbbar"><span>${name}</span>
    ${p?`<button class="${PB.lock[k]?'on':''}" aria-pressed="${!!PB.lock[k]}" onclick="pbLock('${k}')">${PB.lock[k]?'♥ Se queda':'♡ Me gusta'}</button><button onclick="pbOff('${k}')" aria-label="Quitar ${name}">Quitar</button>`:''}
    ${p?`<button onclick="openEdit('${p.id}')">Editar</button>`:''}
    <button onclick="pbOpen('${k}')">${open?'Cerrar':'Ver '+pool.length}</button></div>
    ${open?`<div class="strip pbstrip" data-k="${k}">${pbRank(k).map((x,n)=>`<button class="${x.id===PB.sel[k]?'on':''}" onclick="pbPick('${k}','${x.id}')" aria-label="${esc(itemName(x))}">${x.cut&&imgOf(x)?`<img src="${imgOf(x)}" alt="">`:garm(x)}${n<3&&k!=='acc'?'<em>Va bien</em>':''}</button>`).join('')}</div>`:''}
  </div>`;
}
function probadorHtml(){
  if(!Object.keys(PB.sel).some(k=>byId(PB.sel[k])))pbFill();
  return `<div class="pb">${PBS.map(([k,n])=>pbSlot(k,n)).join('')}
    <div class="row2" style="margin-top:12px"><button class="btn" onclick="pbShuffle()">Combina lo demás</button><button class="btn ghost" onclick="pbSave()">Guardar look</button></div>
    ${meGet()?'<button class="btn ghost" style="margin-top:8px" onclick="openTry(pbOutfit())">Ponérmelo yo</button>':''}
    <div class="hint">Marca ♡ en lo que te gusta y toca “Combina lo demás”.</div></div>`;
}
function closetMode(m){S.cmode=m;render()}
function closetPage(){
  if(!S.items.length)return closetView();
  const m=S.cmode||'probar';
  return `<div class="seg pbseg"><button class="${m==='probar'?'on':''}" onclick="closetMode('probar')"><b>Probador</b></button><button class="${m==='ropa'?'on':''}" onclick="closetMode('ropa')"><b>Mi ropa</b></button></div>${m==='probar'?probadorHtml():closetView()}`;
}
