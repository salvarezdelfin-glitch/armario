
/* ---------- diseño: clóset como portada, cuatro secciones ---------- */
var TITLES={closet:'Clóset',probar:'Probar',gen:'Looks',ideas:'Yo'};
var ico=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
var NAVI={closet:ico('<path d="M12 7a2 2 0 1 1 2-2c0 1.2-2 1.4-2 3v1L3 16.5c-.8.6-.4 1.9.6 1.9h16.8c1 0 1.4-1.3.6-1.9L12 9"/>'),probar:ico('<path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-.8 1.4-2.3 2-4 2s-3.2-.6-4-2z"/>'),gen:ico('<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>'),ideas:ico('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6"/>')};
const isWide=()=>window.matchMedia('(min-width:1100px)').matches;
const CATN=[['','Todo'],['playeras','Playeras'],['camisas','Camisas y polos'],['sudaderas','Sudaderas'],['sueteres','Suéteres'],['chamarras','Chamarras'],['abrigos','Abrigos'],['bottom','Pantalones'],['vestido','Vestidos'],['calzado','Calzado'],['accesorio','Accesorios']];
/* el clóset separa la ropa de arriba y las capas por tipo */
const GSUB={camisa:'camisas',polo:'camisas',hoodie:'sudaderas',sueter:'sueteres',cardigan:'sueteres',chaleco:'sueteres',abrigo:'abrigos',trench:'abrigos'};
const groupOf=(sub,cat)=>GSUB[sub]||(cat==='top'?'playeras':cat==='capa'?'chamarras':cat);
function closetHome(){
  if(!S.items.length)return closetView();
  const tabs=CATN.filter(([c])=>!c||S.items.some(i=>groupOf(i.sub,i.cat)===c));
  if(S.fcat&&!tabs.some(t=>t[0]===S.fcat))S.fcat='';
  const pend=pendOk().length;
  const main=`<div class="cx-tools"><input type="text" id="q" placeholder="Buscar" aria-label="Buscar en tu clóset" value="${esc(S.q||'')}" oninput="closetSearch(this.value)">
    <div class="cx-tabs" role="tablist">${tabs.map(([c,n])=>`<button role="tab" aria-selected="${(S.fcat||'')===c}" class="${(S.fcat||'')===c?'on':''}" onclick="S.fcat='${c}';render()">${n}</button>`).join('')}</div></div>
    ${pend?`<button class="cx-note" onclick="openReview()">Confirma ${pend} prenda${pend>1?'s':''} para afinar tus looks →</button>`:''}
    <div id="cbody">${closetBody()}</div>`;
  return isWide()?`<div class="cx-cols"><div>${main}</div><aside class="cx-side" aria-label="Probador">${probadorHtml()}</aside></div>`:main;
}
function probarPage(){
  if(!S.items.length)return '<div class="empty"><h2>Aún no hay ropa</h2>Agrega prendas en tu clóset y aquí las combinas.<button class="btn" onclick="go(\'closet\')">Ir al clóset</button></div>';
  return probadorHtml();
}
function openItem(id){
  const i=byId(id);if(!i)return;const k=SUBS[i.sub].cat,slot=slotOf(i)==='vest'?'top':slotOf(i);
  const info=[i.color,i.ok&&FAB[i.fab]?FAB[i.fab][0]:''].filter(Boolean);
  openSheet(`<h2>${esc(itemName(i))}</h2><div class="itimg">${garm(i)}</div>
    ${i.looks&&i.looks.length?`<div class="itlooks"><b>Sirve para</b><p>${i.looks.map(esc).join(" · ")}</p>${i.tip?`<b>Cómo usarla</b><p>${esc(i.tip)}</p>`:''}</div>`:''}
    <div class="chips itinfo">${info.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div>
    ${k==='accesorio'?'':`<button class="btn" onclick="armWith('${i.id}','${slot}')">Armar look</button>`}
    <div class="row2" style="margin-top:8px"><button class="btn ghost sm" onclick="openEdit('${i.id}')">Editar</button>${i.cut&&k!=='accesorio'?`<button class="btn ghost sm" onclick="openTry({${slotOf(i)}:{id:'${i.id}'}})">Probar en mi foto</button>`:''}${backOf(i)?`<button class="btn ghost sm" onclick="itemFlip('${i.id}',this)">Ver atrás</button>`:''}</div>
    ${i.cut?`<div class="itfix"><button class="mini" onclick="eraseMode('${i.id}')">Borrar un pedazo</button>${IMG['o_'+i.id]?`<button class="mini" onclick="eraseUndo('${i.id}')">Deshacer</button>`:''}</div>`:''}`);
}
function itemFlip(id,b){const el=$('#sheet .itimg img'),i=byId(id);if(!el||!i)return;const back=el.dataset.b!=='1';el.src=back?backOf(i):imgOf(i);el.dataset.b=back?'1':'';b.textContent=back?'Ver frente':'Ver atrás'}
function armWith(id,slot){PB.sel={[slot]:id};PB.lock={[slot]:true};PB.open='';S.prof=null;pbFill();closeSheet();if(isWide()&&S.tab==='closet')render();else go('probar')}
function looksPage(){
  const saved=S.lmode==='saved';
  return `<div class="seg pbseg"><button class="${saved?'':'on'}" onclick="S.lmode='';render()"><b>Hoy</b></button><button class="${saved?'on':''}" onclick="S.lmode='saved';render()"><b>Guardados</b></button></div>`+
    (saved?savedHtml()+outfitsHtml():hoyPage());
}
function yoPage(){
  return `<div class="sec"><button class="btn" onclick="openTry({})">${meGet()?'Mi maniquí':'Subir mi foto de maniquí'}</button></div>`+
    personaHtml()+knowHtml()+`<div class="sec"><button class="btn ghost" onclick="openLearn()">Subir outfits para que aprenda</button></div>`+chalHtml()+evoHtml()+inspoHtml()+ideasViewBase()+statsHtml()+
    `<div class="sec"><p class="lbl">Maleta de viaje</p><button class="btn ghost" onclick="openPack()">${S.pack?'Ver mi maleta':'Armar maleta'}</button></div>
    <div class="sec"><p class="lbl">Respaldo y app</p>${installHtml()}<div class="row2"><button class="btn ghost sm" onclick="exportData()">Guardar respaldo</button><button class="btn ghost sm" onclick="importPick()">Restaurar respaldo</button></div></div>`;
}
