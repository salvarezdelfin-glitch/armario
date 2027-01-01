/* ---------- estampados ---------- */
const PATN={rayas:'Rayas',cuadros:'Cuadros',estampado:'Estampado'};
function patternOf(a,fg,w,x0,y0,x1,y1){
  const st=Math.max(2,Math.round((x1-x0)/110));const lab=i=>rgb2lab(a[i*4],a[i*4+1],a[i*4+2]);
  const diff=(p,q)=>Math.hypot((p[0]-q[0])*.8,p[1]-q[1],p[2]-q[2]);
  let nh=0,eh=0,nv=0,ev=0;
  for(let y=y0+st;y<y1-st*2;y+=st)for(let x=x0+st;x<x1-st*2;x+=st){
    const i=y*w+x;if(!fg[i])continue;const p=lab(i),r=i+st,d=i+st*w;
    if(fg[r]&&fg[r+st]){nh++;if(diff(p,lab(r))>17)eh++}
    if(fg[d]&&fg[d+st*w]){nv++;if(diff(p,lab(d))>17)ev++}
  }
  if(nh<60||nv<60)return '';const h=eh/nh,v=ev/nv,hi=Math.max(h,v),lo=Math.min(h,v);
  if(hi<.1)return '';
  if(hi>lo*2.4)return 'rayas';
  return lo>.11?'cuadros':'estampado';
}
const canPat=sub=>SUBS[sub]&&['top','bottom','capa','vestido'].includes(SUBS[sub].cat);
function patBonus(o){
  const l=[o.top,o.bottom,o.vest,o.outer].filter(Boolean),p=l.filter(x=>x.pat);
  if(p.length>1)return -3*(p.length-1);
  if(p.length===1&&l.some(x=>x!==p[0]&&COL[x.color][1]==='a'&&x.color!==p[0].color))return -1;
  return p.length?.6:0;
}
/* ---------- recorte: fondo con varios tonos y borde suave ---------- */
function bgCenters(bs,med){
  let cs=[med,bs[0]||med,bs[bs.length-1]||med].map(c=>c.slice());const d=(p,c)=>(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2;let cnt=[0,0,0];
  for(let it=0;it<6;it++){const s=cs.map(()=>[0,0,0,0]);bs.forEach(p=>{let b=0;for(let k=1;k<3;k++)if(d(p,cs[k])<d(p,cs[b]))b=k;s[b][0]+=p[0];s[b][1]+=p[1];s[b][2]+=p[2];s[b][3]++});
    cnt=s.map(x=>x[3]);cs=s.map((x,k)=>x[3]?[x[0]/x[3],x[1]/x[3],x[2]/x[3]]:cs[k])}
  return [med].concat(cs.filter((c,k)=>cnt[k]>=bs.length*.18&&d(c,med)<95*95));
}
/* cierra huecos angostos: rayas claras sobre fondo claro que el relleno se comió */
function closeBg(isBg,w,h){
  const r=Math.max(3,Math.round(Math.max(w,h)/75)),N=w*h;
  const pass=(src,val)=>{const t=new Uint8Array(N),o=new Uint8Array(N);
    for(let y=0;y<h;y++){let last=-1e9;for(let x=0;x<w;x++){if(src[y*w+x]===val)last=x;if(x-last<=r)t[y*w+x]=1}last=1e9;for(let x=w-1;x>=0;x--){if(src[y*w+x]===val)last=x;if(last-x<=r)t[y*w+x]=1}}
    for(let x=0;x<w;x++){let last=-1e9;for(let y=0;y<h;y++){if(t[y*w+x])last=y;if(y-last<=r)o[y*w+x]=1}last=1e9;for(let y=h-1;y>=0;y--){if(t[y*w+x])last=y;if(last-y<=r)o[y*w+x]=1}}
    return o};
  const fg=new Uint8Array(N);for(let i=0;i<N;i++)fg[i]=isBg[i]?0:1;
  const grown=pass(fg,1),inv=new Uint8Array(N);for(let i=0;i<N;i++)inv[i]=grown[i]?0:1;
  const eaten=pass(inv,1);for(let i=0;i<N;i++)if(isBg[i]&&!eaten[i])isBg[i]=0;
}
function openMask(fg,w,h){
  const er=new Uint8Array(w*h),out=new Uint8Array(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;er[i]=fg[i]&&fg[i-1]&&fg[i+1]&&fg[i-w]&&fg[i+w]?1:0}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;out[i]=fg[i]&&(er[i]||er[i-1]||er[i+1]||er[i-w]||er[i+w]||er[i-w-1]||er[i-w+1]||er[i+w-1]||er[i+w+1])?1:0}
  return out;
}
/* ---------- maniquí ---------- */
function manHtml(o){
  if(meGet())return avatarHtml(o)+`<button class="mini" style="margin:8px auto;display:block" onclick="event.stopPropagation();closeSheet();openTry(${esc(JSON.stringify(Object.fromEntries(['top','bottom','shoe','outer','vest'].filter(k=>o[k]&&!o[k].virtual).map(k=>[k,{id:o[k].id}]))))})">Cambiar prendas</button>`;
  const hex=p=>COL[p.color][0],wide=hasB('Hombros anchos')?8:0,leg=hasB('Piernas anchas')?4:0;
  const defs=[];const fill=p=>{if(!p.pat)return hex(p);const id='p'+p.id.replace(/\W/g,'')+defs.length,c=lum(hex(p))>.55?'rgba(0,0,0,.32)':'rgba(255,255,255,.34)';
    defs.push(`<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${hex(p)}"/>${p.pat==='estampado'?`<circle cx="3" cy="3" r="2" fill="${c}"/><circle cx="8" cy="8" r="1.4" fill="${c}"/>`:`<rect width="3" height="10" fill="${c}"/>${p.pat==='cuadros'?`<rect width="10" height="3" fill="${c}"/>`:''}`}</pattern>`);return `url(#${id})`};
  const photo=p=>p&&p.cut&&imgOf(p);const imgs=[];const put=(p,x,y,W,H,z)=>imgs.push(`<img src="${imgOf(p)}" alt="${esc(itemName(p))}" style="left:${x/2}%;top:${y/4.4}%;width:${W/2}%;height:${H/4.4}%;z-index:${z}">`);
  const top=o.top||null,bot=o.bottom||null,v=o.vest||null,out=o.outer||null,sh=o.shoe||null;
  const L=60-wide,R=140+wide;let s=`<g class="body"><ellipse cx="100" cy="38" rx="22" ry="27"/><rect x="91" y="60" width="18" height="18"/><path d="M${L} 92Q100 70 ${R} 92L${R+16} 206L${R+4} 209L${R-12} 122L126 190L130 216H70L74 190L${L+12} 122L${L-4} 209L${L-16} 206Z"/><path d="M${70-leg} 214H${130+leg}L${122+leg} 392H108L100 254L92 392H${78-leg}Z"/><path d="M${78-leg} 390h16v22h-24zM${106} 390h16l${8+leg} 22h-24z"/></g>`;
  if(bot){if(photo(bot))put(bot,52-leg,196,96+leg*2,bot.sub==='short'?100:204,1);
    else{const short=['short','falda'].includes(bot.sub),w=bot.fit===2?8:bot.fit===0?-3:2,y=short?290:392;
      s+=bot.sub==='falda'?`<path fill="${fill(bot)}" d="M72 196H128L146 300H54Z"/>`:`<path fill="${fill(bot)}" d="M${70-leg} 196H${130+leg}L${122+leg+w} ${y}H${104}L100 250L96 ${y}H${78-leg-w}Z"/>`}}
  if(v){if(photo(v))put(v,46,82,108,240,2);else s+=`<path fill="${fill(v)}" d="M${L+10} 84Q100 96 ${R-10} 84L126 180L150 330H50L74 180Z"/>`}
  if(top&&!v){const short=['playera','polo','tank','topdep','crop'].includes(top.sub);
    if(photo(top))put(top,36-wide,70,128+wide*2,146,3);
    else{const sl=top.sub==='tank'||top.sub==='topdep'?'':short?`L${R+9} 146L${R-6} 150`:`L${R+16} 204L${R+3} 207L${R-10} 130`,sr=top.sub==='tank'||top.sub==='topdep'?'':short?`L${L+6} 150L${L-9} 146`:`L${L+10} 130L${L-3} 207L${L-16} 204`;
      s+=`<path fill="${fill(top)}" d="M${L} 90Q80 80 89 78Q100 92 111 78Q120 80 ${R} 90${sl}L127 ${top.sub==='crop'?170:214}H73${sr}Z"/>`}}
  let side='';
  if(out){if(photo(out))side=`<div class="mout">${sw(out)}<small>Capa: ${esc(itemName(out))}</small></div>`;
    else{const long=['abrigo','trench'].includes(out.sub)?300:218;s+=`<path fill="${fill(out)}" stroke="rgba(127,127,127,.5)" d="M${L-2} 89L88 78L86 ${long}H${68}L${L+12} 130L${L-4} 208L${L-18} 204ZM${R+2} 89L112 78L114 ${long}H132L${R-12} 130L${R+4} 208L${R+18} 204Z"/>`}}
  if(sh){if(photo(sh))put(sh,48-leg,380,104+leg*2,54,4);
    else s+=`<path fill="${fill(sh)}" stroke="rgba(127,127,127,.6)" d="M${70-leg} ${sh.sub==='botas'?380:396}h24v${sh.sub==='botas'?38:22}H${58-leg}q0-12 ${12}-16zM106 ${sh.sub==='botas'?380:396}h24v10q14 4 ${12+leg} 12H106Z"/>`}
  return `<div class="manwrap"><div class="man"><svg viewBox="0 0 200 440" aria-hidden="true"><defs>${defs.join('')}</defs>${s}</svg>${imgs.join('')}</div>${side}</div><div class="fnames">${[out,top||v,bot,sh].filter(Boolean).map(p=>esc(itemName(p))).join(' · ')}</div>`;
}
function openMan(i){const r=S.results[i];if(!r)return;openSheet(`<h2>${esc(r.title||'Tu look')}</h2>${manHtml(r.o)}<button class="btn ghost" style="margin-top:12px" onclick="closeSheet()">Cerrar</button>`)}
/* ---------- clóset de boutique ---------- */
function looksCount(){const t=S.items.filter(i=>i.cat==='top').length,b=S.items.filter(i=>i.cat==='bottom').length,v=S.items.filter(i=>i.cat==='vestido').length,s=S.items.filter(i=>i.cat==='calzado').length;return (t*b+v)*Math.max(1,s)}
function card(i){
  const hex=COL[i.color][0],n=(i.wears||[]).length;
  return `<button class="gc${i.away?' away':''}" onclick="openEdit('${i.id}')" aria-label="Editar ${esc(itemName(i))}"><span class="gimg" style="--c:${hex}">${garm(i)}${i.qty>1?`<em class="qt">×${i.qty}</em>`:''}${!n?'<em class="new">Sin estrenar</em>':''}${backOf(i)?`<em class="flip" onclick="flipCard(event,'${i.id}')">Ver atrás</em>`:''}</span><b>${esc(itemName(i))}</b><small><i style="background:${hex}"></i>${i.color}${i.pat?' · '+PATN[i.pat].toLowerCase():''}${n?` · ${n} uso${n>1?'s':''}`:''}${i.away?' · lavandería':''}</small></button>`;
}
function closetBody(){
  const q=(S.q||'').trim().toLowerCase();
  const ok=i=>(!S.fcat||i.cat===S.fcat)&&(!S.fcol||i.color===S.fcol)&&(!q||[itemName(i),i.color,SUBS[i.sub]?SUBS[i.sub].n:'',CATS[i.cat],i.style?STY[i.style]:'',i.pat?PATN[i.pat]:''].join(' ').toLowerCase().includes(q));
  let h='';
  vGroups().forEach(g=>{const l=S.items.filter(i=>i.cat===g.cat&&ok(i));if(!l.length)return;
    h+=`<section class="grp"><h2 class="gh">${g.n}<span>${l.length}</span></h2><div class="ggrid">${l.map(card).join('')}</div></section>`});
  if(!h&&S.items.length)h=`<div class="empty"><h2>Nada por aquí</h2>No hay prendas con ese filtro.<button class="btn sm ghost" onclick="closetReset()">Ver todo</button></div>`;
  if(!q&&!S.fcol){
    const miss=Object.entries(SUBS).filter(([k,v])=>(!S.fcat||v.cat===S.fcat)&&subOK(k,v)&&!S.items.some(i=>i.sub===k));
    if(miss.length)h+=`<section class="grp"><p class="lbl">Agregar lo que falta</p><div class="chips">${miss.map(([k,v])=>`<button class="chip" onclick="openEdit(null,'${k}')">+ ${v.s}</button>`).join('')}</div></section>`;
  }
  return h;
}
function closetSearch(v){S.q=v;const b=$('#cbody');if(b)b.innerHTML=closetBody()}
function closetReset(){S.q='';S.fcat='';S.fcol='';render()}
function closetFilter(k,v){S[k]=S[k]===v?'':v;render()}
function closetView(){
  const tb=S.items.length?'<button class="btn" style="margin:0 0 14px" onclick="openTry({})">Probármela en mí</button>':'';
  if(!S.items.length)return `<div class="empty" style="padding-bottom:8px"><h2>Clóset vacío</h2>Agrega la primera prenda con el botón naranja: toma la foto y la recorto. O carga básicos de ejemplo para probar.<br><button class="btn ghost sm" onclick="starter()">Cargar básicos de ejemplo</button></div>`+'<div id="cbody">'+closetBody()+'</div>';
  const cols={};S.items.forEach(i=>cols[i.color]=(cols[i.color]||0)+1);const C=Object.entries(cols).sort((a,b)=>b[1]-a[1]);
  const tot=S.items.reduce((a,i)=>a+(i.qty||1),0),n=looksCount();
  let h=`<div class="chero"><div class="cnum"><div><b>${tot}</b><span>prendas</span></div><div><b>${n}</b><span>combinaciones posibles</span></div></div><div class="pal">${C.map(([c,k])=>`<span style="flex:${k};background:${COL[c][0]}" title="${c}"></span>`).join('')}</div></div>`;
  h+=`<div class="cats"><button class="${!S.fcat?'on':''}" onclick="closetFilter('fcat','')"><span class="ci">✦</span><b>Todo</b><small>${S.items.length}</small></button>${vGroups().map(g=>{const l=S.items.filter(i=>i.cat===g.cat);const p=l.find(i=>imgOf(i))||l[0];return `<button class="${S.fcat===g.cat?'on':''}" onclick="closetFilter('fcat','${g.cat}')"><span class="ci">${p?garm(p):flat({cat:g.cat,color:'gris'})}</span><b>${g.n}</b><small>${l.length}</small></button>`}).join('')}</div>`;
  h+=`<div class="search"><input type="text" id="q" placeholder="Buscar por nombre, color o tipo" value="${esc(S.q||'')}" oninput="closetSearch(this.value)" autocomplete="off"></div>`;
  h+=`<div class="cdots">${C.map(([c])=>`<button class="dot ${S.fcol===c?'on':''}" title="${c}" aria-label="Filtrar ${c}" style="background:${COL[c][0]}" onclick="closetFilter('fcol','${c}')"></button>`).join('')}</div>`;
  return tb+h+'<div id="cbody">'+closetBody()+'</div>'+statsHtml();
}
const LAYERS=['sueter','cardigan','chaleco','hoodie'];
const BASEUP=['playera','camisa','polo','mangalarga','tank','blusa','crop'];
function keyOf(o){return [o.top,o.bottom,o.vest,o.outer,o.shoe].map(x=>x?x.id:'-').join('|')}
function okOuter(o,ou){
  if(!ou||ou.cat!=='top')return true;
  if(o.top&&ou.id===o.top.id)return false;
  if(o.vest)return ou.sub!=='hoodie';
  return !!o.top&&BASEUP.includes(o.top.sub);
}
function generate(reroll){
  S.prof=profile();
  const ctl=S.ctl,it=avail();const by=c=>it.filter(i=>i.cat===c);
  const A=ctl.anchor?byId(ctl.anchor):null;
  let tops=by('top'),bots=by('bottom'),vs=by('vestido'),outs=by('capa').concat(by('top').filter(t=>LAYERS.includes(t.sub))),shoes=by('calzado');
  if(A){ if(A.cat==='top')tops=[A]; if(A.cat==='bottom')bots=[A]; if(A.cat==='vestido')vs=[A]; if(A.cat==='capa')outs=[A]; if(A.cat==='calzado')shoes=[A]; }
  const useV=A&&A.cat==='vestido', useTB=A&&(A.cat==='top'||A.cat==='bottom');
  const canTB=tops.length&&bots.length, canV=vs.length;
  if(!canTB&&!canV){S.results=[];return 'nomain'}
  const seen=new Set(reroll?S.seen:[]);const map=new Map();
  const put=(o,s)=>{const key=keyOf(o);if(seen.has(key))return;const e=map.get(key);if(!e||e.s<s)map.set(key,{o,s,key})};
  for(let n=0;n<2200;n++){
    const o={forced:A&&A.cat==='capa'};
    const v=useV?true:useTB?false:(canV&&(!canTB||Math.random()<.3));
    if(v&&canV)o.vest=pick(vs);else if(canTB){o.top=pick(tops);o.bottom=pick(bots)}else continue;
    if(outs.length){
      const p=A&&A.cat==='capa'?1:ctl.weather==='frio'?.85:ctl.weather==='templado'?.55:.08;
      if(Math.random()<p){const ou=pick(outs);if(okOuter(o,ou))o.outer=ou}
    }
    if(shoes.length)o.shoe=pick(shoes);
    put(o,score(o,ctl,reroll?2.5:1.2));
  }
  /* búsqueda local: a los mejores les pruebo cambiar cada pieza por otra del clóset */
  const pools={top:tops,bottom:bots,outer:outs,shoe:shoes};
  [...map.values()].sort((a,b)=>b.s-a.s).slice(0,28).forEach(c=>{
    let cur=c.o,cs=score(cur,ctl,0);
    for(let pass=0;pass<2;pass++){let imp=false;
      for(const slot of ['outer','shoe','bottom','top']){
        if(cur.vest&&(slot==='top'||slot==='bottom'))continue;
        const pool=pools[slot];if(!pool||!pool.length)continue;
        const opts=(slot==='outer'&&!(A&&A.cat==='capa'))?[null].concat(pool):pool;
        for(const cand of opts){
          const n=Object.assign({},cur);if(cand)n[slot]=cand;else delete n[slot];
          if(n.outer&&!okOuter(n,n.outer))continue;
          if(seen.has(keyOf(n)))continue;
          const sc=score(n,ctl,0);if(sc>cs+.05){cur=n;cs=sc;imp=true}
        }}
      if(!imp)break}
    if(cur!==c.o)put(cur,cs);
  });
  const all=[...map.values()].sort((a,b)=>b.s-a.s).slice(0,260);
  all.forEach(c=>{c.f=formulaOf(c.o,ctl)});
  const out=[];const idsOf=c=>[c.o.top,c.o.bottom,c.o.vest,c.o.outer,c.o.shoe].filter(Boolean).map(x=>x.id);
  const top0=all.length?all[0].s:0;const floor=all.length?Math.min(top0-14,all[Math.floor(all.length*.4)].s):0;
  while(out.length<18&&all.length){
    let bi=-1,bv=-1e9;
    all.forEach((c,i)=>{const mine=idsOf(c);let pen=0;
      out.forEach(r=>{const o2=idsOf(r);mine.forEach(x=>{if(o2.includes(x))pen+=1.4});
        if(r.o.bottom&&c.o.bottom&&r.o.bottom.id===c.o.bottom.id)pen+=1.2;
        if(r.o.shoe&&c.o.shoe&&r.o.shoe.id===c.o.shoe.id)pen+=.8;
        if(r.f&&c.f&&r.f.n===c.f.n)pen+=1.5});
      const v=c.s-pen;if(v>bv){bv=v;bi=i}});
    if(out.length>=6&&all[bi].s<floor)break;
    out.push(all.splice(bi,1)[0]);
  }
  if(!out.length&&reroll){S.seen=[];return generate(false)}
  out.forEach(c=>{S.seen.push(c.key);c.ar=archetype(c.o,ctl);c.acc=pickAcc(ctl,it,A&&A.cat==='accesorio'?A:null,c.o);c.why=why(c.o,ctl,c.f,c.ar);c.title=c.f?c.f.n:(c.ar?c.ar[0]:'');c.tr=trends(c.o,ctl);c.alt=alts(c,ctl,it)});
  S.results=out;return 'ok';
}

