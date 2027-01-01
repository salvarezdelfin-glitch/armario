/* ---------- agregar / editar prenda ---------- */
let E=null;
function openEdit(id,sub,pre){
  const i=id?byId(id):null;
  const sb=sub&&SUBS[sub]?sub:'playera';
  E=i?{...i,img:imgOf(i),mode:'cut',tol:2}:Object.assign({id:uid(),name:'',sub:sb,cat:SUBS[sb].cat,color:'negro',warm:SUBS[sb].w,form:SUBS[sb].f,style:'',fit:1,img:'',cut:false,price:'',wears:[],away:false,added:today(),mode:'cut',tol:2},pre||{});
  E._new=!i;if(E._new)warmClip();else{if(!E.stys||!E.stys.length)E.stys=guessStyles(E);if(!E.uses||!E.uses.length)E.uses=guessUses(E)}drawEdit();
}
function eTog(k,v){cap();const l=E[k]||[];E[k]=l.includes(v)?l.filter(x=>x!==v):l.concat(v);E._attr=1;drawEdit()}
function multiS(opts,k){return `<div class="chips">${opts.map(([v,n])=>`<button class="chip ${(E[k]||[]).includes(v)?'on':''}" aria-pressed="${(E[k]||[]).includes(v)}" onclick="eTog('${k}','${v}')">${n}</button>`).join('')}</div>`}
function drawEdit(){
  const sc=E._shown===E.id?$('#sheet').scrollTop:0;E._shown=E.id;
  const acc=E.cat==='accesorio';
  const stt=E._busy?'Quitando el fondo…':E._msg?esc(E._msg):E.img?(E.cut?'Así se verá colgada en tu clóset.':'Foto original.'):'Toma una foto y la recorto para colgarla en tu clóset.';
  openSheet(`<h2>${E._new?'Nueva prenda':'Editar prenda'}</h2>
  <div class="prevbox">${cell(E,true)}<div class="stt">${stt}</div></div>
  ${E._new&&E.img?detCard():''}
  <div class="row2"><button class="btn ghost sm" onclick="$('#cam').click()">Tomar foto</button><button class="btn ghost sm" onclick="$('#gal').click()">Elegir de galería</button>${E._new&&!E.img?'<button class="btn ghost sm" onclick="multi.click()">Varias fotos</button><button class="btn ghost sm" onclick="$(\'#split\').click()">Varias en 1 foto</button>':''}${E.img?'<button class="btn ghost sm" style="flex:0 0 auto" onclick="E.img=\'\';E.cut=false;E._src=null;E._msg=\'\';drawEdit()">Quitar foto</button>':''}</div>
  <input type="file" accept="image/*" capture="environment" id="cam" hidden><input type="file" accept="image/*" id="gal" hidden><input type="file" accept="image/*" id="multi" multiple hidden><input type="file" accept="image/*" id="split" hidden onchange="splitPhoto(this.files[0]);this.value=''">
  ${E._src?`<label class="f">Fondo</label><div class="chips"><button class="chip ${E.mode!=='orig'?'on':''}" onclick="setMode('cut')">Quitar fondo</button><button class="chip ${E.mode==='orig'?'on':''}" onclick="setMode('orig')">Foto original</button></div>
  ${E.mode!=='orig'?`<div class="chips" style="margin-top:8px">${['Menos','Normal','Más'].map((l,n)=>`<button class="chip ${E.tol===n+1?'on':''}" onclick="setTol(${n+1})">${l} recorte</button>`).join('')}</div><div class="hint">Funciona mejor con la prenda sobre un fondo liso, como una cama o una pared, de color distinto a la prenda.</div>`:''}`:''}
  <label class="f">Tipo de prenda</label><select id="cat">${vGroups().map(g=>`<optgroup label="${g.n}">${Object.entries(SUBS).filter(([k,v])=>v.cat===g.cat&&(subOK(k,v)||k===E.sub)).map(([k,v])=>`<option value="${k}" ${E.sub===k?'selected':''}>${v.n}</option>`).join('')}</optgroup>`).join('')}</select>
  <label class="f">Nombre</label><input type="text" id="nm" value="${esc(E.name)}" placeholder="Ej. Camisa de lino, jeans rectos">
  <label class="f">Color · ${esc(E.color)}</label><div class="colors">${Object.entries(COL).map(([k,v])=>`<button class="dot ${E.color===k?'on':''}" title="${k}" aria-label="${k}" style="background:${v[0]}" onclick="cap();E.color='${k}';E._userColor=1;drawEdit()"></button>`).join('')}</div>
  ${canPat(E.sub)?`<label class="f">Estampado${E.pat?'':' · liso'}</label>${segS(Object.entries(PATN),E.pat,'pat')}`:''}
  <label class="f">${acc?'Clima':'Qué tan abrigadora es'}</label>${seg([1,2,3].map(n=>[n,(acc?WARM_ACC:WARM)[n]]),E.warm,'warm')}
  <label class="f">Formalidad</label>${seg(FORM.map((l,n)=>[n,l]),E.form,'form')}
  <label class="f">Tela</label><div class="chips">${Object.entries(FAB).map(([k,v])=>`<button class="chip ${E.fab===k?'on':''}" onclick="cap();E.fab=E.fab==='${k}'?'':'${k}';E._attr=1;drawEdit()">${v[0]}</button>`).join('')}</div>
  <label class="f">Estilos que puede cubrir</label>${multiS(Object.entries(STY),'stys')}
  <label class="f">Para qué la usas</label>${multiS(Object.entries(OCC).map(([k,v])=>[k,v.n]),'uses')}
  ${acc?'':`<label class="f">Corte</label>${seg(FIT.map((l,n)=>[n,l]),E.fit,'fit')}`}
  <div style="height:22px"></div>
  <label class="f">¿Cuántas iguales tienes?</label>${seg([1,2,3,4,5,6].map(n=>[n,'×'+n]),E.qty||1,'qty')}
  <label class="f">Precio (opcional)</label><input type="text" inputmode="decimal" id="pr" value="${E.price||''}" placeholder="Ej. 899">
  <label class="f">Disponibilidad</label><div class="chips"><button class="chip ${E.away?'on':''}" onclick="cap();E.away=!E.away;drawEdit()">En lavandería o no disponible</button></div>
  ${backHtml()}
  ${!E._new&&IMG['o_'+E.id]&&!E._restored?'<div style="margin-top:10px"><button class="mini" onclick="undoClean()">Regresar a la foto anterior</button></div>':''}
  ${E._new?'':`<div class="row2" style="margin-top:10px"><button class="btn ghost sm" onclick="openReview('${E.id}')">Leer etiqueta y confirmar</button>${E.cut?`<button class="btn ghost sm" onclick="openTry({${SUBS[E.sub].cat==='calzado'?'shoe':SUBS[E.sub].cat==='bottom'?'bottom':SUBS[E.sub].cat==='capa'?'outer':SUBS[E.sub].cat==='vestido'?'vest':'top'}:{id:'${E.id}'}})">Probármela</button>`:''}</div>`}
  ${usageLine(E)}${E._new?'':'<div style="margin-top:10px"><button class="mini" onclick="wearE()">Me la puse hoy</button></div>'}
  <div style="height:16px"></div>
  <button class="btn" onclick="saveItem()">Guardar prenda</button>
  ${E._new?'':`<div style="height:10px"></div><button class="btn ghost" onclick="useItem()">Armar outfit con esta prenda</button><div style="height:10px"></div><button class="btn danger" onclick="delItem()">Eliminar prenda</button>`}
  <div style="height:10px"></div><button class="btn ghost" onclick="closeSheet()">Cancelar</button>`);
  $('#sheet').scrollTop=sc;
  $('#cat').onchange=e=>{cap();E._userSub=true;E.sub=e.target.value;E._det={sub:E.sub,src:'tú'};E.cat=SUBS[E.sub].cat;if(E._new){E.warm=SUBS[E.sub].w;E.form=SUBS[E.sub].f}drawEdit()};
  const onFile=async e=>{const f=e.target.files[0];if(!f)return;cap();
    try{const im=await loadImg(f);E._src=scaled(im,900);E.mode='cut';E.tol=2;processPhoto()}catch(err){E._msg='No pude abrir esa foto. Prueba con otra.';drawEdit()}};
  $('#cam').onchange=onFile;$('#gal').onchange=onFile;$('#multi').onchange=e=>{const fl=[...e.target.files];e.target.value='';batchAdd(fl)};
}
function seg(opts,cur,field){return `<div class="chips">${opts.map(([k,l])=>`<button class="chip ${k===cur?'on':''}" onclick="cap();E.${field}=${k};drawEdit()">${l}</button>`).join('')}</div>`}
function segS(opts,cur,field){return `<div class="chips">${opts.map(([k,l])=>`<button class="chip ${k===cur?'on':''}" onclick="cap();E.${field}=(E.${field}==='${k}'?'':'${k}');drawEdit()">${l}</button>`).join('')}</div>`}
function setMode(m){cap();E.mode=m;processPhoto()}
function setTol(n){cap();E.tol=n;processPhoto()}

