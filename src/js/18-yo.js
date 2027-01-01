
/* ---------- mi maniquí: tu foto con la ropa encima (la foto se queda en este dispositivo) ---------- */
var MEK='me_avatar',TRY_ON={},TSEL=null;
const meGet=()=>{try{return IMG[MEK]?JSON.parse(IMG[MEK]):null}catch(e){return null}};
async function setMe(f){
  if(!f)return;openSheet('<h2>Mi maniquí</h2><p class="hint">Preparando tu foto… la primera vez tarda un poco.</p>');
  try{
    const P=await poseLoad(),src=scaled(await loadImg(f),900),res=P.detect(src),lm=res.landmarks&&res.landmarks[0],sm=res.segmentationMasks&&res.segmentationMasks[0];
    if(!lm||!sm||[11,12,23,24,27,28].some(k=>lm[k].visibility<.4))return meError('Necesito verte completo y de frente, de la cabeza a los pies.');
    const w=sm.width,h=sm.height,mk=Float32Array.from(sm.getAsFloat32Array());
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(src,0,0,w,h);const d=g.getImageData(0,0,w,h);
    let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=Math.max(0,Math.min(1,(mk[i]-.25)*2));d.data[i*4+3]=a*255;if(a>.5){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    g.putImageData(d,0,0);const pad=Math.round((y1-y0)*.04),cx=Math.max(0,x0-pad*3),cy=Math.max(0,y0-pad),cw=Math.min(w,x1+pad*3)-cx,ch=Math.min(h,y1+pad)-cy;
    const o=document.createElement('canvas');o.width=cw;o.height=ch;o.getContext('2d').drawImage(c,cx,cy,cw,ch,0,0,cw,ch);
    const pt=k=>[(lm[k].x*w-cx)/cw,(lm[k].y*h-cy)/ch];
    putImg(MEK,JSON.stringify({img:encode(o,800),r:cw/ch,sl:pt(11),sr:pt(12),hl:pt(23),hr:pt(24),kl:pt(25),kr:pt(26),al:pt(27),ar:pt(28)}));
    if(res.close)res.close();openTry();
  }catch(e){console.warn(e);meError('No pude preparar la foto. Revisa tu internet e intenta con otra.')}
}
function meError(m){openSheet(`<h2>Mi maniquí</h2><p class="hint">${m}</p><button class="btn" onclick="$('#mef').click()">Elegir otra foto</button>${meInput()}<button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cerrar</button>`)}
const meInput=()=>'<input type="file" accept="image/*" id="mef" hidden onchange="setMe(this.files[0])">';
function delMe(){delete IMG[MEK];idbDel(MEK);closeSheet();render();toast('Borré tu foto')}
/* dónde cae cada prenda, en fracciones de la foto */
function place(m,p){
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],s=mid(m.sl,m.sr),hp=mid(m.hl,m.hr),k=mid(m.kl,m.kr),a=mid(m.al,m.ar),T=hp[1]-s[1],SW=Math.abs(m.sl[0]-m.sr[0]),HW=Math.abs(m.hl[0]-m.hr[0]),AW=Math.abs(m.al[0]-m.ar[0]);
  const sub=p.sub,cat=p.cat;let cx=s[0],top,h,w;
  if(cat==='calzado'){cx=a[0];w=Math.max(AW+SW*.55,SW*1.15);top=a[1]-T*(sub==='botas'?.28:.14);h=T*(sub==='botas'?.55:.42)}
  else if(cat==='bottom'){cx=hp[0];top=hp[1]-T*.18;const end=sub==='short'||sub==='falda'?k[1]:a[1]+T*.04;h=end-top;w=Math.max(HW*2.2,SW*1.15)}
  else if(cat==='vestido'){top=s[1]-T*.14;h=k[1]-top;w=SW*1.7}
  else{const long=['hoodie','sudadera','sueter','cardigan','mangalarga','camisa','chamarra','bomber','overshirt','abrigo','blazer','trench'].includes(sub),hood=sub==='hoodie'?.3:.15;
    top=s[1]-T*hood;const end=['abrigo','trench'].includes(sub)?k[1]:hp[1]+T*.1;h=end-top;w=SW*(long?2.25:sub==='tank'?1.35:1.85)}
  const j=(S.fitAdj||{})[p.id]||{s:1,y:0};w*=j.s;h*=j.s;top+=j.y*T;
  return {l:cx-w/2,t:top,w,h};
}
function avatarHtml(o,sel){
  const m=meGet();if(!m)return '';const ord=[['bottom',1],['vest',2],['top',3],['outer',4],['shoe',5]];
  const imgs=ord.map(([k,z])=>{const p=o[k];if(!p||!p.cut||!imgOf(p))return '';const r=place(m,p);return `<img src="${imgOf(p)}" alt="${esc(itemName(p))}" class="${sel===p.id?'sel':''}${k==='shoe'?' fit':''}" style="left:${r.l*100}%;top:${r.t*100}%;width:${r.w*100}%;height:${r.h*100}%;z-index:${z}">`}).join('');
  return `<div class="avatar" style="aspect-ratio:${m.r}"><img class="me" src="${m.img}" alt="Tú">${imgs}</div>`;
}
const slotOf=p=>p.cat==='bottom'?'bottom':p.cat==='calzado'?'shoe':p.cat==='vestido'?'vest':p.cat==='capa'?'outer':'top';
function openTry(o){
  if(o){TRY_ON={};for(const k of ['top','bottom','shoe','outer','vest'])if(o[k]&&!o[k].virtual)TRY_ON[k]=o[k].id;TSEL=null}
  if(!meGet()){openSheet(`<h2>Mi maniquí</h2><p class="hint">Sube una foto tuya de frente, de cuerpo completo, con ropa pegada (por ejemplo shorts y playera sin mangas), brazos un poco separados y fondo liso. Con ella te pruebo la ropa. Se guarda solo en este dispositivo: no se sube.</p><button class="btn" onclick="$('#mef').click()">Elegir mi foto</button>${meInput()}<button class="btn ghost" style="margin-top:8px" onclick="closeSheet()">Cerrar</button>`);return}
  drawTryOn();
}
function tryWear(id){const p=byId(id);if(!p)return;const k=slotOf(p);if(TRY_ON[k]===id){delete TRY_ON[k];TSEL=null}else{TRY_ON[k]=id;TSEL=id;if(k==='vest'){delete TRY_ON.top;delete TRY_ON.bottom}else if(k==='top'||k==='bottom')delete TRY_ON.vest}drawTryOn()}
function adj(ds,dy){if(!TSEL)return;S.fitAdj=S.fitAdj||{};const j=S.fitAdj[TSEL]||{s:1,y:0};S.fitAdj[TSEL]={s:Math.max(.5,Math.min(1.8,+(j.s+ds).toFixed(2))),y:Math.max(-.6,Math.min(.6,+(j.y+dy).toFixed(2)))};save();drawTryOn()}
function drawTryOn(){
  const o={};for(const k in TRY_ON){const p=byId(TRY_ON[k]);if(p)o[k]=p}
  const sc=$('#sheet').scrollTop,keep=[...document.querySelectorAll('#sheet .strip')].map(e=>e.scrollLeft);
  const rows=[['top','Arriba'],['capa','Capas'],['bottom','Abajo'],['calzado','Calzado'],['vestido','Vestidos']].map(([c,n])=>{const l=S.items.filter(i=>i.cat===c&&i.cut&&imgOf(i));return l.length?`<label class="f">${n}</label><div class="strip">${l.map(i=>`<button class="${Object.values(TRY_ON).includes(i.id)?'on':''}" onclick="tryWear('${i.id}')" aria-label="${esc(itemName(i))}"><img src="${imgOf(i)}" alt=""></button>`).join('')}</div>`:''}).join('');
  openSheet(`<h2>Pruébatelo</h2>${avatarHtml(o,TSEL)}
  ${TSEL&&byId(TSEL)?`<div class="hint">Ajusta ${esc(itemName(byId(TSEL)))}:</div><div class="chips"><button class="chip" onclick="adj(.06,0)">Más grande</button><button class="chip" onclick="adj(-.06,0)">Más chica</button><button class="chip" onclick="adj(0,-.04)">Subir</button><button class="chip" onclick="adj(0,.04)">Bajar</button></div>`:'<div class="hint">Toca una prenda para ponértela. Vuelve a tocarla para quitarla.</div>'}
  ${rows}
  <div style="height:16px"></div><div class="row2"><button class="btn ghost sm" onclick="$('#mef').click()">Cambiar mi foto</button><button class="btn ghost sm" onclick="delMe()">Borrar mi foto</button></div>${meInput()}<button class="btn ghost" style="margin-top:8px" onclick="closeSheet();render()">Cerrar</button>`);
  $('#sheet').scrollTop=sc;document.querySelectorAll('#sheet .strip').forEach((e,i)=>e.scrollLeft=keep[i]||0);
}
