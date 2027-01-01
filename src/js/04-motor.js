/* ---------- estilo personal ---------- */
function styOf(i){return i.style||(i.form===0?'deportivo':i.form===3?'elegante':'')}
function profile(){
  const st={},co={};const pairs={};
  S.favs.forEach(f=>{const ids=(f.ids||[]).filter(Boolean);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const k=[ids[i],ids[j]].sort().join('|');pairs[k]=(pairs[k]||0)+1}});
  const add=(i,w)=>{const ys=stysOf(i);ys.forEach(y=>{st[y]=(st[y]||0)+w/ys.length});if(i.cat!=='accesorio'&&i.cat!=='calzado')co[i.color]=(co[i.color]||0)+w};
  S.items.forEach(i=>add(i,1));
  S.favs.forEach(f=>f.ids.map(byId).filter(Boolean).forEach(i=>add(i,2)));
  const vw=Math.max(3,S.items.length*.5);
  S.vibe.styles.forEach(y=>{st[y]=(st[y]||0)+vw});
  if(S.dna&&S.dna.styles){const w=Math.max(3,S.items.length*.6);Object.entries(S.dna.styles).forEach(([y,p])=>{st[y]=(st[y]||0)+p*w});Object.entries(S.dna.colors||{}).forEach(([c,n])=>{if(COL[c])co[c]=(co[c]||0)+n/Math.max(1,S.dna.n)*Math.max(2,S.items.length*.2)})}
  activeTraits().forEach(t=>{const y=TRAITSTYLE[t];if(y)st[y]=(st[y]||0)+Math.max(2,S.items.length*.3)*.6});
  const toneSet=S.vibe.tone?TONES[S.vibe.tone]:[];
  toneSet.forEach(c=>{co[c]=(co[c]||0)+(S.vibe.tone?Math.max(1,S.items.length*.08):0)});
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  const ts=top(st),tc=top(co);
  return {pairs,styles:ts.map(x=>x[0]),colors:tc.slice(0,3).map(x=>x[0]),pal:tc.slice(0,6),st,co,tot:ts.reduce((a,b)=>a+b[1],0),toneSet,has:S.items.length>=4||S.vibe.styles.length>0};
}
function trends(o,ctl){
  const t=[];const main=[o.top,o.bottom,o.vest,o.outer].filter(Boolean);
  const has=(p,...s)=>!!p&&s.includes(p.sub);
  const AT=activeTraits();
  if(AT.includes('denim')&&main.filter(p=>p.color==='denim').length>=2)t.push('Total denim');
  if(AT.includes('totalook')&&main.length>=3&&new Set(main.map(p=>p.color)).size===1)t.push('Total look');
  if(AT.includes('basico')&&has(o.bottom,'jeans')&&has(o.top,'playera','tank')&&has(o.shoe,'tenis')&&o.shoe.color==='blanco'&&o.outer)t.push('Básico con carácter');
  if(AT.includes('mocasin')&&has(o.shoe,'mocasin')&&COL[o.shoe.color][1]==='a')t.push('Mocasín statement');
  if(AT.includes('plomo')&&o.bottom&&o.bottom.color==='gris'&&has(o.bottom,'pantalon','jogger'))t.push('Pantalón plomo');
  if(AT.includes('sastre')&&(has(o.outer,'blazer')||(has(o.bottom,'pantalon')&&o.bottom.form>=3)))t.push('Sastrería');
  if(AT.includes('statement')&&main.filter(p=>COL[p.color][1]==='a').length===1)t.push('Una pieza que se nota');
  if(o.top&&o.bottom&&((o.top.fit===2&&o.bottom.fit<2)||(o.bottom.fit===2&&o.top.fit<2)))t.push('Volumen vs ajustado');
  if(main.some(p=>['café','camel','taupe'].includes(p.color))&&ctl.occ!=='deportivo')t.push('Marrón, el nuevo negro');
  if(has(o.outer,'blazer')&&(has(o.top,'playera','hoodie','polo')||has(o.bottom,'jogger')||has(o.shoe,'tenis')))t.push('Sastrería suave + sport');
  if(has(o.outer,'overshirt')||(o.outer&&o.top&&o.top.warm<=2&&ctl.weather!=='calor'))t.push('Capas finas');
  if(o.top&&o.bottom&&o.top.color===o.bottom.color&&o.top.color!=='denim')t.push('Total look tonal');
  if(main.filter(p=>EARTH.includes(p.color)).length>=2)t.push('Tonos tierra');
  if(main.filter(p=>p.color==='rojo').length===1&&main.filter(p=>COL[p.color][1]==='a').length===1)t.push('Rojo de acento');
  if(o.shoe&&o.shoe.color==='blanco'&&main.some(p=>['negro','marino'].includes(p.color)))t.push('Tenis blancos de contraste');
  return t.slice(0,4);
}
const TREND_NOW=[
 ['Marrón, el nuevo negro','Chocolate, camel, taupe y crema reemplazan al negro total. Funciona como base de todo el look.'],
 ['Volumen con una pieza ajustada','Pantalón o camisa amplios, equilibrados con algo más al cuerpo para no perder la silueta.'],
 ['Sastrería suave + sport','Blazers sin estructura sobre playera, sudadera o tenis. Formal y relajado en el mismo look.'],
 ['Capas finas','Overshirt, chamarra corta o suéter fino sobre una playera, en vez de un solo abrigo grueso.'],
 ['Sport retro','Nylon, joggers y chamarras tipo track combinados con piezas limpias y neutras.'],
 ['Un toque de color vivo','Rojo o violeta en una sola pieza, sobre base neutra o tierra.']];
function trendNowHtml(){
  return `<div class="sec notes"><p class="lbl">En tendencia · Otoño/invierno 26-27</p><ul class="tn">${TREND_NOW.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
  <p class="src">Resumen de reportes de temporada de <a href="https://www.harrods.com/c/stories/men/new-season-fashion-trends">Harrods</a>, <a href="https://shop.mango.com/us/en/discover/trends/men/mens-style-the-fallwinter-fashion-trends-2026-2027-to-know_bltfe60403e8361a2b5">Mango</a>, <a href="https://www2.hm.com/en_us/editorial/inspiration/men-autumn-trends.html">H&amp;M</a> y <a href="https://fashionunited.com/news/fashion/menswear-trends-for-fall-winter-2027-28-volume-lightness-and-nature/2026093074910">FashionUnited</a>. La app suma puntos a los looks que cumplen estas ideas.</p></div>`;
}

/* ---------- generador ---------- */
function pick(a){return a[Math.floor(Math.random()*a.length)]}
/* ---------- motor de estilo: armonía de color, siluetas, ocasión, fórmulas ---------- */
const PAIR={'marino|beige':1.2,'marino|crema':1.2,'marino|camel':1.2,'marino|blanco':1,'marino|gris':.5,'negro|blanco':1,'negro|gris':.5,'negro|camel':.5,'negro|beige':.3,'negro|crema':.6,'negro|café':-1.6,'negro|taupe':.2,'negro|marino':-1.2,'blanco|camel':.9,'blanco|café':.6,'blanco|beige':.3,'blanco|denim':.8,'blanco|gris':.3,'denim|café':.7,'denim|camel':.7,'denim|negro':.3,'denim|beige':.4,'denim|gris':.2,'denim|marino':-.6,'gris|beige':.1,'gris|café':-.9,'gris|camel':-.2,'gris|taupe':-.5,'gris|marino':.4,'crema|café':.8,'crema|camel':.7,'taupe|crema':.6,'taupe|camel':.2,'café|camel':.3,'café|beige':.5,'oliva|crema':.9,'oliva|beige':.5,'oliva|negro':.6,'oliva|blanco':.6,'oliva|camel':.2,'oliva|café':.3,'oliva|denim':.5,'vino|gris':.7,'vino|beige':.5,'vino|negro':.6,'vino|crema':.5,'vino|marino':-.8,'vino|denim':.4,'rojo|negro':.6,'rojo|blanco':.6,'rojo|denim':.6,'rojo|gris':.3,'azul|beige':.6,'azul|blanco':.5,'azul|gris':.4,'verde|beige':.4,'verde|negro':.3,'rosa|gris':.5,'rosa|blanco':.4,'rosa|negro':.5,'rosa|denim':.5,'morado|gris':.4,'morado|negro':.4,'naranja|denim':.5,'naranja|marino':.6,'amarillo|gris':.3,'amarillo|marino':.5,'amarillo|denim':.4};
const CLUM={};Object.entries(COL).forEach(([k,v])=>{const h=v[0];CLUM[k]=(0.299*parseInt(h.slice(1,3),16)+0.587*parseInt(h.slice(3,5),16)+0.114*parseInt(h.slice(5,7),16))/255});
function pairScore(a,b){
  if(a===b)return COL[a][1]==='n'?(a==='denim'?-.4:.4):.2;
  const v=PAIR[a+'|'+b]??PAIR[b+'|'+a];if(v!==undefined)return v;
  const na=COL[a][1]==='n',nb=COL[b][1]==='n';
  if(na&&nb){const d=Math.abs(CLUM[a]-CLUM[b]);return d>.35?.7:d>.15?.1:-.5}
  if(na||nb)return .3;
  return -1.6;
}
function colorHarmony(o){
  const t=o.top&&o.top.color,b=o.bottom&&o.bottom.color,u=o.outer&&o.outer.color,v=o.vest&&o.vest.color,s=o.shoe&&o.shoe.color;
  let r=0;
  if(t&&b)r+=pairScore(t,b);
  if(u){if(t)r+=pairScore(u,t)*.6;if(b)r+=pairScore(u,b)*.6;if(v)r+=pairScore(u,v)*.8}
  if(s){if(b)r+=pairScore(s,b)*.5;if(t)r+=pairScore(s,t)*.25;if(v)r+=pairScore(s,v)*.6}
  return r;
}
function silhouette(o,ctl){
  if(!o.top||!o.bottom)return 0;const t=o.top.fit,b=o.bottom.fit;
  const street=[o.top,o.bottom].some(p=>styOf(p)==='street');
  if(t===2&&b===2)return street?.2:-.9;
  if((t===2&&b===0)||(t===0&&b===2))return 1.1;
  if((t===1&&b===2)||(t===2&&b===1))return .7;
  if(t===0&&b===0)return (ctl.occ==='deportivo'||ctl.occ==='noche')?.2:-.4;
  return 0;
}
const OCC_BAD={
  oficina:{p:7,s:['short','jogger','leggings','hoodie','topdep','tank','chanclas','running','sandalia','crop'],soft:{jeans:2.5,cargo:2.5,tenis:1}},
  semi:{p:6,s:['short','jogger','leggings','topdep','tank','chanclas','running','sandalia']},
  etiqueta:{p:9,soft:{polo:4,botas:3,overshirt:3},s:['short','jogger','leggings','hoodie','topdep','tank','chanclas','running','sandalia','tenis','cargo','jeans','crop','playera']},
  noche:{p:5,s:['running','jogger','topdep','chanclas','leggings','sandalia','short']},
  cita:{p:5,s:['short','running','jogger','topdep','chanclas','leggings','sandalia']},
  deportivo:{p:8,s:['jeans','sandalia','pantalon','polo','sueter','blazer','zapato','mocasin','trench','abrigo','corbata','falda','vestido','tacones','camisa','botas','bailarinas','blusa']},
  playa:{p:5,s:['jeans','jogger','running','abrigo','botas','blazer','trench','sueter','chamarra','pantalon','cardigan','zapato','tacones']},
  viaje:{p:2.5,s:['tacones','zapato']}
};
const PENS=[
['blazer','jogger',2.5],['blazer','hoodie',2],['blazer','short',3.5],['blazer','tank',2],['blazer','cargo',1.5],['blazer','chanclas',4],['blazer','sandalia',3],['blazer','running',3.5],
['zapato','jogger',3.5],['zapato','short',3],['zapato','hoodie',2.2],['zapato','cargo',1.8],['zapato','tank',2],['zapato','leggings',3],
['mocasin','jogger',3],['mocasin','hoodie',1.5],['mocasin','running',3],
['running','camisa',3],['running','pantalon',2.5],['running','polo',2],['running','jeans',1.5],['running','falda',2],['running','abrigo',2],
['chanclas','pantalon',3],['chanclas','abrigo',3],['chanclas','hoodie',2],['chanclas','sueter',2.5],['chanclas','overshirt',1.5],['chanclas','chamarra',2],['chanclas','jeans',1],
['sandalia','abrigo',3],['sandalia','sueter',2],['sandalia','jogger',1.8],['sandalia','hoodie',1.5],
['abrigo','short',3.5],['abrigo','jogger',1.6],['abrigo','tank',2.5],['abrigo','topdep',3],['abrigo','hoodie',1],
['sueter','short',2.2],['sueter','jogger',1],['camisa','jogger',2.2],['polo','jogger',1.6],['camisa','short',.8],['camisa','leggings',2.5],
['topdep','jeans',2],['topdep','pantalon',3],['topdep','mocasin',3],['topdep','zapato',3.5],['topdep','botas',2],['topdep','blazer',3.5],
['rompevientos','pantalon',2],['rompevientos','zapato',3],['rompevientos','mocasin',2.5],['rompevientos','blazer',3],
['tacones','jogger',3.5],['tacones','hoodie',1.8],['tacones','running',3],['bailarinas','jogger',2],['falda','running',2],['falda','jogger',2],
['vestido','jogger',3],['vestido','hoodie',1.5],['vestido','running',2.5],['leggings','blazer',2],['leggings','zapato',3],['trench','short',2.5],['trench','jogger',2],['trench','tank',1.5],
['short','botas',1.8],['short','overshirt',1.4],['short','chamarra',1.4],['short','sueter',1],['sandalia','jeans',1],['sandalia','overshirt',1],['bomber','zapato',1.2],['bomber','mocasin',1.5]];
function comboBonus(o,ctl){
  const main=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);const sb=main.map(p=>p.sub);
  let s=0;
  for(const [a,b,v] of PENS){if(sb.includes(a)&&sb.includes(b))s-=v}
  const h=(...a)=>a.some(x=>sb.includes(x));
  if(h('blazer')&&h('playera','polo','mangalarga')&&h('jeans','pantalon')&&h('tenis'))s+=1;
  if(h('camisa','polo')&&h('pantalon')&&h('mocasin','zapato'))s+=.9;
  if(h('hoodie','topdep')&&h('jogger','leggings')&&h('tenis','running'))s+=.8;
  if(h('overshirt','chamarra')&&h('jeans','cargo')&&h('botas'))s+=.9;
  if(h('playera','tank')&&h('jeans')&&h('tenis'))s+=.5;
  if(h('camisa','sueter')&&h('pantalon')&&h('zapato','botas','mocasin')&&h('blazer','abrigo','trench'))s+=.9;
  if(o.outer&&o.outer.cat==='top'){const b=o.top?o.top.sub:'';
    if(['sueter','cardigan','chaleco'].includes(o.outer.sub)&&b==='camisa')s+=1.2;
    else if(o.outer.sub==='hoodie'&&b==='camisa')s-=1.5;
    else if(o.outer.sub==='cardigan'&&['playera','blusa','tank'].includes(b))s+=.4;
    if(ctl.weather==='frio')s+=.4}
  const L=[o.top,o.bottom,o.outer,o.shoe,o.vest].filter(Boolean).map(p=>CLUM[p.color]??.5);
  if(L.length>=3){const r=Math.max(...L)-Math.min(...L);if(r>.4)s+=.5;else if(r<.12&&new Set([o.top,o.bottom,o.outer].filter(Boolean).map(p=>p.color)).size>1)s-=.6}
  const fs=[o.top,o.bottom,o.shoe].filter(Boolean).map(p=>p.form);if(o.vest)fs.push(o.vest.form);
  if(fs.length>=2){const sp=Math.max(...fs)-Math.min(...fs);if(sp>=2)s-=(sp-1)*1.3}
  if(o.shoe&&o.shoe.sub==='tenis'&&o.shoe.color==='blanco'&&o.bottom&&['jeans','pantalon','cargo'].includes(o.bottom.sub))s+=.3;
  return s;
}
function archetype(o,ctl){
  const ps=[o.top,o.bottom,o.outer,o.shoe,o.vest].filter(Boolean);const sb=ps.map(p=>p.sub);const h=(...a)=>a.some(x=>sb.includes(x));
  const dark=ps.filter(p=>['negro','gris'].includes(p.color)).length;
  if(h('hoodie','topdep')&&h('jogger','leggings')&&h('tenis','running'))return ['Athleisure','Cómodo y deportivo sin verse descuidado.'];
  if(h('blazer')&&h('playera','polo','hoodie')&&h('jeans','jogger','pantalon')&&h('tenis'))return ['Smart casual relajado','Sastrería suave con piezas casuales: sube el look sin esfuerzo.'];
  if(h('blazer','abrigo','trench')&&h('camisa','sueter','polo')&&h('pantalon')&&h('zapato','mocasin','botas'))return ['Elegante limpio','Sastrería clásica con zapato fino: se ve cuidado.'];
  if(h('overshirt','chamarra')&&h('jeans','cargo')&&h('botas'))return ['Workwear','Capas de trabajo, mezclilla y botas: utilidad con carácter.'];
  if(dark>=3&&h('botas','bomber','chamarra','abrigo'))return ['Todo oscuro','Negro y gris con una pieza de peso que le da carácter.'];
  if(o.outer&&o.outer.cat==='top'&&o.top&&o.top.sub==='camisa')return ['Camisa y suéter','Capa de punto sobre camisa: abrigas sin cargar un abrigo.'];
  if(h('camisa','polo')&&h('pantalon')&&h('mocasin','zapato'))return ['Clásico limpio','Camisa, pantalón y zapato: combinación segura y bien hecha.'];
  if(h('playera','tank')&&h('jeans')&&h('tenis'))return ['Básico bien hecho','Lo simple funciona cuando las piezas se ven cuidadas.'];
  if(h('vestido')&&h('tenis'))return ['Vestido relajado','Vestido con tenis: arreglado pero cómodo.'];
  return null;
}
const STYAFF={
 workwear:{subs:['cargo','jeans','overshirt','chamarra','botas','pantalon','camisa','chaleco'],cols:['café','camel','oliva','denim','beige','crema','taupe'],occ:['casual','viaje','semi']},
 starboy:{subs:['chamarra','bomber','botas','jeans','playera','lentes','tank','hoodie'],cols:['negro','rojo','gris','vino'],leather:1,occ:['casual','noche','cita']},
 softboy:{subs:['sueter','cardigan','camisa','polo','jeans','tenis','playera','mangalarga'],cols:['crema','beige','blanco','rosa','azul','gris','denim','taupe'],occ:['casual','cita','viaje','semi']}};
function affBonus(o,ctl){
  let s=0;const mix=Object.fromEntries(personality()),vs=S.vibe.styles||[],ys=Object.keys(STYAFF).filter(y=>vs.includes(y)||mix[y]>.1);if(!ys.length)return 0;
  const ps=[o.top,o.bottom,o.outer,o.shoe].filter(Boolean);
  ys.forEach(y=>{const A=STYAFF[y];let n=0;
    ps.forEach(p=>{if(A.subs.includes(p.sub))n+=.45;if(A.cols.includes(p.color))n+=.4;if(A.leather&&/piel|cuero/i.test(p.name||''))n+=.9;if(styOf(p)===y)n+=.5});
    if(y==='starboy'){const cs=ps.map(p=>p.color);const dark=cs.filter(c=>['negro','gris'].includes(c)).length;if(dark>=3)n+=1;if(cs.includes('rojo')&&dark>=2)n+=.8;if(o.shoe&&o.shoe.sub==='botas')n+=.7;if(o.outer&&['bomber','chamarra'].includes(o.outer.sub)&&o.outer.color==='negro')n+=.8}
    if(y==='softboy'){if(o.top&&['sueter','cardigan'].includes(o.top.sub))n+=.8;if(o.outer&&o.outer.sub==='cardigan')n+=.9;if(o.shoe&&o.shoe.sub==='tenis'&&o.shoe.color==='blanco')n+=.6;if(o.top&&o.top.fit>=1&&o.bottom&&o.bottom.color==='denim')n+=.4;if(ps.some(p=>p.color==='negro'))n-=.8}
    if(y==='workwear'){if(o.outer&&['chamarra','overshirt'].includes(o.outer.sub)&&['café','camel','oliva','denim','beige'].includes(o.outer.color))n+=.9;if(o.bottom&&['cargo','jeans'].includes(o.bottom.sub)&&o.bottom.fit>=1)n+=.6;if(o.shoe&&o.shoe.sub==='botas')n+=.8}
    s+=Math.min(n,4.5)*(A.occ.includes(ctl.occ)?1:.5)*(vs.includes(y)?1:Math.min(1,mix[y]*3))});
  return s;
}
function styleBonus(o,ctl){
  let s=affBonus(o,ctl);const main=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);
  {const D=S.dna;if(D&&D.subs)main.forEach(p=>{const q=D.subs[p.sub];if(q)s+=q*.9})}
  const bad=OCC_BAD[ctl.occ];if(bad)main.forEach(p=>{if(bad.s.includes(p.sub))s-=bad.p;else if(bad.soft&&bad.soft[p.sub])s-=bad.soft[p.sub]});
  if(o.bottom&&o.bottom.sub==='short'&&o.outer&&o.outer.warm>=2)s-=2;
  if(o.shoe&&['sandalia','chanclas'].includes(o.shoe.sub)&&ctl.weather!=='calor')s-=2.5;
  s+=colorHarmony(o)+silhouette(o,ctl)+comboBonus(o,ctl);
  if(o.outer&&ctl.weather!=='calor')s+=.5;
  if(o.outer&&o.top&&['overshirt','cardigan','chamarra','bomber','blazer'].includes(o.outer.sub)&&['playera','tank','mangalarga','camisa','blusa','crop'].includes(o.top.sub))s+=.3;
  if(o.outer&&o.outer.sub==='blazer'&&o.top&&['hoodie'].includes(o.top.sub))s-=1;
  const P=S.prof;
  if(P&&P.pairs){const ids=main.map(p=>p.id);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const k=[ids[i],ids[j]].sort().join('|');if(P.pairs[k])s+=Math.min(P.pairs[k],3)*.5}}
  return s;
}
function formulaOf(o,ctl){
  const ps=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);let best=null,bs=-1;
  for(const f of FORMULAS){
    if(!f.occ.includes(ctl.occ)||!f.wx.includes(ctl.weather))continue;
    if(f.ref&&!activeTraits().includes(f.ref))continue;
    if(f.st&&!(S.vibe.styles||[]).includes(f.st))continue;
    let ok=true,n=0;
    for(const sl of f.slots){const tone=sl.c?TONES[sl.c]:null;
      const hit=ps.some(p=>sl.s.includes(p.sub)&&(!tone||tone.includes(p.color)));
      if(hit)n++;else if(!sl.opt){ok=false;break}}
    if(ok&&n>bs){best=f;bs=n}
  }
  return best;
}
const PAIRTXT={'marino|beige':'Marino y beige: una combinación clásica','marino|crema':'Marino y crema: limpio y elegante','marino|camel':'Marino y camel: contraste fino','negro|blanco':'Negro y blanco: contraste puro','blanco|camel':'Blanco y camel: luminoso y de moda','crema|café':'Crema y café: tonos de tierra que se llevan','oliva|crema':'Oliva y crema: neutro con carácter','vino|gris':'Vino y gris: sobrio con un toque de color','denim|café':'Mezclilla y café: casual con textura','blanco|denim':'Blanco y mezclilla: fresco','negro|camel':'Negro y camel: contraste cálido','vino|negro':'Vino y negro: profundo para la noche'};
function pairNote(o){
  const cs=[o.top,o.bottom,o.outer].filter(Boolean).map(p=>p.color);let best=null,bv=.85;
  for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const k=cs[i]+'|'+cs[j],k2=cs[j]+'|'+cs[i];const t=PAIRTXT[k]||PAIRTXT[k2];const v=PAIR[k]??PAIR[k2]??0;if(t&&v>=bv){bv=v;best=t}}
  return best;
}
function score(o,ctl,jit){
  const {weather,occ}=ctl;const W=WX[weather];const ideal=OCC[occ].ideal;
  const main=[o.top,o.bottom,o.vest,o.outer,o.shoe].filter(Boolean);
  let s=0;
  main.forEach(p=>{s-= occ==='casual'?[2,0,.5,5][p.form]:Math.abs(p.form-ideal)*2.5});
  const base=o.vest?o.vest.warm:((o.top?o.top.warm:2)+(o.bottom?o.bottom.warm:2))/2;
  const Wt=base+(o.outer?o.outer.warm*.7:0);
  s-=Math.abs(Wt-W.T)*3;
  if(o.shoe)s-=Math.abs(o.shoe.warm-W.L)*1.2;
  if(weather==='calor'&&o.outer&&!o.forced)s-=3+(o.outer.warm>=2?3:0);
  if(!(o.vest||(o.top&&o.bottom)))s-=10;
  const cols=[o.top,o.bottom,o.vest,o.outer].filter(Boolean).map(p=>p.color);
  const acc=[...new Set(cols.filter(c=>COL[c][1]==='a'))];
  const accN=cols.filter(c=>COL[c][1]==='a').length;
  if(acc.length===0)s+=1.2;else if(acc.length===1)s+=S.vibe.bold>=1?2.2:1.2;else if(acc.length===2)s-=3;else s-=7;
  if(accN>=3&&acc.length===1)s-=1;
  if(o.top&&o.bottom&&o.top.color===o.bottom.color&&o.top.color==='denim'&&!activeTraits().includes('denim'))s-=1.5;
  if(o.shoe){if(o.shoe.color==='café'&&cols.includes('negro'))s-=1;if(o.shoe.color==='negro'&&cols.includes('café'))s-=1;if(o.shoe.color==='blanco'&&occ==='casual')s+=.5}
  const P=S.prof||(S.prof=profile());
  if(P.has){
    main.forEach(p=>{
      const y=styOf(p);if(y&&P.tot){s+=(P.st[y]||0)/P.tot*2.2}
      if(p.cat!=='calzado'&&P.colors.includes(p.color))s+=.6;
      if(p.cat!=='calzado'&&P.toneSet.includes(p.color))s+=.7;
    });
  }
  if(S.vibe.bold===2&&acc.length===1)s+=1.4;
  if(S.vibe.bold===0&&acc.length>=1)s-=1.6;
  {const me=S.me;
   if(o.bottom){const bf=o.bottom.fit;if(me.leg==='ancho')s+=bf===2?1.6:bf===0?-1.8:0;else if(me.leg==='recto')s+=bf===1?.8:0;else if(me.leg==='ajustado')s+=bf===0?1:0;
     if(me.body==='atletico'&&o.top&&o.top.fit===1&&bf===2)s+=.5}
   if(me.likes.includes('basicos')&&acc.length===0)s+=.8;
   if(me.likes.includes('zapatos')&&o.shoe&&['zapato','mocasin','botas','tacones','bailarinas'].includes(o.shoe.sub)&&occ!=='deportivo'&&occ!=='playa')s+=.9;
   if(me.likes.includes('vestidos')&&(o.vest||(o.bottom&&o.bottom.sub==='falda')))s+=.9;
   if(me.likes.includes('chamarras')&&o.outer&&weather!=='calor'&&['chamarra','bomber','overshirt','rompevientos'].includes(o.outer.sub))s+=.7}
  main.forEach(p=>{s-=(S.neg[p.id]||0)*1.5});
  main.forEach(p=>{const w=p.wears;if(!w||!w.length)s+=.3;else{const d=(Date.now()-new Date(w[w.length-1]+'T12:00:00').getTime())/864e5;if(d<3)s-=1.2;else if(d>14)s+=.3}});
  const trs=trends(o,ctl);s+=trs.length*.9+trs.filter(x=>REFTAGS.includes(x)).length*.8;
  if(occ==='noche'||occ==='cita')s+=cols.filter(c=>['negro','vino','marino'].includes(c)).length*.8;
  s+=bodyBonus(o)+tuneBonus(o,ctl)+patBonus(o);
  [o.top,o.bottom,o.outer,o.shoe,o.vest].forEach(p=>{if(p&&p.ok&&p.uses&&p.uses.length)s+=p.uses.includes(ctl.occ)?.8:-1.6});
  s+=styleBonus(o,ctl);{const fm=formulaOf(o,ctl);if(fm)s+=3+(fm.ref?1:0)}
  return s+Math.random()*jit;
}
function pickAcc(ctl,items,forced,o){
  const {weather,occ}=ctl;const ideal=OCC[occ].ideal;o=o||{};
  const formalOcc=['oficina','etiqueta','semi','cita'].includes(occ);const brown=['café','camel','taupe'];
  const pool=items.filter(i=>i.cat==='accesorio').map(a=>{
    let s=-Math.abs(a.form-ideal)*1.2+Math.random()*1.2-(S.neg[a.id]||0)*1.5;
    if(a.warm===3&&weather!=='frio')s-=20;
    if(a.warm===3&&weather==='frio')s+=2.2;
    if(a.sub==='cinturon'){if(!o.bottom||o.vest||['jogger','short','leggings','falda'].includes(o.bottom.sub))s-=20;
      else if(o.shoe&&a.color===o.shoe.color)s+=3;
      else if(o.shoe&&((brown.includes(a.color)&&o.shoe.color==='negro')||(a.color==='negro'&&brown.includes(o.shoe.color))))s-=1.8;else s-=.3}
    if(a.sub==='gorra'||a.sub==='sombrero'){if(formalOcc||occ==='noche')s-=20;else s+=.4}
    if(a.sub==='lentes'){if(weather==='calor'||occ==='playa')s+=2;if(occ==='noche')s-=1.5}
    if(a.sub==='corbata'&&!((occ==='etiqueta'||occ==='oficina')&&o.top&&o.top.sub==='camisa'))s-=20;
    if(a.sub==='reloj')s+=.9;
    if(a.sub==='bolsa'&&(occ==='deportivo'||occ==='playa'))s-=1;
    if(a.sub==='guantes'&&weather!=='frio')s-=20;
    return {a,s};
  }).filter(x=>x.s>-8).sort((x,y)=>y.s-x.s);
  const out=[];const subs=new Set();
  for(const {a} of pool){if(subs.has(a.sub))continue;subs.add(a.sub);out.push(a);if(out.length>=3)break}
  if(forced&&!out.find(x=>x.id===forced.id))out.unshift(forced);
  return out.slice(0,3);
}
function why(o,ctl,fm,ar){
  const r=[];const cols=[o.top,o.bottom,o.vest,o.outer].filter(Boolean).map(p=>p.color);
  const acc=[...new Set(cols.filter(c=>COL[c][1]==='a'))];
  if(fm)r.push(fm.d);else if(ar)r.push(ar[1]);
  const pn=pairNote(o);if(pn)r.push(pn+'.');
  else if(acc.length===0)r.push('Paleta neutra: combina fácil y siempre se ve limpia.');
  else if(acc.length===1)r.push(`El ${acc[0]} es el protagonista y el resto lo acompaña.`);
  if(S.me.leg==='ancho'&&o.bottom&&o.bottom.fit===2)r.push('Pantalón ancho: cómodo para tus piernas de entrenamiento y con caída limpia.');
  if(o.outer&&o.outer.cat==='top')r.push('Capa de punto o sudadera sobre la base: te abriga sin un abrigo.');
  else if(o.outer){r.push(o.outer.warm===1?'Capa ligera que te quitas si sube la temperatura.':'La capa te cubre del frío sin perder estilo.')}
  else if(ctl.weather==='calor')r.push('Sin capas: fresco para el calor.');
  if(o.shoe&&o.bottom&&o.shoe.sub==='botas'&&o.bottom.fit===2)r.push('Botas con pantalón amplio: el pantalón cae sobre la caña y se ve limpio.');
  const P=S.prof;const ys=[...new Set([o.top,o.bottom,o.vest,o.outer].filter(Boolean).map(styOf).filter(Boolean))];
  if(P&&ys.length&&P.styles[0]&&ys.includes(P.styles[0]))r.push(`Va con tu estilo ${STY[P.styles[0]]}.`);
  else r.push(`Formalidad pareja para “${OCC[ctl.occ].n}”.`);
  const rt=trends(o,ctl).filter(x=>REFTAGS.includes(x));if(rt.length&&S.refs.length)r.unshift('Con el aire de '+S.refs[0].n+': '+rt[0].toLowerCase()+'.');
  return r.slice(0,3).join(' ');
}
