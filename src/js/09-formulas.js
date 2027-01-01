/* ---------- variantes por pieza ---------- */
function alts(c,ctl,items){
  const base=score(c.o,ctl,0);const out=[];
  [['shoe','calzado'],['outer','capa'],['top','top'],['bottom','bottom']].forEach(([k,cat])=>{
    const cur=c.o[k];if(!cur)return;if(c.o.vest&&(k==='top'||k==='bottom'))return;
    let best=null;
    items.filter(i=>i.cat===cat&&i.id!==cur.id).forEach(i=>{const s=score(Object.assign({},c.o,{[k]:i}),ctl,0);if(!best||s>best.s)best={i,s}});
    if(best&&best.s>=base-2)out.push({from:cur,to:best.i});
  });
  return out.slice(0,2);
}

/* ---------- fórmulas de outfit ---------- */
const FORMULAS_ALL=[
 {g:'h',st:'workwear',n:'Workwear de chamarra',d:'Chamarra de trabajo o mezclilla, playera lisa, pantalón cargo o jeans anchos y botas. Utilidad en tonos tierra.',occ:['casual','viaje'],wx:['templado','frio'],ref:null,slots:[{s:['chamarra','overshirt'],l:'Chamarra de trabajo (canvas, mezclilla o pana)'},{s:['playera','tank','camisa'],l:'Playera o camisa lisa'},{s:['cargo','jeans','pantalon'],l:'Cargo o jeans anchos'},{s:['botas','tenis'],l:'Botas o tenis'}]},
 {g:'h',st:'workwear',n:'Cargo y botas',d:'Pantalón cargo, playera ajustada y botas: volumen abajo, silueta limpia arriba.',occ:['casual','noche'],wx:['templado','calor','frio'],slots:[{s:['cargo'],l:'Pantalón cargo'},{s:['playera','tank','hoodie'],l:'Playera o hoodie'},{s:['botas'],l:'Botas'},{s:['overshirt','chamarra','bomber'],l:'Capa ligera',opt:1}]},
 {g:'h',st:'softboy',n:'Softboy',d:'Suéter o camisa en tono suave, jeans claros o pantalón crema y tenis blancos. Cálido y limpio.',occ:['casual','cita','viaje'],wx:['templado','frio'],slots:[{s:['sueter','camisa','polo','playera'],c:'neutros',l:'Suéter o camisa en tono suave'},{s:['jeans','pantalon'],l:'Jeans claros o pantalón crema'},{s:['tenis'],l:'Tenis blancos'},{s:['cardigan','overshirt','chamarra'],l:'Cárdigan o capa suave',opt:1},{s:['bolsa','lentes'],l:'Tote o lentes',opt:1}]},
 {g:'h',st:'starboy',n:'Starboy',d:'Todo oscuro: chamarra de piel o bomber negra, playera, jeans y botas. Un detalle rojo o lentes y listo.',occ:['noche','casual','cita'],wx:['frio','templado'],slots:[{s:['chamarra','bomber'],c:'oscuros',l:'Chamarra de piel o bomber negra'},{s:['playera','tank'],l:'Playera negra o gris'},{s:['jeans','pantalon'],l:'Jeans o pantalón oscuro'},{s:['botas'],l:'Botas negras'},{s:['lentes','gorra'],l:'Lentes o gorra',opt:1}]},
 {n:'Total look tierra',d:'Marrón, camel y crema de pies a cabeza. La apuesta de la temporada.',occ:['casual','cita','oficina'],wx:['frio','templado'],slots:[{s:['sueter','hoodie','camisa','polo','mangalarga'],c:'tierra',l:'Suéter o camisa en tono tierra'},{s:['pantalon','jeans','cargo'],c:'tierra',l:'Pantalón en tono tierra'},{s:['botas','tenis','mocasin'],l:'Botines o tenis'},{s:['overshirt','chamarra','abrigo'],c:'tierra',l:'Capa tierra o crema',opt:1}]},
 {n:'Sastrería suave + sport',d:'Blazer relajado sobre playera, pantalón ancho y tenis limpios.',occ:['casual','cita','oficina','semi'],wx:['templado','frio'],slots:[{s:['blazer'],l:'Blazer'},{s:['playera','hoodie','polo','mangalarga'],l:'Playera lisa o hoodie'},{s:['pantalon','jogger','jeans'],l:'Pantalón ancho'},{s:['tenis'],l:'Tenis blancos'}]},
 {n:'Street oversize',d:'Volumen arriba, pantalón recto y tenis. Una gorra lo cierra.',occ:['casual','viaje'],wx:['templado','frio'],slots:[{s:['hoodie','playera','mangalarga'],l:'Hoodie o playera oversize'},{s:['jeans','cargo','jogger'],l:'Jeans, cargo o jogger'},{s:['tenis'],l:'Tenis'},{s:['gorra'],l:'Gorra',opt:1}]},
 {n:'Capas finas',d:'Playera, overshirt abierta y jeans. Funciona casi todo el año.',occ:['casual','cita','viaje'],wx:['templado','frio'],slots:[{s:['playera','polo','mangalarga'],l:'Playera'},{s:['overshirt','camisa','chamarra'],l:'Overshirt o camisa abierta'},{s:['jeans','pantalon','cargo'],l:'Jeans o pantalón'},{s:['tenis','botas'],l:'Tenis o botas'}]},
 {n:'Todo oscuro con textura',d:'Negro, marino y vino con un detalle en piel o punto. Para salir.',occ:['noche','cita'],wx:['frio','templado'],slots:[{s:['sueter','playera','camisa','mangalarga'],c:'oscuros',l:'Top oscuro'},{s:['pantalon','jeans'],c:'oscuros',l:'Pantalón oscuro'},{s:['botas','zapato','mocasin'],c:'oscuros',l:'Botas o zapatos oscuros'},{s:['chamarra','abrigo','blazer','bomber'],c:'oscuros',l:'Capa oscura',opt:1},{s:['reloj','cinturon'],l:'Reloj o cinturón',opt:1}]},
 {n:'Oficina relajada',d:'Camisa y pantalón de sastre con zapato limpio. Serio sin rigidez.',occ:['oficina','semi'],wx:['templado','frio','calor'],slots:[{s:['camisa','polo'],l:'Camisa o polo'},{s:['pantalon'],l:'Pantalón de sastre'},{s:['zapato','mocasin','botas'],l:'Zapato o mocasín'},{s:['cinturon','reloj'],l:'Cinturón o reloj',opt:1}]},
 {n:'Cita casual',d:'Camisa o polo, jeans oscuros y tenis blancos. Cuidado y sin esfuerzo.',occ:['cita','casual'],wx:['templado','calor'],slots:[{s:['camisa','polo'],l:'Camisa o polo'},{s:['jeans'],l:'Jeans oscuros'},{s:['tenis'],l:'Tenis blancos'},{s:['reloj','lentes'],l:'Reloj o lentes',opt:1}]},
 {n:'Viaje cómodo',d:'Hoodie, jogger y chamarra ligera. Cómodo en el avión y presentable al llegar.',occ:['viaje'],wx:['frio','templado'],slots:[{s:['hoodie','sueter'],l:'Hoodie o suéter'},{s:['jogger','jeans'],l:'Jogger o jeans'},{s:['tenis'],l:'Tenis'},{s:['chamarra','rompevientos','overshirt'],l:'Chamarra ligera',opt:1},{s:['bolsa','gorra'],l:'Mochila o gorra',opt:1}]},
 {n:'Calor fresco',d:'Camisa de lino abierta, short y sandalias o tenis ventilados.',occ:['casual','playa','viaje'],wx:['calor'],slots:[{s:['camisa','playera','polo'],l:'Camisa de lino o playera'},{s:['short'],l:'Short'},{s:['sandalia','tenis','chanclas'],l:'Sandalias o tenis'},{s:['lentes','gorra','sombrero'],l:'Lentes o gorra',opt:1}]},
 {n:'Día de playa',d:'Ligero, claro y fácil: short, playera y chanclas.',occ:['playa'],wx:['calor','templado'],slots:[{s:['playera','tank','camisa'],l:'Playera o camisa ligera'},{s:['short'],l:'Short'},{s:['chanclas','sandalia'],l:'Chanclas o sandalias'},{s:['lentes','sombrero','gorra'],l:'Lentes o gorra',opt:1}]},
 {n:'Entrenamiento',d:'Top transpirable, short o jogger y tenis de entrenamiento.',occ:['deportivo'],wx:['templado','calor','frio'],slots:[{s:['topdep','playera','tank'],l:GEN==='m'?'Top deportivo':'Playera deportiva'},{s:['short','jogger','leggings'],l:'Short, jogger o leggings'},{s:['running','tenis'],l:'Tenis de entrenamiento'},{s:['rompevientos','hoodie'],l:'Capa ligera',opt:1}]},
 {n:'Etiqueta clásica',d:'Camisa, pantalón y saco del mismo tono con zapato de vestir.',occ:['etiqueta','semi'],wx:['templado','frio','calor'],slots:[{s:['camisa'],l:'Camisa'},{s:['pantalon'],l:'Pantalón de vestir'},{s:['blazer'],l:'Saco o blazer'},{s:['zapato'],l:'Zapato de vestir'},{s:['corbata','reloj','cinturon'],l:'Corbata, reloj o cinturón',opt:1}]},
 {n:'Denim sobre denim',d:'Dos tonos distintos de mezclilla con una playera blanca en medio.',occ:['casual'],wx:['templado','frio'],slots:[{s:['chamarra'],l:'Chamarra de mezclilla'},{s:['jeans'],l:'Jeans'},{s:['playera'],l:'Playera blanca'},{s:['tenis','botas'],l:'Tenis o botas'}]},
 {n:'Sport retro',d:'Chamarra track o rompevientos con jogger y piezas limpias.',occ:['casual','viaje','deportivo'],wx:['templado','frio'],slots:[{s:['rompevientos','chamarra','bomber'],l:'Chamarra track o rompevientos'},{s:['jogger','pantalon','cargo'],l:'Jogger o pantalón'},{s:['playera','hoodie'],l:'Playera lisa'},{s:['tenis'],l:'Tenis'}]},
 {n:'Cárdigan clásico',d:'Cárdigan sobre camisa con pantalón y mocasín. Elegante y cálido.',occ:['oficina','semi','cita'],wx:['frio','templado'],slots:[{s:['cardigan','sueter'],l:'Cárdigan o suéter fino'},{s:['camisa','polo'],l:'Camisa o polo'},{s:['pantalon'],l:'Pantalón'},{s:['mocasin','zapato','botas'],l:'Mocasín o zapato'}]},
 {n:'Abrigo largo',d:'Abrigo largo sobre suéter, pantalón oscuro y botas. Bufanda si hace frío.',occ:['noche','cita','semi','oficina','etiqueta'],wx:['frio'],slots:[{s:['abrigo','trench'],l:'Abrigo largo'},{s:['sueter','cardigan','camisa'],l:'Suéter o camisa'},{s:['pantalon','jeans'],l:'Pantalón oscuro'},{s:['botas','zapato'],l:'Botas o zapatos'},{s:['bufanda'],l:'Bufanda',opt:1}]}
,
 {n:'Básico con carácter',d:'Jeans, playera o tirantes, chamarra de pana o mezclilla y tenis blancos. Simple, pero con intención.',occ:['casual','viaje'],wx:['templado','frio'],ref:'basico',slots:[{s:['playera','tank'],l:'Playera o tirantes'},{s:['jeans'],l:'Jeans'},{s:['chamarra','overshirt'],l:'Chamarra de pana o mezclilla'},{s:['tenis'],l:'Tenis blancos'}]},
 {n:'Total denim',d:'Dos tonos de mezclilla, de pies a cabeza, con una base clara.',occ:['casual','cita'],wx:['templado','frio'],ref:'denim',slots:[{s:['chamarra'],l:'Chamarra de mezclilla'},{s:['jeans','pantalon'],l:'Pantalón de mezclilla'},{s:['playera','camisa'],l:'Playera o camisa clara'},{s:['tenis','botas'],l:'Tenis o botas'}]},
 {n:'Mocasín statement',d:'Pantalón plomo, camisa lisa y mocasines de color como protagonista.',occ:['oficina','cita','semi','casual'],wx:['templado','calor'],ref:'mocasin',slots:[{s:['camisa','polo'],l:'Camisa o polo liso'},{s:['pantalon'],c:'neutros',l:'Pantalón gris plomo'},{s:['mocasin'],l:'Mocasines de color'},{s:['cinturon','reloj'],l:'Cinturón o reloj',opt:1}]},
 {n:'Sastrería de día',d:'Saco y pantalón de sastre con camisa abierta y tenis o mocasín.',occ:['oficina','semi','cita'],wx:['templado','frio','calor'],ref:'sastre',slots:[{s:['blazer'],l:'Saco'},{s:['pantalon'],l:'Pantalón de sastre'},{s:['camisa','polo','playera'],l:'Camisa o playera lisa'},{s:['mocasin','tenis','zapato'],l:'Mocasín, tenis o zapato'}]}
,
 {g:'m',n:'Vestido casual con tenis',d:'Vestido ligero, tenis blancos y una capa fina si refresca.',occ:['casual','viaje','cita'],wx:['templado','calor'],slots:[{s:['vestido'],l:'Vestido'},{s:['tenis'],l:'Tenis blancos'},{s:['chamarra','overshirt','cardigan'],l:'Chamarra de mezclilla o cárdigan',opt:1},{s:['bolsa','lentes'],l:'Bolsa o lentes',opt:1}]},
 {g:'m',n:'Vestido de noche',d:'Vestido oscuro con tacones o botas y un accesorio que se note.',occ:['noche','cita','etiqueta'],wx:['frio','templado','calor'],slots:[{s:['vestido'],l:'Vestido'},{s:['tacones','botas','zapato'],l:'Tacones o botas'},{s:['bolsa'],l:'Bolsa pequeña',opt:1},{s:['joyeria'],l:'Aretes o collar',opt:1}]},
 {g:'m',n:'Falda y botas',d:'Falda midi, top ajustado y botas. Una capa encima cuando baja la temperatura.',occ:['casual','cita','oficina'],wx:['frio','templado'],slots:[{s:['falda'],l:'Falda'},{s:['blusa','sueter','mangalarga','playera','crop'],l:'Blusa o suéter ajustado'},{s:['botas'],l:'Botas o botines'},{s:['chamarra','blazer','abrigo','trench'],l:'Chamarra o blazer',opt:1}]},
 {g:'m',n:'Blusa y sastre',d:'Blusa, pantalón de sastre y zapato limpio. Elegante sin esfuerzo.',occ:['oficina','semi','cita'],wx:['templado','frio','calor'],slots:[{s:['blusa','camisa'],l:'Blusa o camisa'},{s:['pantalon'],l:'Pantalón de sastre'},{s:['tacones','bailarinas','mocasin','zapato'],l:'Tacones, flats o mocasín'},{s:['blazer'],l:'Blazer',opt:1}]},
 {g:'m',n:'Crop y pantalón ancho',d:'Top corto con pantalón de pierna ancha: equilibrio de volumen y cintura marcada.',occ:['casual','noche','viaje'],wx:['templado','calor'],slots:[{s:['crop','playera','tank'],l:'Crop o playera corta'},{s:['jeans','pantalon','cargo'],l:'Pantalón ancho'},{s:['tenis','botas'],l:'Tenis o botas'},{s:['chamarra','bomber','overshirt'],l:'Chamarra',opt:1}]},
 {g:'m',n:'Jeans y blusa',d:'Jeans, blusa y tacones o flats. El clásico que siempre funciona.',occ:['cita','casual','noche'],wx:['templado','calor','frio'],slots:[{s:['blusa','crop','camisa'],l:'Blusa'},{s:['jeans'],l:'Jeans'},{s:['tacones','botas','bailarinas'],l:'Tacones, botas o flats'},{s:['chamarra','blazer'],l:'Chamarra o blazer',opt:1}]}
];
const FORMULAS=FORMULAS_ALL.filter(f=>!f.g||f.g===GEN);
function matchSlot(sl){
  const l=avail().filter(i=>sl.s.includes(i.sub));
  if(!l.length)return null;
  const tone=sl.c?TONES[sl.c]:null;
  l.sort((a,b)=>((tone&&tone.includes(b.color)?1:0)-(tone&&tone.includes(a.color)?1:0))||((S.neg[a.id]||0)-(S.neg[b.id]||0)));
  return l[0];
}
function fInfo(f){
  const m=f.slots.map(sl=>({sl,it:matchSlot(sl)}));
  const miss=m.filter(x=>!x.it&&!x.sl.opt).length;
  return {m,miss};
}
function formulasHtml(){
  const c=S.ctl;let L=FORMULAS.map((f,i)=>({f,i})).filter(x=>x.f.occ.includes(c.occ)&&x.f.wx.includes(c.weather));
  if(L.length<4)L=FORMULAS.map((f,i)=>({f,i})).filter(x=>x.f.occ.includes(c.occ));
  L=L.map(x=>Object.assign(x,fInfo(x.f))).sort((a,b)=>(a.miss-b.miss)||(((b.f.ref&&activeTraits().includes(b.f.ref))?1:0)-((a.f.ref&&activeTraits().includes(a.f.ref))?1:0)));
  const shown=S.fAll?L:L.slice(0,4);
  let h=`<div class="sec"><p class="lbl">Más ideas · ${OCC[c.occ].n}</p><p style="margin:0 0 14px;color:var(--mute);max-width:54ch">Fórmulas de look que funcionan ahora. Marco las piezas que ya tienes y las que te faltan.</p>`;
  h+=shown.map(({f,i,m,miss})=>`<article class="fm"><div class="fh"><b>${f.n}</b><span class="fs ${miss?'miss':'ok'}">${miss?`Te falta${miss>1?'n':''} ${miss}`:'Lo tienes completo'}</span></div><p class="fd">${f.d}</p>
  <div class="fpieces">${m.map(({sl,it})=>it?`<div class="fp">${sw(it)}<small>${esc(itemName(it))}</small></div>`:`<div class="fp none2"><div class="tile">+</div><small>${sl.opt?'Opcional: ':'Falta: '}${sl.l}</small></div>`).join('')}</div>
  ${miss?'':`<button class="mini" style="margin-top:12px" onclick="useFormula(${i})">Armar este look con mi ropa</button>`}</article>`).join('');
  if(L.length>4)h+=`<button class="btn ghost" onclick="S.fAll=!S.fAll;render()">${S.fAll?'Ver menos':`Ver ${L.length-4} fórmulas más`}</button>`;
  return h+'</div>';
}
function useFormula(i){
  const f=FORMULAS[i];const o={};const accs=[];
  f.slots.forEach(sl=>{const it=matchSlot(sl);if(!it)return;
    if(it.cat==='top'){if(!o.top)o.top=it;else if(!o.outer)o.outer=it}
    else if(it.cat==='bottom')o.bottom=it;else if(it.cat==='capa'){if(!o.outer)o.outer=it}
    else if(it.cat==='calzado')o.shoe=it;else if(it.cat==='vestido')o.vest=it;else if(it.cat==='accesorio')accs.push(it)});
  const r={o,acc:accs.slice(0,2),why:f.d,tr:trends(o,S.ctl),title:f.n,alt:[],key:'f'+i};
  S.results=[r].concat(S.results.filter(x=>!x.title));S.msg='ok';render();
  setTimeout(()=>{const e=document.querySelector('.look');e&&e.scrollIntoView({behavior:'smooth',block:'start'})},60);
}

/* ---------- qué te falta comprar (según tu clóset) ---------- */
function unlockers(){
  const map={};
  FORMULAS.forEach(f=>{const info=fInfo(f);const miss=info.m.filter(x=>!x.it&&!x.sl.opt);
    if(miss.length===1){const sl=miss[0].sl;const k=sl.s[0];(map[k]=map[k]||{sub:k,l:sl.l,fs:[]}).fs.push(f.n)}});
  return Object.values(map).sort((a,b)=>b.fs.length-a.fs.length).slice(0,4);
}
function holes(){
  const it=S.items,h=[];const has=f=>it.some(f);
  if(it.length<6)return h;
  const add=(t,why,sub,pre)=>h.push({t,why,sub,pre:pre||{}});
  if(!has(i=>i.cat==='capa'&&i.warm>=2))add('Una capa para el frío','No tienes chamarra ni abrigo que abrigue de verdad. Sin eso, los looks de frío se quedan incompletos.','abrigo',{color:'camel'});
  if(!has(i=>i.cat==='capa'&&i.warm===1))add('Una capa fina','Falta una overshirt o chamarra ligera para clima templado y para hacer capas, que es lo que se usa ahora.','overshirt',{color:'oliva'});
  if(!has(i=>i.cat==='calzado'&&i.form>=3))add('Zapatos de vestir','Para oficina, bodas o salidas elegantes no tienes calzado formal.','zapato',{color:'negro'});
  if(GEN==='m'&&!has(i=>i.cat==='vestido'))add('Un vestido versátil','Todavía no tienes vestidos. Uno negro o neutro sirve para el día y la noche con solo cambiar zapatos.','vestido',{color:'negro'});
  if(!has(i=>i.sub==='tenis'))add('Tenis limpios','No tienes tenis. Son la base de casi todos los looks casuales.','tenis',{color:'blanco'});
  if(!has(i=>i.sub==='blazer'))add('Un blazer','Sin blazer no puedes hacer la sastrería suave mezclada con sport, que es la tendencia de la temporada.','blazer',{color:'marino'});
  if(!has(i=>i.sub==='short'))add('Algo para el calor','No tienes shorts. Para los días de más de 25° te quedas sin opciones frescas.','short',{color:'beige'});
  const main=it.filter(i=>i.cat!=='accesorio'&&i.cat!=='calzado');
  if(!main.some(i=>EARTH.includes(i.color)&&i.color!=='denim'))add('Tonos tierra','Ninguna prenda en café, camel, taupe u oliva. Es la paleta que reemplaza al negro esta temporada.','pantalon',{color:'café',fit:2});
  const cnt={};main.forEach(i=>{cnt[i.color]=(cnt[i.color]||0)+1});
  const dom=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
  if(dom&&main.length>=8&&dom[1]/main.length>=.45)add(`Casi todo es ${dom[0]}`,`El ${Math.round(dom[1]/main.length*100)}% de tu ropa es ${dom[0]}. Una pieza de otro tono rompe la repetición y multiplica los looks.`,'sueter',{color:dom[0]==='negro'?'camel':'marino'});
  if(!has(i=>i.fit===2&&i.cat!=='accesorio'&&i.cat!=='calzado'))add('Corte amplio','Nada oversize ni de pierna ancha. El volumen contra una pieza ajustada es la silueta del año.','pantalon',{fit:2,color:'taupe'});
  if(it.filter(i=>i.cat==='accesorio').length<2)add('Accesorios','Tienes muy pocos. Un reloj o un cinturón hacen que el mismo look se vea terminado.','reloj',{color:'gris'});
  return h.slice(0,5);
}
function shopHtml(){
  let h=`<div class="sec"><p class="lbl">Qué te falta comprar</p>`;
  if(S.items.length<6){
    return h+`<div style="color:var(--mute);max-width:50ch">Sube al menos 6 prendas y reviso tu clóset: te digo qué piezas te faltan y cuáles te abren más looks.</div></div>`;
  }
  const U=unlockers();S.unl=U;const H=holes();S.holeList=H;
  if(U.length)h+=`<p style="margin:0 0 12px;color:var(--mute);max-width:54ch">Una sola pieza más y completas estos looks.</p><div class="gapgrid" style="margin-bottom:18px">${U.map((u,i)=>`<div class="gap"><div class="tile studio">${flat({cat:SUBS[u.sub].cat,color:'taupe'})}</div><div class="gb"><b>${SUBS[u.sub].s}</b><span class="gw">${u.l}</span><span class="gu">Te completa ${u.fs.length} look${u.fs.length>1?'s':''}: ${u.fs.join(', ')}.</span><div class="gbtn"><button class="mini" onclick="openEdit(null,S.unl[${i}].sub)">Ya la tengo</button></div></div></div>`).join('')}</div>`;
  if(H.length)h+=`<p class="lbl" style="margin-top:4px">Huecos en tu clóset</p><ul class="tn">${H.map((x,i)=>`<li><b>${x.t}</b><span>${x.why}</span><span><button class="mini" style="margin-top:6px" onclick="openEdit(null,S.holeList[${i}].sub,S.holeList[${i}].pre)">Ya la tengo, agregar</button></span></li>`).join('')}</ul>`;
  if(!U.length&&!H.length)h+=`<div style="color:var(--mute)">Tu clóset está bien armado para lo que tienes. Revisa la pestaña Ideas para piezas de tendencia.</div>`;
  h+=`<div style="margin-top:14px"><button class="btn ghost" onclick="go('ideas')">Ver más ideas para comprar</button></div></div>`;
  return h;
}

/* ---------- lo que te falta ---------- */
const GAPS=[
 {g:'h',sub:'sueter',color:'crema',fit:2,style:'softboy',name:'Suéter de punto crema',why:'La pieza softboy: punto suave y holgado sobre camisa o playera.',t:3},
 {g:'h',sub:'cardigan',color:'beige',fit:2,style:'softboy',name:'Cárdigan beige',why:'Capa suave que va abierta sobre una playera blanca.',t:3},
 {g:'h',sub:'cargo',color:'café',fit:2,style:'workwear',name:'Cargo café o canvas',why:'Pieza base del workwear: bolsas, corte amplio y tono tierra.',t:3},
 {g:'h',sub:'chamarra',color:'camel',fit:2,style:'workwear',name:'Chamarra de trabajo camel (chore coat)',why:'La capa del workwear: canvas o pana, abierta sobre playera lisa.',t:3},
 {g:'h',sub:'botas',color:'café',fit:1,style:'workwear',name:'Botas de trabajo café',why:'Cierran el look workwear con peso y textura.',t:3},
 {g:'h',sub:'chamarra',color:'negro',fit:1,style:'starboy',name:'Chamarra de piel negra',why:'La pieza Starboy: piel negra sobre playera y jeans oscuros.',t:3},
 {g:'h',sub:'camisa',color:'blanco',fit:1,style:'clasico',bas:1,name:'Camisa blanca',why:'La base para oficina, cita y eventos.',t:3},
 {g:'h',sub:'short',color:'beige',fit:1,style:'minimal',bas:1,name:'Short beige de corte recto',why:'Para calor, sobre la rodilla y sin apretar el muslo.',t:2},
 {g:'h',sub:'topdep',color:'negro',fit:1,style:'deportivo',bas:1,name:'Playera dry fit negra',why:'La base para entrenar: transpira y marca el hombro.',t:2},
 {g:'h',sub:'jogger',color:'negro',fit:1,style:'deportivo',bas:1,name:'Jogger negro recto',why:'Espacio en el muslo para entrenar o viajar.',t:2},
 {g:'h',sub:'running',color:'negro',fit:1,style:'deportivo',bas:1,name:'Tenis de entrenamiento negros',why:'Suela estable para clase y pesas.',t:2},
 {g:'h',sub:'lentes',color:'negro',fit:1,style:'starboy',name:'Lentes oscuros',why:'El remate Starboy: lentes negros con look oscuro.',t:2},
 {sub:'pantalon',color:'café',fit:2,style:'minimal',name:'Pantalón ancho chocolate',why:'El marrón reemplaza al negro y el corte ancho es la silueta de la temporada.',t:3},
 {sub:'blazer',color:'camel',fit:2,style:'elegante',name:'Blazer suelto camel',why:'Sastrería suave: se usa con playera o hoodie y sube cualquier look.',t:3},
 {sub:'overshirt',color:'oliva',fit:2,style:'street',name:'Overshirt oliva',why:'Capa fina que va abierta sobre una playera casi todo el año.',t:3},
 {sub:'sueter',color:'crema',fit:1,style:'minimal',name:'Suéter grueso crema',why:'Punto pesado en crema o taupe: la base del invierno.',t:2},
 {sub:'tenis',color:'blanco',fit:1,style:'minimal',name:'Tenis blancos minimalistas',why:'Suela baja y piel lisa: combinan con todo y dan contraste.',t:2},
 {sub:'chamarra',color:'negro',fit:2,style:'street',name:'Chamarra tipo track o nylon',why:'Vuelve el retro sport: nylon y cortes anchos con piezas limpias.',t:3},
 {sub:'playera',color:'blanco',fit:2,style:'street',name:'Playera oversize blanca',why:'Volumen arriba para equilibrar con un pantalón más ajustado.',t:2},
 {sub:'jeans',color:'denim',fit:2,style:'street',name:'Jeans anchos lavado medio',why:'Corte recto y amplio en lugar del skinny.',t:3},
 {sub:'botas',color:'café',fit:1,style:'clasico',name:'Botines chocolate',why:'Cierran un look de otoño-invierno y suben lo casual.',t:2},
 {sub:'camisa',color:'beige',fit:2,style:'minimal',name:'Camisa holgada beige',why:'Suelta, sola o como capa fina sobre una playera.',t:2},
 {sub:'pantalon',color:'taupe',fit:2,style:'elegante',name:'Pantalón de sastre taupe',why:'Tono tierra y pierna ancha para semi formal.',t:2},
 {sub:'hoodie',color:'gris',fit:2,style:'street',name:'Hoodie gris oversize',why:'Sudadera refinada para mezclar con sastrería.',t:2},
 {sub:'reloj',color:'gris',fit:1,style:'minimal',name:'Reloj minimalista',why:'Un solo accesorio limpio hace que el look se vea terminado.',t:1},
 {sub:'cinturon',color:'café',fit:1,style:'clasico',name:'Cinturón de piel café',why:'Amarra el look con zapatos del mismo tono.',t:1},
 {sub:'bufanda',color:'taupe',fit:1,style:'minimal',name:'Bufanda taupe',why:'Textura y color tierra para los días de frío.',t:1},
 {sub:'gorra',color:'negro',fit:1,style:'street',name:'Gorra negra lisa',why:'Remate street para looks casuales.',t:1},
 {sub:'cargo',color:'oliva',fit:2,style:'street',name:'Pantalón cargo oliva',why:'Bolsas y corte amplio: volumen y utilidad en tono tierra.',t:3},
 {sub:'mocasin',color:'café',fit:1,style:'clasico',name:'Mocasines café',why:'Suben un look semi formal sin llegar al zapato de vestir.',t:2},
 {sub:'cardigan',color:'taupe',fit:2,style:'minimal',name:'Cárdigan taupe',why:'Capa de punto sobre camisa: elegante y cálida.',t:2},
 {sub:'mocasin',color:'rojo',fit:1,style:'clasico',name:'Mocasines rojos',why:'Pieza statement: un calzado de color sobre una base limpia sube todo el look.',t:2,ref:'mocasin'},
 {sub:'chamarra',color:'café',fit:1,style:'street',name:'Chamarra de pana café',why:'Textura de pana sobre jeans y tirantes o playera, con tenis blancos.',t:2,ref:'basico'},
 {sub:'pantalon',color:'gris',fit:1,style:'minimal',name:'Pantalón gris plomo',why:'Neutro fresco y fácil de combinar para clima que cambia durante el día.',t:2,ref:'plomo'},
 {sub:'tank',color:'blanco',fit:1,style:'street',name:'Playera de tirantes blanca',why:'Base para capas: con chamarra encima y jeans funciona todo el año.',t:1,ref:'basico'},
 {sub:'pantalon',color:'negro',fit:2,style:'minimal',bas:1,name:'Pantalón ancho negro básico',why:'Pierna ancha y caída recta: el básico que va con todo y le da espacio a tus piernas.',t:3},
 {sub:'botas',color:'negro',fit:1,style:'street',name:'Botas negras',why:'Cierran un look con carácter y suben hasta lo más casual.',t:2},
 {sub:'zapato',color:'negro',fit:1,style:'clasico',name:'Zapatos derby negros',why:'Con pantalón ancho y una playera básica se ven modernos, no formales.',t:2},
 {sub:'bomber',color:'negro',fit:1,style:'street',name:'Bomber negro',why:'Chamarra cool y fácil: la capa que mejor se lleva con básicos.',t:3},
 {sub:'chamarra',color:'denim',fit:1,style:'street',name:'Chamarra de mezclilla',why:'Clásica y versátil, sobre playera blanca o gris.',t:2},
 {sub:'playera',color:'negro',fit:1,style:'minimal',bas:1,name:'Playera básica negra, corte regular',why:'Ajusta al hombro sin apretar: marca tu cuerpo atlético y combina con pantalón ancho.',t:2},
 {sub:'playera',color:'gris',fit:1,style:'minimal',bas:1,name:'Playera básica gris',why:'Básico neutro que alterna con blanco y negro.',t:1},
 {sub:'pantalon',color:'denim',fit:2,style:'street',name:'Pantalón de mezclilla a juego',why:'Para armar mezclilla total con tu chamarra, en un tono distinto.',t:2,ref:'denim'},
 {g:'m',sub:'vestido',color:'negro',fit:1,style:'elegante',name:'Vestido negro midi',why:'La base de los looks de noche, cita y evento: cambia con zapatos y accesorios.',t:3},
 {g:'m',sub:'falda',color:'camel',fit:1,style:'minimal',name:'Falda midi',why:'Con botas y suéter en invierno, con tenis y playera en calor.',t:3},
 {g:'m',sub:'tacones',color:'negro',fit:1,style:'elegante',name:'Tacones o sandalias de tacón negros',why:'Suben cualquier vestido o pantalón de sastre.',t:2},
 {g:'m',sub:'bailarinas',color:'beige',fit:1,style:'clasico',name:'Bailarinas o flats',why:'Elegantes y cómodas: el zapato que no cansa.',t:2},
 {g:'m',sub:'blusa',color:'blanco',fit:1,style:'clasico',name:'Blusa blanca de popelina',why:'Con jeans o con pantalón de sastre: un básico que no falla.',t:3},
 {g:'m',sub:'crop',color:'blanco',fit:1,style:'street',name:'Crop top básico',why:'Con pantalón ancho o falda de tiro alto marca la cintura.',t:2},
 {g:'m',sub:'bolsa',color:'café',fit:1,style:'clasico',name:'Bolsa estructurada',why:'Una bolsa buena termina el look y sirve con todo.',t:2},
 {g:'m',sub:'joyeria',color:'camel',fit:1,style:'minimal',name:'Aretes dorados',why:'Un detalle dorado sube hasta el look más simple.',t:1}];
const gk=g=>g.sub+'|'+g.color;
function colorOK(a,b){
  if(a===b)return true;
  const pair=(x,y)=>(a===x&&b===y)||(a===y&&b===x);
  if(pair('negro','café')||pair('negro','marino'))return false;
  if(COL[a][1]==='a'&&COL[b][1]==='a')return false;
  return true;
}
function compat(g){
  const cat=SUBS[g.sub].cat;
  return S.items.filter(i=>i.cat!==cat&&(cat==='accesorio'?i.cat!=='accesorio':i.cat!=='accesorio')&&colorOK(g.color,i.color));
}
function gaps(){
  const P=profile();
  return GAPS.filter(g=>(!g.g||g.g===GEN)&&(!g.ref||GEN==='h'||activeTraits().includes(g.ref))&&!S.hideGap.includes(gk(g))&&!S.items.some(i=>i.sub===g.sub&&i.color===g.color)).map(g=>{
    const n=S.items.filter(i=>i.sub===g.sub).length;
    const cp=compat(g);
    let s=g.t*1.2+(n===0?3:n===1?1.2:0);
    if(P.tot&&P.st[g.style])s+=P.st[g.style]/P.tot*3;
    if(P.toneSet.includes(g.color))s+=1.5;
    if(g.ref&&activeTraits().includes(g.ref))s+=2.5;
    s+=Math.min(cp.length,12)*.2;
    const me=S.me;if(g.g===GEN)s+=2.2;if(me.leg==='ancho'&&g.fit===2&&SUBS[g.sub].cat==='bottom')s+=1.5;if(me.likes.includes('zapatos')&&['botas','zapato','mocasin','tacones','bailarinas'].includes(g.sub))s+=1.2;if(me.likes.includes('chamarras')&&SUBS[g.sub].cat==='capa')s+=1;if(me.likes.includes('basicos')&&g.bas)s+=1;
    return {g,s,cp,n};
  }).sort((a,b)=>b.s-a.s).slice(0,6);
}
function ideasView(){return personaHtml()+knowHtml()+ideasViewBase()}
function ideasViewBase(){
  const P=profile();let h=buyAskHtml()+wishHtml()+careHtml()+dnaHtml(P);
  const G=gaps();S.gapList=G;
  h+=`<div class="sec"><p class="lbl">Te falta para verte actual</p>`;
  if(!S.items.length)h+=`<div class="empty" style="padding:6px 0 0">Sube algunas prendas y te digo qué pieza te desbloquea más combinaciones. Mientras tanto, estas son las piezas clave de la temporada.</div>`;
  else h+=`<p style="margin:0 0 14px;color:var(--mute);max-width:54ch">Piezas que no tienes y que, según tu estilo y las tendencias, más looks te abrirían. Si ya la tienes, agrégala al clóset.</p>`;
  h+=`<div class="gapgrid">${G.map(({g,cp,n},i)=>{
    const ex=cp.filter(x=>x.cat!==SUBS[g.sub].cat).sort((a,b)=>(COL[a.color][1]==='n'?0:1)-(COL[b.color][1]==='n'?0:1));
    const used=[];const seenCat=new Set();ex.forEach(x=>{if(used.length<2&&!seenCat.has(x.cat)){seenCat.add(x.cat);used.push(x)}});
    const fake={cat:SUBS[g.sub].cat,color:g.color};
    return `<div class="gap"><div class="tile studio">${flat(fake)}</div><div class="gb"><b>${g.name}</b><span class="gw">${g.why}</span>${S.me.brands.length?`<span class="gu">Búscala en ${S.me.brands.map(esc).join(', ')}.</span>`:''}
    <span class="gu">${cp.length?`Combina con ${cp.length} prendas tuyas${used.length?`, por ejemplo ${used.map(x=>esc(itemName(x))).join(' y ')}`:''}.`:'Todavía no tengo prendas tuyas para combinarla.'}</span>
    <div class="gbtn"><button class="mini" onclick="addGap(${i})">Ya la tengo</button><button class="mini" onclick="hideGapIdx(${i})">No me interesa</button></div></div></div>`}).join('')}</div></div>`;
  h+=trendNowHtml();
  return h;
}
function addGap(i){const g=S.gapList[i].g;openEdit(null,g.sub,{color:g.color,fit:g.fit,style:g.style,name:g.name})}
function hideGapIdx(i){S.hideGap.push(gk(S.gapList[i].g));save();render()}

