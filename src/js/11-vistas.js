/* ---------- vistas ---------- */
function autoGen(){try{S.msg=generate(false);S.showN=6;if(S.msg==='ok'&&S.ctl.anchor)occAlts();else S.occAlt=[]}catch(e){console.warn(e);S.results=[];S.msg=''}}
function setCtl(k,v){S.ctl[k]=v;save();S.results=[];S.seen=[];S.msg='';if(S.tab==='gen')autoGen();render()}
function setW(k){setCtl('weather',k)}function setO(k){setCtl('occ',k)}
function piecesHtml(o){
  const list=[['top',o.top],['bottom',o.bottom],['vest',o.vest],['outer',o.outer],['shoe',o.shoe]].filter(x=>x[1]);
  return `<div class="strip" style="--n:${list.length}">${list.map(([r,p])=>`<div class="piece">${sw(p)}<div class="role">${ROLE[r]}</div><div class="nm">${esc(itemName(p))}</div></div>`).join('')}</div>`;
}
function dnaHtml(P){
  const v=S.vibe;const hasVibe=v.styles.length>0;
  const vline=[hasVibe?v.styles.map(y=>STY[y]).join(' + '):'',hasVibe&&v.tone?TONEN[v.tone]:'',hasVibe?BOLDN[v.bold]:'',S.refs.length?'Referente: '+S.refs.map(r=>r.n).join(', '):''].filter(Boolean).join(' · ');
  if(!(P.has&&P.styles.length))return `<div class="dna"><p class="lbl">Tu estilo</p><div style="max-width:42ch;margin-bottom:12px">Cuéntame cómo quieres verte y sube tus prendas. Así armo looks que se sientan tuyos y estén en tendencia.</div><div class="row2" style="margin-top:0"><button class="mini" onclick="openVibe()">Contar mi estilo</button><button class="mini" onclick="openLearn()">Aprender de mis fotos</button></div></div>`;
  const tot=P.pal.reduce((a,b)=>a+b[1],0)||1;
  const names=P.styles.slice(0,2).map(y=>STY[y]);
  return `<div class="dna"><div class="top"><p class="lbl" style="flex:1;margin:0">Tu estilo</p><button class="mini" onclick="openVibe()">${hasVibe?'Editar':'Contar mi estilo'}</button></div>
  <div class="big" style="margin-top:12px">${names.map((n,i)=>i?`<em> + </em>${n}`:n).join('')}</div>
  ${vline?`<div class="vibeline">${esc(vline)}</div>`:''}
  ${S.dna&&S.dna.n?`<div class="vibeline">Por tus ${S.dna.n} fotos: ${Object.entries(S.dna.styles).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,p])=>`${STY[k]||k} ${Math.round(p*100)}%`).join(' · ')}</div>`:''}
  <div class="pal">${P.pal.map(([c,w])=>`<span style="flex:${w/tot};background:${COL[c][0]}" title="${c}"></span>`).join('')}</div>
  <div class="nt">Sale de lo que me dijiste, ${S.items.length} prendas y ${S.favs.length} looks guardados. Cada corazón y cada “no va conmigo” me afinan.</div><div style="margin-top:12px"><button class="mini" style="margin-right:8px" onclick="openBody()">Mi cuerpo y colores</button><button class="mini" onclick="openLearn()">${S.dna&&S.dna.n?'Sumar más fotos mías':'Aprender de mis fotos'}</button></div></div>`;
}
function anchorHtml(A){
  return `<div class="sec"><p class="lbl">Prenda base (opcional)</p>
  <button class="anchor" onclick="openPicker()">${A?sw(A):`<div class="tile" style="background:var(--surface2);color:var(--mute)"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg></div>`}<span>${A?`<b>${esc(itemName(A))}</b><small>Armo todo alrededor de esta prenda</small>`:`<b>Elegir de mi clóset</b><small>Para que el look parta de lo que quieres usar</small>`}</span></button>
  ${A?`<div style="margin-top:10px"><button class="btn ghost sm" onclick="setCtl('anchor',null)">Quitar prenda</button></div>`:''}</div>
  ${S.ctl.sec==='buy'?'':`<div class="sec"><button class="btn" onclick="doGen(false)">${S.results.length?'Armar otra tanda':'Armar mi outfit'}</button></div>`}`;
}
function genView(){
  const c=S.ctl;const A=c.anchor?byId(c.anchor):null;
  if(c.anchor&&!A)c.anchor=null;
  if(!S.results.length)autoGen();
  const sec=c.sec==='buy'?'buy':'own';
  let h=heroHtml();
  if(!(S.body&&S.body.h))h+=`<div class="sec"><button class="btn ghost" onclick="openBody()">Dime cómo eres: cortes y colores que te favorecen</button></div>`;
  h+=`<div class="sec"><button class="btn ghost" onclick="openLearn()">Subir mi outfit y que aprendas de mí</button></div>`;
  h+=`<div class="sec"><p class="lbl">Clima</p><div class="seg">${Object.entries(WX).map(([k,v])=>`<button class="${k===c.weather?'on':''}" onclick="setW('${k}')"><b>${v.n}</b><small>${v.t}</small></button>`).join('')}</div>
  <button class="chip rain ${c.rain?'on':''}" onclick="setCtl('rain',!S.ctl.rain)">Está lloviendo</button> <button class="chip rain" onclick="useWeather()">Usar clima de mi ubicación</button>${wxLine()}</div>
  <div class="sec"><p class="lbl">Ocasión</p><div class="chips">${Object.entries(OCC).map(([k,v])=>`<button class="chip ${k===c.occ?'on':''}" onclick="setO('${k}')">${v.n}</button>`).join('')}</div></div>
  `;
  h+=classHtml();
  h+=`<div class="secs"><button class="${sec==='own'?'on':''}" onclick="setSec('own')">Con mi ropa</button><button class="${sec==='buy'?'on':''}" onclick="setSec('buy')">Con lo que puedo comprar</button></div>`;
  if(sec==='buy'){const L=shopLooks();h+=L.length?L.map(buyCard).join(''):'<div class="empty">No me quedan prendas que proponerte para esta ocasión.</div>';
    if(S.hideGap.length)h+=`<div class="sec"><button class="btn ghost sm" onclick="restoreBuy()">Regresar descartadas (${S.hideGap.length})</button></div>`;
    return h+anchorHtml(A)+dnaHtml(profile())+shopHtml()}
  h+=anchorHtml(A);
  if(S.msg==='nomain')h+=`<div class="empty"><h2>Faltan prendas</h2>Con tu ropa necesito una parte de arriba y una de abajo. Mientras, mira los looks en “Con lo que puedo comprar”.<button class="btn sm" onclick="setSec('buy')">Ver looks</button></div>`;
  const SN=S.showN||6;
  S.results.slice(0,SN).forEach((r,i)=>{
    if(!i)return;
    const fav=isFav(r);
    h+=`<article class="look"><div class="lh"><span class="num">${String(i+1).padStart(2,'0')}</span><div class="t"><div class="k">${r.title?esc(r.title):'Look'}</div><div class="m">${OCC[c.occ].n} · ${WX[c.weather].n}</div></div>
    <button class="heart ${fav?'on':''}" aria-label="${fav?'Quitar de guardados':'Guardar look'}" onclick="toggleFav(${i})">${heartSvg(fav)}</button></div>
    ${piecesHtml(r.o)}<div class="why">${esc(r.why)}</div>
    ${(r.tr||[]).length?`<div class="pills">${r.tr.map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div>`:''}${(r.acc||[]).length?`<div class="accl">Completa con</div><div class="pills" style="padding-top:6px">${r.acc.map(a=>`<span class="pill have">${esc(itemName(a))}</span>`).join('')}</div>`:''}
    ${(r.alt||[]).map(a=>`<div class="alt">Variante: cambia <b>${esc(itemName(a.from))}</b> por <b>${esc(itemName(a.to))}</b></div>`).join('')}<div class="acts"><button class="mini" onclick="wearLook('res',${i})">Me lo puse hoy</button><button class="mini" onclick="openPlan('res',${i})">Planear</button><button class="mini" onclick="openSwap(${i})">Cambiar pieza</button><button class="mini" onclick="openMan(${i})">Verlo puesto</button><button class="mini" onclick="shareLook(${i})">Compartir</button><button class="nope" onclick="openWhyNot(${i})">No va conmigo</button></div></article>`;
  });
  if(S.results.length>SN)h+=`<div class="sec"><button class="btn ghost" onclick="moreLooks()">Ver más looks (${S.results.length-SN} más)</button></div>`;
  if(S.occAlt&&S.occAlt.length&&A)h+=`<div class="sec"><p class="lbl">${esc(itemName(A))} en otras ocasiones</p>${S.occAlt.map(({occ,r})=>`<article class="look"><div class="lh"><div class="t"><div class="k">${esc(OCC[occ].n)}</div><div class="m">${r.title?esc(r.title):'Look'}</div></div></div>${piecesHtml(r.o)}<div class="why">${esc(r.why)}</div><div class="acts"><button class="mini" onclick="setO('${occ}');doGen(false)">Ver más de ${esc(OCC[occ].n)}</button></div></article>`).join('')}</div>`;
  if(S.results.length){
    const ac=[...(ACC_W[c.weather]||[]),...ACC_GEN[c.occ]].slice(0,5);
    h+=`<div class="sec notes"><p class="lbl">Accesorios que le van</p><div class="chips" style="margin-bottom:6px">${ac.map(a=>`<span class="pill have">${esc(a)}</span>`).join('')}</div></div>
    <div class="sec notes"><p class="lbl">Notas de estilo</p><ul>${[...TIPS_OCC[c.occ].slice(0,2),TIPS_W[c.weather][0],...(c.rain?['Con lluvia: calzado cerrado, tela que seque rápido y capa impermeable o paraguas.']:[])].map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`;
    if(!S.items.some(i=>i.cat==='calzado'))h+=`<div class="sec"><div class="empty" style="padding:0">Agrega calzado a tu clóset para que los looks salgan completos.</div></div>`;
  }
  h+=dnaHtml(profile());
  h+=formulasHtml();
  h+=shopHtml();
  return h;
}
function occAlts(){
  S.occAlt=[];const c=S.ctl;if(!c.anchor)return;
  const keep={res:S.results,seen:S.seen,occ:c.occ};
  const A=byId(c.anchor),sk=new Set();
  Object.keys(OCC).forEach(k=>{if(k===keep.occ||(OCC_BAD[k]&&A&&OCC_BAD[k].s.includes(A.sub)))return;c.occ=k;S.seen=[];if(generate(false)==='ok'&&S.results[0]&&!sk.has(S.results[0].key)){sk.add(S.results[0].key);S.occAlt.push({occ:k,r:S.results[0]})}});
  c.occ=keep.occ;S.results=keep.res;S.seen=keep.seen;
}
function moreLooks(){S.showN=(S.showN||6)+6;render()}
function doGen(re){S.msg=generate(re);if(!re)S.showN=6;if(S.msg==='ok'&&S.ctl.anchor&&!re)occAlts();else if(!S.ctl.anchor)S.occAlt=[];render();if(S.msg==='ok'){setTimeout(()=>{const e=document.querySelector('.look');e&&e.scrollIntoView({behavior:'smooth',block:'start'})},60)}}
function favKey(r){return [r.o.top,r.o.bottom,r.o.vest,r.o.outer,r.o.shoe].map(x=>x?x.id:'-').join('|')}
function isFav(r){return S.favs.some(f=>f.key===favKey(r))}
function toggleFav(i){const r=S.results[i];const k=favKey(r);const ix=S.favs.findIndex(f=>f.key===k);
  if(ix>=0){S.favs.splice(ix,1);toast('Quitado de guardados')}
  else{S.favs.unshift({key:k,ids:k.split('|').filter(x=>x!=='-').concat(r.acc.map(a=>a.id)),occ:S.ctl.occ,weather:S.ctl.weather});toast('Look guardado')}
  S.prof=null;save();render()}
function savedHtml(){
  let h=`<div class="sec"><p class="lbl">Looks guardados</p>`;
  if(!S.favs.length)return h+`<div style="color:var(--mute);max-width:46ch">Toca el corazón en cualquier look para guardarlo aquí. Los looks que guardas también enseñan a la app qué te gusta.</div></div>`;
  h+=S.favs.map((f,i)=>{
    const its=f.ids.map(byId).filter(Boolean);
    return `<article class="look"><div class="lh"><span class="num">${String(i+1).padStart(2,'0')}</span><div class="t"><div class="k">Guardado</div><div class="m">${esc(OCC[f.occ]?OCC[f.occ].n:'')} · ${esc(WX[f.weather]?WX[f.weather].n:'')}</div></div>
    <button class="heart on" aria-label="Quitar de guardados" onclick="delFav(${i})">${heartSvg(true)}</button></div>
    <div class="strip">${its.map(p=>`<div class="piece">${sw(p)}<div class="nm" style="margin-top:7px">${esc(itemName(p))}</div></div>`).join('')}</div>
    ${its.length<f.ids.length?'<div class="why">Algunas prendas ya no están en tu clóset.</div>':''}
    <div class="acts"><button class="mini" onclick="wearLook('fav',${i})">Me lo puse hoy</button><button class="mini" onclick="openPlan('fav',${i})">Planear</button></div></article>`}).join('');
  return h+'</div>';
}
function outfitNotes(r){
  const t=[],se=SEASONS[seasonOf(S.body)],c=r.cu;
  if(se&&c)t.push(se.good.includes(c)?`El ${c} arriba te favorece.`:se.bad.includes(c)?`El ${c} junto a la cara no es de tus mejores colores; prueba ${se.good.slice(0,3).join(', ')}.`:`El ${c} arriba te funciona como neutro.`);
  if(shortB()&&r.cu&&r.cl)t.push(r.cu===r.cl?'Mismo tono arriba y abajo: te alarga.':'Para verte más alto, prueba arriba y abajo en tonos parecidos.');
  if(!S.body)t.push('Llena “Mi cuerpo y colores” y te digo qué te favorece de cada outfit.');
  return t;
}
function openOutfit(id){
  const r=S.outfits.find(x=>x.id===id);if(!r)return;const nm=x=>x&&x[1]>.3&&SUBS[x[0]]?SUBS[x[0]].s:'no lo distingo';
  openSheet(`<h2>${STY[r.st[0][0]]}</h2><p class="hint">${r.d}</p><img class="obig" src="${r.thumb}" alt="Mi outfit">
  <div class="bars">${bars(Object.fromEntries(r.st),3)}</div>
  <label class="f">Lo que veo (estimación)</label><p>Arriba: ${nm(r.up)}${r.cu?' · '+r.cu:''}<br>Abajo: ${nm(r.low)}${r.cl?' · '+r.cl:''}<br>Calzado: ${nm(r.feet)}</p>
  <ul class="tips">${outfitNotes(r).map(t=>`<li>${t}</li>`).join('')}</ul>${fixHtml(r)}
  <div style="height:14px"></div><button class="btn ghost" style="margin-bottom:8px" onclick="favOutfit('${r.id}');openOutfit('${r.id}')">${r.fav?'♥ En favoritos':'♡ Marcar favorito'}</button><button class="btn danger sm" onclick="delOutfit('${r.id}')">Borrar este outfit</button><button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cerrar</button>`);
}
function delOutfit(id){S.outfits=S.outfits.filter(x=>x.id!==id);S.dna=S.outfits.length?learnAggregate(S.outfits):null;S.prof=null;S.results=[];S.shopKey='';save();closeSheet();render();toast('Outfit borrado')}
function favOutfit(id){const r=S.outfits.find(x=>x.id===id);if(!r)return;r.fav=r.fav?0:1;save();render();toast(r.fav?'En tus favoritos':'Fuera de favoritos')}
function outfitCard(r){return `<div class="ocard"><button onclick="openOutfit('${r.id}')"><img src="${r.thumb}" alt="Outfit ${r.d}"><small>${STY[r.st[0][0]]}</small></button><button class="oheart${r.fav?' on':''}" aria-label="${r.fav?'Quitar de favoritos':'Marcar como favorito'}" aria-pressed="${!!r.fav}" onclick="favOutfit('${r.id}')">${r.fav?'♥':'♡'}</button></div>`}
function outfitsHtml(){
  const L=S.outfits,favs=L.filter(r=>r.fav),list=S.allOut?L:favs;
  return `<div class="sec"><p class="lbl">Mis outfits favoritos</p><p style="margin:0 0 12px;color:var(--mute);max-width:50ch">${L.length?`Aprendí tu estilo de ${L.length} foto${L.length>1?'s':''}. Aquí solo salen las que marques con corazón.`:'Sube fotos de lo que te pones, de cuerpo completo. Las uso para aprender tu estilo; aquí solo salen las que marques con corazón.'}</p>
  <button class="btn" onclick="openLearn()">Subir outfits para que aprenda</button>
  ${list.length?`<div class="ogrid">${list.map(outfitCard).join('')}</div>`:''}
  ${L.length?`<button class="mini" style="margin-top:12px" onclick="S.allOut=!S.allOut;render()">${S.allOut?'Ver solo favoritos':favs.length?'Ver las demás fotos':'Elegir favoritos'}</button>`:''}</div>`;
}
function favsView(){
  return outfitsHtml()+chalHtml()+inspoHtml()+agendaHtml()+savedHtml()+evoHtml()+`<div class="sec"><p class="lbl">Maleta de viaje</p><p style="margin:0 0 12px;color:var(--mute);max-width:50ch">Dime cuántos días y a qué clima vas, y armo la lista con tu ropa.</p><button class="btn ghost" onclick="openPack()">${S.pack?'Ver mi maleta':'Armar maleta'}</button></div>
  <div class="sec"><p class="lbl">Respaldo y app</p>${installHtml()}<div class="row2"><button class="btn ghost sm" onclick="exportData()">Guardar respaldo</button><button class="btn ghost sm" onclick="importPick()">Restaurar respaldo</button></div><div class="hint">Tu clóset se sincroniza con tu cuenta. El respaldo es una copia extra, por si acaso.</div></div>`;
}
function delFav(i){S.favs.splice(i,1);S.prof=null;save();render()}
function jump(id){const e=document.getElementById(id);e&&e.scrollIntoView({behavior:'smooth',block:'start'})}
const NAVL={closet:'Clóset',probar:'Probar',gen:'Looks',ideas:'Yo'};
function render(){
  if(S.tab==='favs'){S.tab='gen';S.lmode='saved'}
  document.querySelectorAll('nav button').forEach(b=>{const t=b.dataset.tab;b.classList.toggle('on',t===S.tab);b.innerHTML=NAVI[t]+NAVL[t]});
  $('#title').textContent=TITLES[S.tab];document.body.dataset.tab=S.tab;
  $('#date').textContent=new Date().toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
  $('#cnt').textContent=`${S.items.length} prendas`;
  try{$('#main').innerHTML=S.tab==='closet'?closetHome():S.tab==='probar'?probarPage():S.tab==='gen'?looksPage():yoPage()}
  catch(e){console.error(e);$('#main').innerHTML='<div class="empty"><h2>Algo salió mal</h2>No te preocupes: tu ropa está a salvo. Recarga la página para continuar.<button class="btn" onclick="location.reload()">Recargar</button></div>'}
}
function go(t){S.tab=t;render();window.scrollTo(0,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.tab));

/* ---------- hojas ---------- */
function openSheet(h){$('#sheet').innerHTML='<div class="shx"><button type="button" aria-label="Cerrar" onclick="closeSheet()">✕</button></div>'+h;$('#ov').classList.add('open');document.body.classList.add('sheet-open')}
function closeSheet(){$('#ov').classList.remove('open');document.body.classList.remove('sheet-open');if(window.__upd&&window.armUpd)setTimeout(()=>{if(!$('#ov').classList.contains('open'))armUpd(window.__upd)},350)}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#ov').classList.contains('open'))closeSheet()});
/* deslizar hacia abajo desde la parte de arriba de la ficha la cierra */
let SWY=null;
$('#sheet').addEventListener('touchstart',e=>{const y=e.touches[0].clientY;SWY=y-$('#sheet').getBoundingClientRect().top<80?y:null},{passive:true});
$('#sheet').addEventListener('touchend',e=>{if(SWY!==null&&e.changedTouches[0].clientY-SWY>70)closeSheet();SWY=null},{passive:true});
function openPicker(){
  if(!S.items.length){openSheet(`<h2>Clóset vacío</h2><p style="color:var(--mute)">Agrega prendas para elegir una base.</p><button class="btn" onclick="closeSheet();go('closet')">Ir al clóset</button>`);return}
  openSheet(`<h2>Elige tu prenda base</h2>${GROUPS.map(g=>{const l=S.items.filter(i=>i.cat===g.cat);return l.length?`<label class="f">${g.n}</label><div class="rowgrid">${l.map(i=>`<button class="cl ${g.cat==='calzado'||g.cat==='accesorio'?'shelf':'rail'}" onclick="setCtl('anchor','${i.id}');closeSheet()">${g.cat==='calzado'||g.cat==='accesorio'?'':HANGER}<div class="garm">${garm(i)}</div>${g.cat==='calzado'||g.cat==='accesorio'?'<div class="board"></div>':''}<div class="nm">${esc(itemName(i))}</div></button>`).join('')}</div>`:''}).join('')}
  <div style="height:18px"></div><button class="btn ghost" onclick="closeSheet()">Cancelar</button>`);
}
/* tu estilo */
let V=null;
function openVibe(){V={styles:[...S.vibe.styles],tone:S.vibe.tone,bold:S.vibe.bold,refs:JSON.parse(JSON.stringify(S.refs)),me:JSON.parse(JSON.stringify(S.me))};drawVibe()}
const BRANDS=['Zara','Bershka','Pull&Bear','H&M','Uniqlo','Mango','Massimo Dutti','Abercrombie','Hollister','American Eagle','Levi\'s','Nike','Adidas'];
function mTog(a,k){const i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k);drawVibe()}
function mBrand(k){mTog(V.me.brands,k)}
function mLike(k){mTog(V.me.likes,k)}
function mBody(k){V.me.body=k;drawVibe()}
function mLeg(k){V.me.leg=k;drawVibe()}
function mAddBrand(){const n=($('#bn').value||'').trim();if(n&&!V.me.brands.includes(n))V.me.brands.push(n);drawVibe()}
function vToggle(k){const i=V.styles.indexOf(k);if(i>=0)V.styles.splice(i,1);else{if(V.styles.length>=2)V.styles.shift();V.styles.push(k)}drawVibe()}
function vTone(k){V.tone=V.tone===k?'':k;drawVibe()}
function vBold(n){V.bold=n;drawVibe()}
function rTrait(ri,t){const r=V.refs[ri];const k=r.traits.indexOf(t);if(k>=0)r.traits.splice(k,1);else r.traits.push(t);drawVibe()}
function rDel(ri){V.refs.splice(ri,1);drawVibe()}
function rAdd(){const n=($('#rn').value||'').trim();if(!n)return;V.refs.push({id:uid(),n,traits:[]});drawVibe()}
function drawVibe(){
  openSheet(`<h2>Tu estilo</h2><p style="color:var(--mute);margin:6px 0 0">Con esto armo looks que se sientan tuyos. Lo puedes cambiar cuando quieras.</p>
  <label class="f">¿Cómo quieres verte? (hasta 2)</label>
  <div class="chips">${Object.entries(STY).map(([k,l])=>`<button class="chip ${V.styles.includes(k)?'on':''}" onclick="vToggle('${k}')">${l}</button>`).join('')}</div>
  <div class="vd">${V.styles.map(k=>`<b>${STY[k]}:</b> ${STYD[k]}`).join('<br>')}</div>
  <label class="f">Tu paleta</label>
  <div class="chips">${Object.entries(TONEN).map(([k,l])=>`<button class="chip ${V.tone===k?'on':''}" onclick="vTone('${k}')">${l}</button>`).join('')}</div>
  <label class="f">Qué tan llamativo</label>
  <div class="seg">${BOLDN.map((l,n)=>`<button class="${V.bold===n?'on':''}" onclick="vBold(${n})"><b>${l}</b></button>`).join('')}</div>
  <label class="f">Tu cuerpo y cómo te gusta el corte</label>
  <div class="chips">${(GEN==='m'?[['atletico','Atlética'],['delgado','Delgada'],['curvy','Curvy'],['pequena','Pequeña']]:[['atletico','Atlético'],['delgado','Delgado'],['robusto','Robusto']]).map(([k,l])=>`<button class="chip ${V.me.body===k?'on':''}" onclick="mBody('${k}')">${l}</button>`).join('')}</div>
  <div class="hint" style="margin:10px 0 6px">Pantalón</div>
  <div class="chips">${[['ancho','Ancho'],['recto','Recto'],['ajustado','Ajustado']].map(([k,l])=>`<button class="chip ${V.me.leg===k?'on':''}" onclick="mLeg('${k}')">${l}</button>`).join('')}</div>
  <div class="hint" style="margin:10px 0 6px">Lo que más te late</div>
  <div class="chips">${[['basicos','Básicos'],['zapatos',GEN==='m'?'Tacones y botas':'Zapatos y botas'],['chamarras','Chamarras cool'],...(GEN==='m'?[['vestidos','Vestidos y faldas']]:[])].map(([k,l])=>`<button class="chip ${V.me.likes.includes(k)?'on':''}" onclick="mLike('${k}')">${l}</button>`).join('')}</div>
  <label class="f">Tus tiendas</label>
  <div class="chips">${[...new Set([...BRANDS,...V.me.brands])].map(b=>`<button class="chip ${V.me.brands.includes(b)?'on':''}" onclick="mBrand(this.dataset.b)" data-b="${esc(b)}">${esc(b)}</button>`).join('')}</div>
  <div class="row2" style="margin-top:10px"><input type="text" id="bn" placeholder="Agregar otra tienda"><button class="btn ghost sm" style="flex:0 0 auto" onclick="mAddBrand()">Agregar</button></div>
  <label class="f">Referentes de estilo</label>
  <div class="hint" style="margin:0 0 10px">Creadores cuyo estilo te gusta. Elige qué rasgos tomo de cada uno para armar tus looks.</div>
  ${V.refs.map((r,ri)=>`<div class="refc"><div class="rh"><b>${esc(r.n)}</b><button class="mini" onclick="rDel(${ri})">Quitar</button></div>
    <div class="hint">${r.id==='emiliano'?REF_NOTE:'Marca los rasgos que te gustan de su estilo.'}</div>
    <div class="chips" style="margin-top:8px">${Object.entries(TRAITS).map(([k,t])=>`<button class="chip ${r.traits.includes(k)?'on':''}" onclick="rTrait(${ri},'${k}')">${t.n}</button>`).join('')}</div>
    <div class="vd">${r.traits.map(k=>`<b>${TRAITS[k].n}:</b> ${TRAITS[k].d}`).join('<br>')}</div></div>`).join('')}
  <div class="row2" style="margin-top:10px"><input type="text" id="rn" placeholder="Agregar otro creador"><button class="btn ghost sm" style="flex:0 0 auto" onclick="rAdd()">Agregar</button></div>
  <div style="height:22px"></div><button class="btn" onclick="saveVibe()">Guardar mi estilo</button>
  <div style="height:10px"></div><button class="btn ghost" onclick="closeSheet()">Cancelar</button>`);
}
function saveVibe(){S.vibe={styles:V.styles,tone:V.tone,bold:V.bold};S.refs=V.refs;S.me=V.me;save();S.prof=null;S.results=[];S.seen=[];closeSheet();render();toast('Estilo guardado')}

