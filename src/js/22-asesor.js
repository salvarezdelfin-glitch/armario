
/* ---------- Tu asesor: dices a dónde vas y de día o de noche, y te viste con lo tuyo ---------- */
var ASE={ev:'diario',night:false,n:0,key:'',list:[]};
/* [nombre, ocasión de día, ocasión de noche] */
const EVENTOS={
 'Día a día':{diario:['Diario','casual','casual'],trabajo:['Trabajo o clases','oficina','oficina'],viaje:['Viaje','viaje','viaje'],gym:['Gym','deportivo','deportivo']},
 'Eventos':{cita:['Cita','cita','cita'],comida:['Comida o brunch','casual','semi'],cena:['Cena','semi','cita'],cumple:['Cumpleaños','casual','noche'],antro:['Antro o bar','noche','noche'],familia:['Reunión familiar','semi','semi'],boda:['Boda','etiqueta','etiqueta'],grad:['Graduación','semi','etiqueta']}};
const evento=k=>EVENTOS['Día a día'][k]||EVENTOS.Eventos[k];
const OSCUROS=['negro','marino','vino','gris','café','oliva'],CLAROS=['blanco','beige','crema','camel','azul','denim','rosa','amarillo'];
const ajustada=p=>p.fit===0;
const estampada=p=>!!p.pat&&p.pat!=='liso';
function asesorLooks(){
  const e=evento(ASE.ev),occ=ASE.night?e[2]:e[1];
  const key=[ASE.ev,ASE.night,S.ctl.weather,S.ctl.rain,S.items.length,S.t].join('|');
  if(ASE.key===key)return ASE.list;
  const keep={occ:S.ctl.occ,a:S.ctl.anchor,res:S.results,seen:S.seen,msg:S.msg};S.ctl.occ=occ;S.ctl.anchor=null;S.seen=[];
  const ok=generate(false)==='ok';const found=ok?S.results.slice():[];
  Object.assign(S.ctl,{occ:keep.occ,anchor:keep.a});S.results=keep.res;S.seen=keep.seen;S.msg=keep.msg;S.prof=null;
  const puntos=r=>lookPieces(r.o).reduce((n,p)=>n+((ASE.night?OSCUROS:CLAROS).includes(p.color)?1:0)-(estampada(p)?.7:0),0);
  ASE.list=found.filter(r=>!lookPieces(r.o).some(ajustada)).map((r,i)=>({r,s:puntos(r)-i*.25})).sort((a,b)=>b.s-a.s).map(x=>x.r);
  ASE.key=key;ASE.n=0;return ASE.list;
}
function piezaClave(occ){
  const keep=S.ctl.occ;S.ctl.occ=occ;let b=null;/* solo básicos que combinan con todo: nada de colores chillones ni tirantes */
  const clave=x=>x.miss===1&&x.l.filter(p=>p.virtual).every(p=>['negro','blanco','gris','marino','beige','café','camel','crema'].includes(p.color)&&p.sub!=='tank'&&p.fit!=='skinny'&&p.fit!==0);
  try{b=shopLooks().find(clave)}catch(e){console.warn(e)}S.ctl.occ=keep;S.prof=null;
  const p=b&&b.l.find(x=>x.virtual);return p?p.name:'';
}
function asesorSet(k,v){ASE[k]=v;ASE.n=0;render()}
function asesorOn(){const r=ASE.list[ASE.n%ASE.list.length];openTry(Object.fromEntries(['top','bottom','shoe','outer','vest'].filter(k=>r.o[k]).map(k=>[k,{id:r.o[k].id}])))}
function asesorWear(){const r=ASE.list[ASE.n%ASE.list.length];wear(idsOfLook(r));toast('Anotado. Que te vaya muy bien')}
function asesorHtml(){
  if(!S.items.length)return '';
  const list=asesorLooks(),r=list.length?list[ASE.n%list.length]:null,e=evento(ASE.ev),occ=ASE.night?e[2]:e[1];
  const chips=g=>`<label class="f">${g}</label><div class="chips">${Object.entries(EVENTOS[g]).map(([k,v])=>`<button class="chip ${ASE.ev===k?'on':''}" onclick="asesorSet('ev','${k}')">${v[0]}</button>`).join('')}</div>`;
  let h=`<div class="sec"><p class="lbl">Tu asesor</p><p class="hint" style="margin:0">Dime a dónde vas.</p>${chips('Día a día')}${chips('Eventos')}
    <div class="seg pbseg" style="margin-top:12px"><button class="${ASE.night?'':'on'}" onclick="asesorSet('night',false)"><b>De día</b></button><button class="${ASE.night?'on':''}" onclick="asesorSet('night',true)"><b>De noche</b></button></div>
    <div class="chips">${Object.entries(WX).map(([k,v])=>`<button class="chip ${k===S.ctl.weather?'on':''}" onclick="setW('${k}')">${v.n}</button>`).join('')}</div>`;
  if(r){
    const why=[...cutTips().slice(0,2),...advice(r.o).slice(0,3)];
    h+=`<div class="lbig" style="margin-top:12px">${lookStack(r.o)}</div><p class="lnames">${lookPieces(r.o).map(p=>esc(itemName(p))).join(' · ')}</p>
      <div class="itlooks"><b>Por qué te funciona y cómo ponértelo</b><ul>${why.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <button class="btn" onclick="asesorWear()">Me lo puse</button>
      <div class="row2" style="margin-top:8px"><button class="btn ghost sm" onclick="asesorOn()">Verlo en mí</button>${list.length>1?`<button class="btn ghost sm" onclick="ASE.n++;render()">Otra opción</button>`:''}</div>`;
  }else h+=`<p class="hint">Con lo que tienes no armo un look para esto sin usar ropa muy ajustada o que no va con la ocasión.</p>`;
  const p=EVENTOS.Eventos[ASE.ev]||!r?piezaClave(occ):'';
  if(p)h+=`<p class="hint" style="margin-top:12px">Si vas a comprar solo una cosa para esto: <b>${esc(p)}</b>. <a href="${shopUrl(p)}" target="_blank" rel="noopener">Buscarla</a></p>`;
  return h+'</div>';
}
