/* ---------- compras: deseos, presupuesto, tiendas, ¿me lo compro? ---------- */
const shopUrl=n=>'https://www.google.com/search?tbm=shop&q='+encodeURIComponent(n+(GEN==='m'?' mujer':' hombre')+(S.me.brands&&S.me.brands[0]?' '+S.me.brands[0]:''));
function addWish(sub,color,name){
  S.wish=S.wish||[];if(S.wish.some(w=>w.sub===sub&&w.color===color))return false;
  S.wish.push({id:uid(),sub,color,name,price:'',got:false});save();return true;
}
function likeBuy(n){const c=shopLooks()[n];if(!c)return;let k=0;c.l.filter(p=>p.virtual).forEach(p=>{if(addWish(p.sub,p.color,p.name))k++});toast(k?'A tu lista de deseos (en Ideas)':'Ya estaba en tu lista')}
function nopeBuy(n){const c=shopLooks()[n];if(!c)return;const T=S.taste=S.taste||{};T.no=(T.no||[]).concat(keyOf(c.o)).slice(-60);S.shopKey='';save();render();toast('Va, te propongo otro')}
function wishHtml(){
  const L=S.wish||[];const tot=L.filter(w=>!w.got).reduce((a,w)=>a+(+w.price||0),0);const b=+S.budget||0;
  return `<div class="sec"><p class="lbl">Lista de deseos</p>${L.length?L.map(w=>`<div class="wrow"><div class="wt">${flat({cat:SUBS[w.sub].cat,color:w.color})}</div><div class="wb"><b>${esc(w.name)}</b><input type="text" inputmode="numeric" placeholder="Precio" value="${esc(w.price)}" onchange="wishPrice('${w.id}',this.value)" aria-label="Precio"><div><a class="mini" href="${shopUrl(w.name)}" target="_blank" rel="noopener">Buscar en tiendas</a> <button class="nope" onclick="wishGot('${w.id}')">Ya lo compré</button> <button class="nope" onclick="wishDel('${w.id}')">Quitar</button></div></div></div>`).join(''):'<p class="hint">Aquí caen las piezas que marques con “Me gusta”.</p>'}
  <label class="f">Presupuesto del mes</label><input type="text" inputmode="numeric" value="${esc(S.budget||'')}" placeholder="Ej. 2000" onchange="S.budget=this.value.replace(/[^0-9]/g,'');save();render()">
  ${tot?`<div class="hint">Tu lista suma ${money(tot)}${b?(tot<=b?`, te sobran ${money(b-tot)}.`:`, te pasas ${money(tot-b)}.`):'.'}</div>`:''}</div>`;
}
function wishPrice(id,v){const w=S.wish.find(x=>x.id===id);if(w){w.price=v.replace(/[^0-9]/g,'');save();render()}}
function wishDel(id){S.wish=S.wish.filter(x=>x.id!==id);save();render()}
function wishGot(id){const w=S.wish.find(x=>x.id===id);if(!w)return;S.wish=S.wish.filter(x=>x.id!==id);save();render();openEdit(null,w.sub,{color:w.color,name:w.name,price:w.price})}
let TRY=null;
function buyAskHtml(){return `<div class="sec"><p class="lbl">¿Me lo compro?</p><p class="hint" style="margin:0 0 12px">Toma foto de la prenda en la tienda y te digo con cuánto de tu ropa combina.</p><button class="btn" onclick="$('#tryf').click()">Foto de la prenda</button><input type="file" id="tryf" accept="image/*" hidden onchange="tryBuy(this.files[0]);this.value=''"></div>`}
async function tryBuy(f){
  if(!f)return;openSheet('<h2>¿Me lo compro?</h2><p class="hint">Analizando… la primera vez tarda un poco.</p>');
  try{
    const im=await loadImg(f);const src=scaled(im,560);let res=null;SHAPE=null;try{res=await smartCut(src,2)}catch(e){}
    let sub='playera',color='negro';if(res){sub=guessSub(SHAPE)||'playera';color=SHAPE.color||nearColor(SHAPE.rgb)}else{color=centerColor(src)}
    try{sub=(await clipClassify(res?await onWhite(res):encode(src,360)))[0][0]}catch(e){}
    TRY={sub,color,img:res||encode(src,360),cut:!!res};drawTry();
  }catch(e){openSheet('<h2>¿Me lo compro?</h2><p class="hint">No pude leer la foto. Intenta con otra.</p><button class="btn ghost" onclick="closeSheet()">Cerrar</button>')}
}
function tryLooks(t){
  const item={id:'try',name:'La nueva',sub:t.sub,cat:SUBS[t.sub].cat,color:t.color,warm:SUBS[t.sub].w,form:SUBS[t.sub].f,style:'',fit:1,img:t.img,cut:t.cut};
  if(item.cat==='accesorio')return {item,looks:[]};
  S.prof=profile();const pool=avail().concat(item),by=c=>pool.filter(i=>i.cat===c),out=new Map();
  const tops=by('top'),bots=by('bottom'),outs=[null].concat(by('capa')),shoes=by('calzado'),vs=by('vestido');
  const ctl=Object.assign({},S.ctl,{occ:'casual',weather:item.warm===3?'frio':S.ctl.weather,anchor:null});
  const bases=[];tops.forEach(t2=>bots.forEach(b=>bases.push({top:t2,bottom:b})));vs.forEach(v=>bases.push({vest:v}));
  bases.slice(0,400).forEach(base=>(shoes.length?shoes:[null]).forEach(sh=>(item.cat==='capa'?[item]:outs).forEach(ou=>{
    const o=Object.assign({},base);if(sh)o.shoe=sh;if(ou)o.outer=ou;const l=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);
    if(!l.some(x=>x.id==='try'))return;const cols=l.filter(x=>x.cat!=='calzado').map(x=>x.color);
    if(new Set(cols.filter(c=>COL[c][1]==='a')).size>1)return;const k=keyOf(o);if(!out.has(k))out.set(k,{o,s:score(o,ctl,0)})})));
  const all=[...out.values()].sort((a,b)=>b.s-a.s);const good=all.filter(x=>x.s>=all[0].s-6);
  return {item,looks:good};
}
function drawTry(){
  const t=TRY,{item,looks}=tryLooks(t);const same=S.items.filter(i=>i.sub===t.sub&&i.color===t.color);
  const se=SEASONS[seasonOf(S.body)];const n=looks.length;
  const verdict=same.length?'Piénsalo: ya tienes algo igual.':n>=5?'Sí conviene: te abre varios looks.':n>=2?'Puede ser: combina, pero poco.':'No te la recomiendo con lo que tienes hoy.';
  openSheet(`<h2>${verdict}</h2><img class="obig" src="${t.img}" alt="La prenda">
  <label class="f">Tipo</label><select onchange="TRY.sub=this.value;drawTry()">${Object.entries(SUBS).filter(([k,v])=>subOK(k,v)).map(([k,v])=>`<option value="${k}" ${k===t.sub?'selected':''}>${v.s}</option>`).join('')}</select>
  <label class="f">Color</label><div class="colors">${Object.keys(COL).map(c=>`<button class="dot ${t.color===c?'on':''}" aria-label="${c}" style="background:${COL[c][0]}" onclick="TRY.color='${c}';drawTry()"></button>`).join('')}</div>
  <p>${item.cat==='accesorio'?'Los accesorios combinan con casi todo.':`Combina en <b>${n}</b> look${n===1?'':'s'} con tu ropa.`}${se?(se.good.includes(t.color)?' El color te favorece.':se.bad.includes(t.color)?' El color no es de tus mejores.':''):''}</p>
  ${looks.slice(0,3).map(x=>piecesHtml(x.o)).join('')}
  <button class="btn" onclick="addWish(TRY.sub,TRY.color,SUBS[TRY.sub].s+' '+TRY.color);closeSheet();render();toast('En tu lista de deseos')">Agregar a deseos</button>
  <button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cerrar</button>`);
}
