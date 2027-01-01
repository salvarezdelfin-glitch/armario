
/* ---------- analizar mi cuerpo con una foto (MediaPipe, todo en tu dispositivo; la foto no se guarda ni se sube) ---------- */
var POSEP=null,SCAN=null;
const MPV='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
function poseLoad(){
  if(!POSEP)POSEP=(async()=>{const V=await import(MPV+'/vision_bundle.mjs');const fsr=await V.FilesetResolver.forVisionTasks(MPV+'/wasm');
    return V.PoseLandmarker.createFromOptions(fsr,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task'},runningMode:'IMAGE',numPoses:1,outputSegmentationMasks:true})})().catch(e=>{POSEP=null;throw e});
  return POSEP;
}
const SHAPES={
 v:['Triángulo invertido (en V)',['Pantalón recto o amplio que equilibre tus hombros.','Cuello en V, camisa abierta o manga raglán; evita hombreras y rayas horizontales en el pecho.']],
 trapecio:['Trapecio (atlético)',['Casi todo te queda: busca cortes que sigan tu forma sin apretar.','Playera regular por dentro con pantalón recto marca la proporción.']],
 recto:['Rectángulo',['Capas y texturas arriba dan volumen a hombros y pecho.','Chamarras estructuradas y rayas horizontales en el pecho te suman.']],
 triangulo:['Triángulo',['Color claro o estampado arriba y oscuro abajo.','Chamarras con hombro armado; pantalón recto sin bolsas voluminosas.']],
 ovalo:['Óvalo',['Capas abiertas en tono oscuro sobre base lisa crean una línea vertical.','Pantalón de tiro medio, recto; evita lo muy ceñido.']],
 reloj:['Reloj de arena',['Marca la cintura: prendas entalladas, cinturón o fajado.','Evita cortes rectos muy holgados que esconden tu forma.']]};
/* mide la silueta a partir de los puntos del cuerpo y la máscara de la persona */
function measureBody(lm,mask,w,h){
  const P=i=>({x:lm[i].x*w,y:lm[i].y*h,v:lm[i].visibility});
  const sl=P(11),sr=P(12),hl=P(23),hr=P(24),al=P(27),ar=P(28),nose=P(0),wl=P(15),wr=P(16),kl=P(25),kr=P(26);
  if([sl,sr,hl,hr].some(p=>p.v<.5))return {err:'No veo bien tus hombros y cadera. Toma la foto de frente y con más luz.'};
  if([al,ar].some(p=>p.v<.4||p.y>h*.995))return {err:'Necesito verte completo, hasta los pies.'};
  const sy=(sl.y+sr.y)/2,hy=(hl.y+hr.y)/2,torso=hy-sy,cx=(sl.x+sr.x+hl.x+hr.x)/4,sw=Math.abs(sl.x-sr.x);
  if(sw<torso*.42)return {err:'Parece que estás de lado. Ponte de frente a la cámara.'};
  const on=(x,y)=>mask[y*w+x]>.5;
  const runAt=(y,x0)=>{y=Math.round(y);let x=Math.round(x0);if(y<0||y>=h||x<0||x>=w||!on(x,y))return null;let a=x,b=x;while(a>0&&on(a-1,y))a--;while(b<w-1&&on(b+1,y))b++;return {a,b,y,n:b-a+1}};
  const band=(from,to,fn)=>{let best=null;for(let y=from;y<=to;y+=2){const r=runAt(y,cx);if(r&&(!best||fn(r.n,best.n)))best=r}return best};
  const sh=band(sy+torso*.02,sy+torso*.14,(a,b)=>a>b),waist=band(sy+torso*.55,sy+torso*.82,(a,b)=>a<b),hip=band(hy-torso*.08,hy+torso*.14,(a,b)=>a>b);
  if(!sh||!waist||!hip)return {err:'No pude separar tu silueta. Usa un fondo liso, de color distinto a tu piel y tu ropa.'};
  if([wl,wr].some(p=>p.v>.5&&p.y>sy+torso*.5&&p.x>hip.a&&p.x<hip.b))return {err:'Separa un poco los brazos del cuerpo y vuelve a tomar la foto.'};
  const ty=hy+((kl.y+kr.y)/2-hy)*.4;const th=[[hl,kl],[hr,kr]].map(([a,b])=>runAt(ty,a.x+(b.x-a.x)*.4)).filter(Boolean);
  const thigh=th.length?th.reduce((s,r)=>s+(r.n>hip.n*.7?r.n/2:r.n),0)/th.length:0;
  const leg=((al.y+ar.y)/2-hy)/((al.y+ar.y)/2-nose.y);
  return {sh,waist,hip,thy:Math.round(ty),SH:sh.n/hip.n,WH:waist.n/hip.n,WS:waist.n/sh.n,TH:thigh/hip.n,leg};
}
function bodyShape(m){
  if(GEN==='m'&&m.SH>.92&&m.SH<1.14&&m.WH<.76)return 'reloj';
  if(m.WH>1.02)return 'ovalo';
  if(m.SH>=1.36&&m.WS<=.72)return 'v';
  if(m.SH>=1.2&&m.WS<=.8)return 'trapecio';
  if(m.SH<1.08)return 'triangulo';
  return 'recto';
}
function siluHtml(mask,w,h,m){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);
  for(let i=0;i<w*h;i++){const o=i*4;d.data[o]=d.data[o+1]=d.data[o+2]=150;d.data[o+3]=mask[i]>.5?255:0}g.putImageData(d,0,0);
  g.strokeStyle='#ff5a2c';g.lineWidth=Math.max(3,h/160);for(const r of [m.sh,m.waist,m.hip]){g.beginPath();g.moveTo(r.a,r.y);g.lineTo(r.b,r.y);g.stroke()}
  return c.toDataURL();
}
async function scanBody(f){
  if(!f)return;bodyCap();SCAN={busy:1};drawBody();
  try{
    const P=await poseLoad();const src=scaled(await loadImg(f),720);const res=P.detect(src);
    const lm=res.landmarks&&res.landmarks[0],sm=res.segmentationMasks&&res.segmentationMasks[0];
    if(!lm||!sm){SCAN={err:'No encontré a una persona de cuerpo completo en la foto.'}}
    else{const w=sm.width,h=sm.height,mask=Float32Array.from(sm.getAsFloat32Array());const m=measureBody(lm,mask,w,h);
      if(m.err)SCAN={err:m.err};else{const k=bodyShape(m);SCAN={k,img:siluHtml(mask,w,h,m)};
        BD.shape=k;BD.ratios={SH:+m.SH.toFixed(2),WS:+m.WS.toFixed(2),TH:+m.TH.toFixed(2),leg:+m.leg.toFixed(2)};
        const add=(t,on)=>{BD.build=(BD.build||[]).filter(x=>x!==t);if(on)BD.build.push(t)};
        add('Hombros anchos',m.SH>=1.3);add('Piernas anchas',m.TH>=.56)}}
    if(res.close)res.close();
  }catch(e){console.warn(e);SCAN={err:'No pude analizar la foto. Revisa tu internet (la primera vez descarga el analizador) e intenta de nuevo.'}}
  if($('#scanbox'))drawBody();
}
function scanHtml(){
  const k=BD.shape,r=BD.ratios,s=SCAN||{};
  return `<div id="scanbox" class="dna" style="margin:12px 0"><b>Analízame con una foto</b>
  <div class="hint" style="margin:6px 0">De frente, cuerpo completo, en boxers o shorts, brazos un poco separados, fondo liso, celular a la altura de la cintura. La foto se analiza en este dispositivo y no se guarda ni se sube; solo guardo las proporciones.</div>
  <div class="row2"><button class="btn sm" onclick="$('#bsc').click()">Tomar foto</button><button class="btn ghost sm" onclick="$('#bsg').click()">De galería</button></div>
  <input type="file" accept="image/*" capture="environment" id="bsc" hidden onchange="scanBody(this.files[0]);this.value=''"><input type="file" accept="image/*" id="bsg" hidden onchange="scanBody(this.files[0]);this.value=''">
  ${s.busy?'<div class="hint">Analizando… la primera vez tarda un poco.</div>':''}${s.err?`<div class="hint" style="color:var(--acc,#ff5a2c)">${s.err}</div>`:''}${s.img?`<img class="silu" src="${s.img}" alt="Tu silueta con las medidas de hombros, cintura y cadera">`:''}
  ${k&&SHAPES[k]?`<label class="f">Tu tipo de cuerpo: ${SHAPES[k][0]}</label><ul class="tips">${SHAPES[k][1].map(t=>`<li>${t}</li>`).join('')}${r&&r.leg<.52?'<li>Torso largo respecto a las piernas: tiro medio o alto y chamarras cortas.</li>':''}</ul><div class="hint">Hombros/cadera ${r?r.SH:''} · cintura/hombros ${r?r.WS:''}. Es una estimación de proporciones (no mide peso ni grasa); si algo no cuadra, corrígelo abajo.</div>`:''}</div>`;
}
function knowHtml(){
  const b=S.body,k=b&&b.shape&&SHAPES[b.shape],se=b&&SEASONS[seasonOf(b)];
  return `<div class="sec"><p class="lbl">Conóceme</p><div class="dna">${k||se?`${k?`<div><b>${k[0]}</b></div>`:''}${se?`<div class="hint">${se.n}</div>`:''}`:'<div class="hint" style="margin:0">Analizo tu tipo de cuerpo y tus colores para armar looks que te favorezcan.</div>'}<button class="btn" style="margin-top:10px" onclick="openBody()">${k?'Ver o actualizar mi perfil':'Analizarme'}</button></div></div>`;
}
