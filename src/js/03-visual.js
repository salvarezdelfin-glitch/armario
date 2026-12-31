/* fotos en IndexedDB (cae a localStorage si el navegador no lo permite) */
const IMG={};let DB=null;
const imgOf=i=>i.img||IMG[i.id]||'';
function idbOpen(){return new Promise(r=>{try{const q=indexedDB.open('armario_img',1);q.onupgradeneeded=()=>q.result.createObjectStore('i');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);q.onblocked=()=>r(null)}catch(e){r(null)}})}
function idbAll(){return new Promise(r=>{if(!DB)return r();try{const q=DB.transaction('i').objectStore('i').openCursor();q.onsuccess=()=>{const c=q.result;if(c){IMG[c.key]=c.value;c.continue()}else r()};q.onerror=()=>r()}catch(e){r()}})}
function idbPut(k,v){if(!DB)return false;try{DB.transaction('i','readwrite').objectStore('i').put(v,k);return true}catch(e){return false}}
function idbDel(k){try{DB&&DB.transaction('i','readwrite').objectStore('i').delete(k)}catch(e){}}

/* ---------- visuales ---------- */
function lum(h){const n=parseInt(h.slice(1),16);return (.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255}
function flat(i,cls){const bg=COL[i.color][0];return `<svg class="flat ${cls||''}" viewBox="0 0 24 24" fill="${bg}" stroke="${lum(bg)<.3?'rgba(255,255,255,.5)':'rgba(0,0,0,.5)'}" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round">${ICON[i.cat]}</svg>`}
function sw(i){
  const im=imgOf(i);
  if(im&&i.cut)return `<div class="tile studio"><img src="${im}" alt=""></div>`;
  if(im)return `<div class="tile" style="background-image:url(${im})"></div>`;
  return `<div class="tile studio">${flat(i)}</div>`;
}
function garm(i){
  const im=imgOf(i);
  if(im&&i.cut)return `<img class="cutimg" src="${im}" alt="">`;
  if(im)return `<div class="phcard" style="background-image:url(${im})"></div>`;
  return flat(i);
}
function cell(i,preview){
  const shelf=i.cat==='calzado'||i.cat==='accesorio';
  const tag=preview?'div':'button';
  const u=(i.wears&&i.wears.length)?` · ${i.wears.length} uso${i.wears.length>1?'s':''}`:'';
  return `<${tag} class="cl ${shelf?'shelf':'rail'}${i.away?' away':''}" ${preview?'':`onclick="openEdit('${i.id}')" aria-label="Editar ${esc(itemName(i))}"`}>${shelf?'':HANGER}<div class="garm">${garm(i)}</div>${shelf?'<div class="board"></div>':''}<div class="nm">${esc(itemName(i))}${i.qty>1?' ×'+i.qty:''}</div><div class="meta">${FORM[i.form]} · ${(i.cat==='accesorio'?WARM_ACC:WARM)[i.warm]}${u}${i.away?' · En lavandería':''}</div></${tag}>`;
}
/* ---------- referentes de estilo ---------- */
const TRAITS={
 totalook:{n:'Total look de una paleta',d:'Looks completos en un mismo tono o familia de color.'},
 denim:{n:'Mezclilla total',d:'Jeans y chamarra de mezclilla juntos, en tonos distintos.'},
 basico:{n:'Básico con carácter',d:'Jeans, playera o tirantes, chamarra de pana y tenis blancos.'},
 mocasin:{n:'Mocasín de color',d:'Mocasines en rojo u otro color como pieza statement.'},
 plomo:{n:'Pantalón gris plomo',d:'Gris plomo como neutro fresco para clima cambiante.'},
 sastre:{n:'Sastrería y trajes',d:'Gusto por vestir formal: saco, pantalón de sastre, traje.'},
 statement:{n:'Una pieza que se nota',d:'Base limpia con una sola pieza o accesorio protagonista.'}};
const TRAITSTYLE={totalook:'minimal',denim:'street',basico:'street',mocasin:'clasico',plomo:'minimal',sastre:'elegante',statement:'street'};
const REFTAGS=['Total denim','Total look','Básico con carácter','Mocasín statement','Pantalón plomo','Sastrería','Una pieza que se nota'];
const EMI_TRAITS=['totalook','denim','basico','mocasin','plomo','sastre','statement'];
const REF_NOTE='Armado con entrevistas y contenido público. Es una interpretación de su estilo, no su guardarropa.';
const activeTraits=()=>[...new Set((S.refs||[]).flatMap(r=>r.traits||[]))];

