/* ---------- mi cuerpo y mis colores ---------- */
const BODYQ=[['build','Tu complexión (elige varias)',['Atlético','Delgado','Robusto','Hombros anchos','Piernas anchas','Brazos grandes','Abdomen'],1],
 ['skin','Tu piel',['Clara','Media','Morena','Oscura']],['veins','Las venas de tu muñeca, con luz de día',['Verdes','Azules','No sé / ambas']],
 ['sun','Con el sol',['Me bronceo','Me quemo','Las dos']],['metal','Qué te ilumina más la cara',['Dorado','Plata','Igual']],
 ['hair','Tu cabello natural',['Negro','Castaño oscuro','Castaño claro','Rubio','Rojizo']],['eyes','Tus ojos',['Café oscuro','Café claro','Verdes o azules']]];
const SEASONS={
 primavera:{n:'Primavera (cálido y claro)',good:['crema','camel','beige','azul','verde','denim','naranja'],bad:['negro','gris','morado']},
 verano:{n:'Verano (frío y suave)',good:['gris','marino','denim','azul','rosa','taupe','blanco'],bad:['naranja','camel','amarillo']},
 otono:{n:'Otoño (cálido y profundo)',good:['café','camel','oliva','crema','vino','verde','taupe','beige'],bad:['rosa','morado','gris']},
 invierno:{n:'Invierno (frío y profundo)',good:['negro','blanco','marino','vino','azul','verde','gris'],bad:['camel','beige','naranja']},
 neutroP:{n:'Neutro profundo',good:['marino','vino','oliva','café','negro','crema','verde'],bad:['amarillo','naranja']},
 neutroC:{n:'Neutro claro',good:['marino','denim','taupe','crema','azul','gris','verde'],bad:['amarillo','negro']}};
function seasonOf(b){
  if(!b||!b.veins&&!b.metal&&!b.sun)return null;
  let w=0;if(b.veins==='Verdes')w+=1;if(b.veins==='Azules')w-=1;if(b.metal==='Dorado')w+=1;if(b.metal==='Plata')w-=1;if(b.sun==='Me bronceo')w+=.5;if(b.sun==='Me quemo')w-=.5;
  const deep=((b.hair==='Negro'||b.hair==='Castaño oscuro')?1:0)+(b.eyes==='Café oscuro'?1:0)+((b.skin==='Morena'||b.skin==='Oscura')?1:0)>=2;
  if(w>=1)return deep?'otono':'primavera';if(w<=-1)return deep?'invierno':'verano';return deep?'neutroP':'neutroC';
}
const hasB=(k)=>!!(S.body&&S.body.build&&S.body.build.includes(k));
const shortB=()=>!!(S.body&&+S.body.h&&+S.body.h<=172);
function cutTips(){
  const t=[];
  if(S.body&&SHAPES[S.body.shape])t.push(SHAPES[S.body.shape][1][0]);
  if(hasB('Piernas anchas'))t.push('Pantalón recto o relajado con caída; las pinzas dan espacio en el muslo. Evita el skinny.');
  if(hasB('Hombros anchos'))t.push('Que el hombro de camisas y chamarras caiga justo en tu hombro; no subas de talla solo para ganar espacio. Cuello en V o camisa abierta alargan.');
  if(hasB('Atlético')||hasB('Brazos grandes'))t.push('Playera de corte regular que siga el cuerpo sin apretar, con la manga a medio bíceps.');
  if(hasB('Abdomen'))t.push('Capas abiertas y telas con cuerpo, en tono oscuro, por encima de una base lisa.');
  if(shortB())t.push('Arriba y abajo en tonos parecidos te alargan; chamarra que termine en la cadera y pantalón sin amontonarse en el tobillo.');
  return t;
}
function bodyBonus(o){
  const b=S.body;if(!b)return 0;let s=0;
  const se=SEASONS[seasonOf(b)];if(se)[o.top,o.outer,o.vest].filter(Boolean).forEach(p=>{if(se.good.includes(p.color))s+=1.1;else if(se.bad.includes(p.color))s-=.9});
  if(hasB('Piernas anchas')&&o.bottom)s+=o.bottom.fit===0?-2.2:o.bottom.fit===2?1:.5;
  if(shortB()){if(o.top&&o.bottom&&o.top.color===o.bottom.color&&o.top.color!=='denim')s+=.8;if(o.outer&&['abrigo','trench'].includes(o.outer.sub))s-=.6}
  return s;
}
function chipsQ(k,opts,multi){
  return `<div class="chips">${opts.map(v=>{const on=multi?(BD[k]||[]).includes(v):BD[k]===v;return `<button class="chip ${on?'on':''}" onclick="bodySet('${k}','${v}',${multi?1:0})">${v}</button>`}).join('')}</div>`;
}
let BD=null;
function openBody(){SCAN=null;BD=JSON.parse(JSON.stringify(S.body||{h:'',w:'',build:[]}));drawBody()}
function bodyCap(){const h=$('#bh'),w=$('#bw');if(h)BD.h=h.value.replace(/[^0-9]/g,'');if(w)BD.w=w.value.replace(/[^0-9\-.]/g,'')}
function bodySet(k,v,m){bodyCap();if(m){const a=BD[k]||[];BD[k]=a.includes(v)?a.filter(x=>x!==v):a.concat(v)}else BD[k]=v;const sc=$('#sheet').scrollTop;drawBody();$('#sheet').scrollTop=sc}
function bodyResult(){
  const se=SEASONS[seasonOf(BD)];const keep=S.body;S.body=BD;const tips=cutTips();S.body=keep;
  return `${se?`<label class="f">Tu colorimetría estimada: ${se.n}</label><div class="hint" style="margin:0 0 8px">Cerca de la cara te favorecen:</div><div class="colors">${se.good.map(c=>`<span class="dot" title="${c}" style="background:${COL[c][0]}"></span>`).join('')}</div><div class="hint">Úsalos menos junto a la cara: ${se.bad.join(', ')}. Es una estimación por tus respuestas; compruébala frente al espejo con luz natural.</div>`:'<div class="hint">Contesta lo de piel, venas y sol para ver tus colores.</div>'}
  ${tips.length?`<label class="f">Cortes que te benefician</label><ul class="tips">${tips.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}`;
}
function drawBody(){
  openSheet(`<h2>Mi cuerpo y colores</h2><p class="hint">Con esto ordeno los looks a tu favor. Se guarda solo en tu cuenta.</p>
  ${scanHtml()}
  <div class="row2"><div style="flex:1"><label class="f">Estatura (cm)</label><input type="text" inputmode="numeric" id="bh" value="${esc(BD.h||'')}" placeholder="Ej. 175"></div><div style="flex:1"><label class="f">Peso (kg)</label><input type="text" inputmode="decimal" id="bw" value="${esc(BD.w||'')}" placeholder="Ej. 75"></div></div>
  ${BODYQ.map(([k,l,o,m])=>`<label class="f">${l}</label>${chipsQ(k,o,m)}`).join('')}
  ${bodyResult()}
  <div style="height:16px"></div><button class="btn" onclick="saveBody()">Guardar mi perfil</button><button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cerrar</button>`);
}
function saveBody(){bodyCap();S.body=BD;S.results=[];S.seen=[];S.shopKey='';save();closeSheet();render();toast('Listo, ya armo pensando en ti')}

/* ---------- looks completos con lo que te falta ---------- */
function buyPool(){
  return GAPS.filter(g=>(!g.g||g.g===GEN)&&SUBS[g.sub].cat!=='accesorio'&&!S.hideGap.includes(gk(g))&&!S.items.some(i=>i.sub===g.sub&&i.color===g.color))
    .map(g=>({id:'buy:'+gk(g),gk:gk(g),name:g.name,sub:g.sub,cat:SUBS[g.sub].cat,color:g.color,warm:SUBS[g.sub].w,form:SUBS[g.sub].f,style:g.style,fit:g.fit,virtual:1}));
}
function shopLooks(){
  const key=JSON.stringify([S.taste,S.ctl.klass,S.ctl.weather,S.ctl.occ,S.ctl.rain,S.hideGap,S.body,S.items.map(i=>i.id+i.color+i.sub+(i.away?1:0))]);
  if(S.shopKey===key&&S.shop)return S.shop;
  S.prof=profile();const ctl=Object.assign({},S.ctl,{anchor:null});
  const own=avail().filter(i=>i.cat!=='accesorio'),all=own.concat(buyPool());
  const gym=ctl.occ==='deportivo';const by=c=>all.filter(i=>i.cat===c&&(!gym||(!['jeans','pantalon','botas','mocasin','zapato','sandalia','cargo','bomber','camisa','blazer','chamarra','overshirt','sueter','cardigan'].includes(i.sub))));
  const tops=by('top'),bots=by('bottom'),vs=by('vestido'),shoes=by('calzado'),outs=by('capa').concat(by('top').filter(t=>LAYERS.includes(t.sub)));
  const ownCore=own.some(i=>i.cat==='top')&&own.some(i=>i.cat==='bottom');const maxMiss=ownCore?2:3;
  const mine=l=>Math.random()<.6&&l.some(x=>!x.virtual)?pick(l.filter(x=>!x.virtual)):pick(l);
  const map=new Map();
  for(let n=0;n<5000;n++){
    const o={};
    if(vs.length&&(!tops.length||Math.random()<.25))o.vest=mine(vs);else if(tops.length&&bots.length){o.top=mine(tops);o.bottom=mine(bots)}else break;
    if(outs.length&&Math.random()<(ctl.weather==='frio'?.85:ctl.weather==='templado'?.5:.05)){const u=mine(outs);if(okOuter(o,u))o.outer=u}
    if(shoes.length)o.shoe=mine(shoes);
    const l=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean),miss=l.filter(x=>x.virtual).length;
    if(!miss||miss>maxMiss||(own.length&&miss===l.length))continue;
    const k=keyOf(o);if((S.taste.no||[]).includes(k))continue;if(!map.has(k))map.set(k,{o,l,miss,s:score(o,ctl,.8)-miss*2.2});
  }
  const cand=[...map.values()].sort((a,b)=>b.s-a.s).slice(0,500),out=[],used={};
  while(out.length<8&&cand.length){
    let bi=-1,bv=-1e9;
    cand.forEach((c,i)=>{let p=0;c.l.forEach(x=>{p+=(used[x.id]||0)*(x.virtual?3:1)});if(c.s-p>bv){bv=c.s-p;bi=i}});
    const c=cand.splice(bi,1)[0];c.l.forEach(x=>{used[x.id]=(used[x.id]||0)+1});
    c.ar=archetype(c.o,ctl);const f=formulaOf(c.o,ctl);c.why=why(c.o,ctl,f,c.ar);c.title=f?f.n:(c.ar?c.ar[0]:'Look');out.push(c);
  }
  S.shopKey=key;S.shop=out;return out;
}
function noBuy(k){if(!S.hideGap.includes(k))S.hideGap.push(k);S.shopKey='';save();render();toast('Va, esa ya no te la propongo')}
function restoreBuy(){S.hideGap=[];S.shopKey='';save();render();toast('Regresé las prendas descartadas')}
function buyPieces(o){
  const list=[['top',o.top],['bottom',o.bottom],['vest',o.vest],['outer',o.outer],['shoe',o.shoe]].filter(x=>x[1]);
  return `<div class="strip" style="--n:${list.length}">${list.map(([r,p])=>`<div class="piece ${p.virtual?'buy':''}">${sw(p)}<div class="role">${ROLE[r]}</div><div class="nm">${esc(itemName(p))}</div><span class="tag">${p.virtual?'Te falta':'En tu clóset'}</span>${p.virtual?`<button class="nobuy" onclick="noBuy('${p.gk}')">No la compraría</button>`:''}</div>`).join('')}</div>`;
}
function buyCard(c,i){
  return `<article class="look"><div class="lh"><span class="num">${String(i+1).padStart(2,'0')}</span><div class="t"><div class="k">${esc(c.title)}</div><div class="m">Te falta${c.miss>1?'n '+c.miss+' piezas':' 1 pieza'} · ${OCC[S.ctl.occ].n}</div></div></div>${buyPieces(c.o)}<div class="why">${esc(c.why)}</div><div class="links">${c.l.filter(p=>p.virtual).map(p=>`<a href="${shopUrl(p.name)}" target="_blank" rel="noopener">Buscar ${esc(p.name)}</a>`).join('')}</div><div class="acts"><button class="mini" onclick="likeBuy(${i})">♡ Me gusta</button><button class="nope" onclick="nopeBuy(${i})">No me gusta</button></div></article>`;
}
function setSec(k){S.ctl.sec=k;save();render()}
function heroHtml(){
  const r=S.results[0],c=S.ctl;
  const head=(t,m,heart)=>`<div class="lh"><div class="t"><div class="k"><span class="best">Look de hoy</span>${esc(t)}</div><div class="m">${m}</div></div>${heart}</div>`;
  const meta=`${OCC[c.occ].n} · ${WX[c.weather].n}`;
  if(r){const fav=isFav(r);return `<article class="look hero">${head(r.title||'Con tu ropa',meta,`<button class="heart ${fav?'on':''}" aria-label="Guardar look" onclick="toggleFav(0)">${heartSvg(fav)}</button>`)}${manHtml(r.o)}<div class="why">${esc(r.why)}</div><div class="acts"><button class="mini" onclick="wearLook('res',0)">Me lo puse hoy</button><button class="mini" onclick="openSwap(0)">Cambiar pieza</button><button class="mini" onclick="shareLook(0)">Compartir</button><button class="nope" onclick="openWhyNot(0)">No va conmigo</button></div></article>`}
  const b=shopLooks()[0];
  return b?`<article class="look hero">${head(b.title,meta+' · con piezas por comprar','')}${buyPieces(b.o)}<div class="why">${esc(b.why)}</div></article>`:'';
}
/* ---------- gustos: por qué no, cambiar pieza ---------- */
function tuneBonus(o,ctl){
  const T=S.taste||{};let s=0;const l=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);
  l.forEach(p=>{if(T.col&&T.col[p.color]&&p.cat!=='calzado')s-=Math.min(3,T.col[p.color])*.5;if(T.fit&&p.cat!=='calzado')s-=Math.min(3,T.fit[p.sub+'|'+p.fit]||0)*.8;if(T.occ)s-=Math.min(3,T.occ[ctl.occ+'|'+p.id]||0)*1.5});
  if(ctl.occ==='deportivo'&&ctl.klass&&o.shoe){const k=ctl.klass;if(k==='Cardio'&&o.shoe.sub==='running')s+=2;if(k==='Fuerza'&&o.shoe.sub==='tenis')s+=1;if((k==='Sculpt'||k==='Fuerza')&&o.top&&['topdep','tank'].includes(o.top.sub))s+=1.2;if(k==='Movilidad'&&o.bottom&&['jogger','short','leggings'].includes(o.bottom.sub))s+=1}
  return s;
}
const CLASSTIP={Sculpt:'Sculpt: prendas que sigan el cuerpo para que se vea tu técnica; tirantes o dry fit y jogger o short.',Fuerza:'Fuerza: tenis de suela plana y estable, short o jogger con espacio en el muslo.',Cardio:'Cardio: tenis con amortiguación y telas que sequen rápido.',Movilidad:'Movilidad: prendas elásticas y sin costuras que estorben.'};
function classHtml(){
  if(S.ctl.occ!=='deportivo')return '';const k=S.ctl.klass;
  return `<div class="sec"><p class="lbl">¿Qué clase toca?</p><div class="chips">${Object.keys(CLASSTIP).map(x=>`<button class="chip ${k===x?'on':''}" onclick="setCtl('klass',S.ctl.klass==='${x}'?'':'${x}')">${x}</button>`).join('')}</div>${k?`<div class="hint" style="margin-top:8px">${CLASSTIP[k]}</div>`:''}</div>`;
}
function openWhyNot(i){
  openSheet(`<h2>¿Qué no te gustó?</h2><p class="hint">Así dejo de proponerte eso.</p>${[['color','Los colores'],['fit','El corte'],['occ','No es para esta ocasión'],['all','El look en general']].map(([k,l])=>`<button class="btn ghost" style="margin-top:8px" onclick="whyNot(${i},'${k}')">${l}</button>`).join('')}<button class="btn ghost" style="margin-top:18px" onclick="closeSheet()">Cancelar</button>`);
}
function whyNot(i,k){
  const r=S.results[i];if(!r)return closeSheet();const l=[r.o.top,r.o.bottom,r.o.vest,r.o.outer].filter(Boolean);const T=S.taste=S.taste||{};
  l.forEach(p=>{if(k==='color'&&COL[p.color][1]==='a'){T.col=T.col||{};T.col[p.color]=(T.col[p.color]||0)+1}
    if(k==='fit'){T.fit=T.fit||{};const x=p.sub+'|'+p.fit;T.fit[x]=(T.fit[x]||0)+1}
    if(k==='occ'){T.occ=T.occ||{};const x=S.ctl.occ+'|'+p.id;T.occ[x]=(T.occ[x]||0)+1}
    if(k==='all'||(k==='color'&&!l.some(q=>COL[q.color][1]==='a')))S.neg[p.id]=(S.neg[p.id]||0)+1});
  S.shopKey='';save();closeSheet();toast('Anotado');doGen(true);
}
function openSwap(i,slot){
  const r=S.results[i];if(!r)return;const names={top:'Arriba',bottom:'Abajo',vest:'Vestido',outer:'Capa',shoe:'Calzado'};
  if(!slot){openSheet(`<h2>Cambiar una pieza</h2>${Object.keys(names).filter(k=>r.o[k]).map(k=>`<button class="btn ghost" style="margin-top:8px" onclick="openSwap(${i},'${k}')">${names[k]}: ${esc(itemName(r.o[k]))}</button>`).join('')}<button class="btn ghost" style="margin-top:18px" onclick="closeSheet()">Cancelar</button>`);return}
  const cur=r.o[slot];const l=avail().filter(x=>x.id!==cur.id&&x.cat===(slot==='outer'?'capa':cur.cat)).map(x=>({x,s:score(Object.assign({},r.o,{[slot]:x}),S.ctl,0)})).sort((a,b)=>b.s-a.s);
  openSheet(`<h2>Cambiar ${names[slot].toLowerCase()}</h2>${l.length?`<div class="ogrid">${l.map(({x})=>`<button onclick="doSwap(${i},'${slot}','${x.id}')">${sw(x)}<small>${esc(itemName(x))}</small></button>`).join('')}</div>`:'<p class="hint">No tienes otra pieza de ese tipo. Mira “Con lo que puedo comprar”.</p>'}${slot==='outer'?`<button class="btn ghost" style="margin-top:10px" onclick="doSwap(${i},'outer','')">Sin capa</button>`:''}<button class="btn ghost" style="margin-top:10px" onclick="closeSheet()">Cancelar</button>`);
}
function doSwap(i,slot,id){
  const r=S.results[i];if(id)r.o[slot]=byId(id);else delete r.o[slot];
  r.why=why(r.o,S.ctl,formulaOf(r.o,S.ctl),archetype(r.o,S.ctl));r.tr=trends(r.o,S.ctl);r.alt=[];closeSheet();render();toast('Pieza cambiada');
}
