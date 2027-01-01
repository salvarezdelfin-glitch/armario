
/* ---------- quitar fondo con un modelo de imagen (U2Net pequeño, corre en tu dispositivo) ---------- */
var SEGP=null;
const TJS='https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm';
function segLoad(){
  if(!SEGP)SEGP=(async()=>{const T=await import(TJS);const m=await T.AutoModel.from_pretrained('BritishWerewolf/U-2-Netp',{dtype:'fp32',device:'wasm'});return {T,m}})().catch(e=>{SEGP=null;throw e});
  return SEGP;
}
/* máscara 0-255 del tamaño de la imagen: qué pixeles son la prenda */
async function segMask(src){
  const C=await Promise.race([segLoad(),sleep(30000).then(()=>{throw new Error('lento')})]);
  const N=320,s=document.createElement('canvas');s.width=s.height=N;const sg=s.getContext('2d',{willReadFrequently:true});sg.fillStyle='#fff';sg.fillRect(0,0,N,N);sg.drawImage(src,0,0,N,N);
  const a=sg.getImageData(0,0,N,N).data,x=new Float32Array(3*N*N),mean=[.485,.456,.406],std=[.229,.224,.225];
  for(let i=0;i<N*N;i++)for(let k=0;k<3;k++)x[k*N*N+i]=(a[i*4+k]/255-mean[k])/std[k];
  const out=await C.m({[C.m.sessions.model.inputNames[0]]:new C.T.Tensor('float32',x,[1,3,N,N])});
  const v=Object.values(out)[0].data;let mn=1e9,mx=-1e9;for(let i=0;i<N*N;i++){if(v[i]<mn)mn=v[i];if(v[i]>mx)mx=v[i]}
  const d=sg.createImageData(N,N);for(let i=0;i<N*N;i++)d.data[i*4+3]=255*(v[i]-mn)/(mx-mn||1);sg.clearRect(0,0,N,N);sg.putImageData(d,0,0);
  const b=document.createElement('canvas');b.width=src.width;b.height=src.height;const bg=b.getContext('2d',{willReadFrequently:true});bg.drawImage(s,0,0,b.width,b.height);
  const p=bg.getImageData(0,0,b.width,b.height).data,mask=new Uint8Array(b.width*b.height);for(let i=0;i<mask.length;i++)mask[i]=p[i*4+3];
  return mask;
}
/* recorta con el modelo; si no se puede (sin internet la primera vez), usa el método por color */
async function smartCut(src,level){
  let mask=null;try{mask=await segMask(src)}catch(e){console.warn(e)}
  let r=null;if(mask){SHAPE=null;r=cutout(src,level,mask)}
  if(!r){SHAPE=null;r=cutout(src,level)}
  return r;
}

/* ---------- versiones de foto entre dispositivos ---------- */
var IVK=KEY+'_iv';
const ivSeen=()=>{try{return JSON.parse(localStorage.getItem(IVK)||'{}')||{}}catch(e){return{}}};
function ivMark(id,v){const m=ivSeen();m[id]=v;try{localStorage.setItem(IVK,JSON.stringify(m))}catch(e){}}
function putImg(k,v){IMG[k]=v;return idbPut(k,v)}

/* ---------- limpiar el fondo de las fotos que ya estaban ---------- */
var CLEANING=false;
function padWhite(url){return loadUrl(url).then(im=>{const k=Math.max(1,Math.min(2,760/Math.max(im.width,im.height))),W=Math.round(im.width*k),H=Math.round(im.height*k),p=Math.round(Math.max(W,H)*.08),c=document.createElement('canvas');c.width=W+p*2;c.height=H+p*2;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,p,p,W,H);return c})}
function loadUrl(u){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}
async function cleanPhotos(){
  if(CLEANING||!DB)return;const todo=S.items.filter(i=>imgOf(i)&&((i.ai||0)<3||((i.ai||0)===3&&IMG['o_'+i.id])));if(!todo.length)return;
  CLEANING=true;let n=0;
  try{
    await segLoad();toast('Limpiando el fondo de tus fotos…');
    for(const t of todo){
      while(document.body.classList.contains('sheet-open'))await sleep(800);
      const old=imgOf(t);const c=await padWhite(IMG['o_'+t.id]||old);const mask=await segMask(c);SHAPE=null;const res=cutout(c,2,mask);
      const it=byId(t.id);if(!it||imgOf(it)!==old)continue;
      if(res){if(!IMG['o_'+it.id])putImg('o_'+it.id,old);if(putImg(it.id,res))it.img='';else it.img=res;it.cut=true;it.iv=Date.now();ivMark(it.id,it.iv);n++}
      it.ai=4;save();if(S.tab==='closet'&&!document.body.classList.contains('sheet-open'))render();await sleep(60);
    }
    render();if(n)toast('Listo, limpié '+n+' foto'+(n>1?'s':''));
  }catch(e){console.warn(e)}
  CLEANING=false;
}
function undoClean(){const old=IMG['o_'+E.id];if(!old)return;E.img=old;E._src=null;E._restored=1;drawEdit()}

/* ---------- foto de atrás (opcional) ---------- */
const backOf=i=>i.back?IMG[i.id+'~b']||'':'';
async function addBack(f){
  if(!f)return;cap();E._busyBack=true;drawEdit();
  try{const src=scaled(await loadImg(f),HD);let r=null;const keep=SHAPE;try{r=await smartCut(src,2)}catch(e){}SHAPE=keep;E._back=r||encodeHD(src,true)}catch(e){toast('No pude abrir esa foto')}
  E._busyBack=false;drawEdit();
}
function backHtml(){
  const b=E._back===undefined?backOf(E):E._back;
  return `<label class="f">Parte de atrás (opcional)</label>${E._busyBack?'<div class="hint">Quitando el fondo…</div>':b?`<div class="backrow"><img src="${b}" alt="Parte de atrás"><button class="mini" onclick="cap();E._back='';drawEdit()">Quitar</button></div>`:'<div class="hint" style="margin:0 0 8px">Si tiene estampado o algo atrás, súbelo. Si no, déjalo así.</div>'}<button class="btn ghost sm" onclick="$('#bk').click()">${b?'Cambiar foto de atrás':'Agregar foto de atrás'}</button><input type="file" accept="image/*" id="bk" hidden onchange="addBack(this.files[0])">`;
}
function flipCard(ev,id){ev.stopPropagation();const i=byId(id),el=ev.target.closest('.gimg').querySelector('.cutimg,.phcard');if(!el||!i)return;const f=el.dataset.back!=='1';const u=f?backOf(i):imgOf(i);if(!u)return;el.dataset.back=f?'1':'';if(el.tagName==='IMG')el.src=u;else el.style.backgroundImage='url('+u+')';ev.target.textContent=f?'Ver frente':'Ver atrás'}

/* quita los restos de fondo que el modelo deja entre brazos, piernas y orillas, y suaviza el borde */
function despill(a,w,h,bg){
  const N=w*h,dist=i=>{const r=a[i*4]-bg[0],g=a[i*4+1]-bg[1],b=a[i*4+2]-bg[2];return Math.sqrt((2*r*r+4*g*g+3*b*b)/9)};
  let op=0,far=0,near=0;for(let i=0;i<N;i++)if(a[i*4+3]>128){op++;const d=dist(i);if(d>60)far++;else if(d<24)near++}
  if(Math.min(...bg)>=190&&op&&far/op>.6&&near/op<.3){
    const seen=new Uint8Array(N),st=new Int32Array(N);
    for(let s=0;s<N;s++){
      if(seen[s]||a[s*4+3]<=20||dist(s)>=28)continue;
      let sp=0,n=0,sum=0,out=false;const comp=[];st[sp++]=s;seen[s]=1;
      while(sp){const i=st[--sp],x=i%w,y=(i/w)|0;comp.push(i);n++;sum+=dist(i);
        for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1]){
          if(j<0||a[j*4+3]<=20){out=true;continue}
          if(!seen[j]&&dist(j)<28){seen[j]=1;st[sp++]=j}}}
      const mean=sum/n;
      if((out&&n>N*.0004&&mean<14)||(n>N*.004&&mean<7))for(const i of comp)a[i*4+3]=0;
    }
    /* halo claro de la orilla */
    for(let pass=0;pass<3;pass++){const kill=[];
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(a[i*4+3]<=20)continue;if((a[(i-1)*4+3]<=20||a[(i+1)*4+3]<=20||a[(i-w)*4+3]<=20||a[(i+w)*4+3]<=20)&&dist(i)<90)kill.push(i)}
      for(const i of kill)a[i*4+3]=0}
  }
  if(Math.min(...bg)>=190)defringe(a,w,h);
  /* borde suave en vez de dientes */
  const r=Math.max(1,Math.round(Math.max(w,h)/450)),src=new Uint8Array(N),tmp=new Float32Array(N);for(let i=0;i<N;i++)src[i]=a[i*4+3];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,n=0;for(let k=-r;k<=r;k++){const q=x+k;if(q>=0&&q<w){s+=src[y*w+q];n++}}tmp[y*w+x]=s/n}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,n=0;for(let k=-r;k<=r;k++){const q=y+k;if(q>=0&&q<h){s+=tmp[q*w+x];n++}}const v=s/n;a[(y*w+x)*4+3]=Math.max(0,Math.min(255,(v-128)*1.7+128))}
}

/* quita la orillita: come un poco el contorno y repinta la franja del borde con el color de adentro de la prenda */
function defringe(a,w,h){
  const N=w*h,k=Math.max(w,h)/700,E=Math.max(1,Math.round(1.6*k)),R=Math.max(3,Math.round(4*k));
  /* distancia de cada pixel a la parte transparente */
  const d=new Int16Array(N);let q=[];for(let i=0;i<N;i++){if(a[i*4+3]<128){d[i]=0}else d[i]=999}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(d[i]&&(x===0||y===0||x===w-1||y===h-1||!d[i-1]||!d[i+1]||!d[i-w]||!d[i+w])){d[i]=1;q.push(i)}}
  const near=i=>{const x=i%w,y=(i/w)|0,l=[];if(x>0)l.push(i-1);if(x<w-1)l.push(i+1);if(y>0)l.push(i-w);if(y<h-1)l.push(i+w);return l};
  for(let s=0;s<q.length;s++){const i=q[s];for(const j of near(i))if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}
  /* los colores de adentro se van extendiendo hacia la orilla */
  const done=new Uint8Array(N);let fr=[];for(let i=0;i<N;i++)if(d[i]>E+R){done[i]=1}
  for(let i=0;i<N;i++)if(done[i]&&near(i).some(j=>!done[j]&&d[j]>0))fr.push(i);
  while(fr.length){const next=new Map();
    for(const i of fr)for(const j of near(i))if(!done[j]&&d[j]>0){const m=next.get(j)||[0,0,0,0];m[0]+=a[i*4];m[1]+=a[i*4+1];m[2]+=a[i*4+2];m[3]++;next.set(j,m)}
    fr=[];for(const [j,m] of next){a[j*4]=m[0]/m[3];a[j*4+1]=m[1]/m[3];a[j*4+2]=m[2]/m[3];done[j]=1;fr.push(j)}}
  for(let i=0;i<N;i++)a[i*4+3]=d[i]<=E?0:d[i]===E+1?Math.min(a[i*4+3],150):a[i*4+3];
}

/* borrar un pedazo de fondo que quedó pegado: desde un punto se quita la mancha del mismo color.
   fx y fy van de 0 a 1 sobre la foto. No deja borrar algo grande (eso sería la prenda). */
function erasePoint(a,w,h,fx,fy,tol){
  const N=w*h,x0=Math.min(w-1,Math.max(0,Math.floor(fx*w))),y0=Math.min(h-1,Math.max(0,Math.floor(fy*h))),s=y0*w+x0;
  if(a[s*4+3]<60)return 0;let op=0;for(let i=0;i<N;i++)if(a[i*4+3]>=60)op++;
  const c=[a[s*4],a[s*4+1],a[s*4+2]],near=i=>{const r=a[i*4]-c[0],g=a[i*4+1]-c[1],b=a[i*4+2]-c[2];return Math.sqrt((2*r*r+4*g*g+3*b*b)/9)<(tol||42)};
  const seen=new Uint8Array(N),st=new Int32Array(N),comp=[];let sp=0;st[sp++]=s;seen[s]=1;
  while(sp){const i=st[--sp],x=i%w,y=(i/w)|0;comp.push(i);if(comp.length>op*.08)return -1;
    for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0&&!seen[j]&&a[j*4+3]>=60&&near(j)){seen[j]=1;st[sp++]=j}}
  const gone=new Set(comp);for(const i of comp){const x=i%w,y=(i/w)|0;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0)gone.add(j)}
  for(const i of gone)a[i*4+3]=0;return comp.length;
}
async function eraseUrl(url,pts){
  const im=await loadUrl(url),c=document.createElement("canvas");c.width=im.width;c.height=im.height;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height);let n=0,big=false;for(const p of pts){const r=erasePoint(d.data,c.width,c.height,p[0],p[1],p[2]);if(r>0)n++;if(r<0)big=true}
  if(!n)return {url:null,big};g.putImageData(d,0,0);return {url:encodeHD(c),big};
}
function replacePhoto(it,out){const old=imgOf(it);if(!IMG["o_"+it.id])putImg("o_"+it.id,old);if(putImg(it.id,out))it.img="";else it.img=out;it.iv=Date.now();ivMark(it.id,it.iv)}
/* marcas que vienen guardadas en la prenda: se aplican una sola vez */
async function applyErase(){
  if(!DB)return;let n=0;
  /* prendas marcadas para volver a recortar (fotos que se guardaron con todo y fondo) */
  for(const t of S.items.filter(i=>i.recut&&imgOf(i))){
    while(document.body.classList.contains("sheet-open"))await sleep(800);
    try{const old=imgOf(t),keep=SHAPE,url=await smartCut(scaled(await loadUrl(old),HD),2);SHAPE=keep;const it=byId(t.id);if(!it||imgOf(it)!==old)continue;if(url){replacePhoto(it,url);it.cut=true;n++}delete it.recut;save()}catch(e){console.warn(e)}
  }
  for(const t of S.items.filter(i=>i.erase&&i.erase.length&&imgOf(i))){
    while(document.body.classList.contains("sheet-open"))await sleep(800);
    try{const old=imgOf(t),r=await eraseUrl(old,t.erase),it=byId(t.id);if(!it||imgOf(it)!==old)continue;if(r.url){replacePhoto(it,r.url);n++}delete it.erase;save()}catch(e){console.warn(e)}
  }
  if(n&&!document.body.classList.contains("sheet-open"))render();
}
/* a mano: en la ficha, "Borrar un pedazo" y tocar lo que sobra */
function eraseMode(id){
  const box=$("#sheet .itimg"),im=box&&box.querySelector("img");if(!im)return;box.classList.add("erasing");toast("Toca el pedazo que sobra");
  im.onclick=async ev=>{const r=im.getBoundingClientRect(),k=Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight),W=im.naturalWidth*k,H=im.naturalHeight*k;
    const fx=(ev.clientX-r.left-(r.width-W)/2)/W,fy=(ev.clientY-r.top-(r.height-H)/2)/H;if(fx<0||fy<0||fx>1||fy>1)return;
    const it=byId(id);if(!it)return;const res=await eraseUrl(imgOf(it),[[fx,fy]]);if(!res.url){toast(res.big?"Eso es parte de la prenda":"Ahí no hay nada que borrar");return}
    replacePhoto(it,res.url);save();im.src=res.url;render()};
}
function eraseUndo(id){const it=byId(id),old=IMG["o_"+id];if(!it||!old){toast("No hay nada que deshacer");return}if(putImg(id,old))it.img="";else it.img=old;it.iv=Date.now();ivMark(id,it.iv);save();render();openItem(id)}
