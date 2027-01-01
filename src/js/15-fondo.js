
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
function padWhite(url){return loadUrl(url).then(im=>{const p=Math.round(Math.max(im.width,im.height)*.08),c=document.createElement('canvas');c.width=im.width+p*2;c.height=im.height+p*2;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,p,p);return c})}
function loadUrl(u){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}
async function cleanPhotos(){
  if(CLEANING||!DB)return;const todo=S.items.filter(i=>!i.ai&&imgOf(i));if(!todo.length)return;
  CLEANING=true;let n=0;
  try{
    await segLoad();toast('Limpiando el fondo de tus fotos…');
    for(const t of todo){
      const old=imgOf(t);const c=await padWhite(old);const mask=await segMask(c);SHAPE=null;const res=cutout(c,2,mask);
      const it=byId(t.id);if(!it||imgOf(it)!==old)continue;
      if(res){idbPut('o_'+it.id,old);if(putImg(it.id,res))it.img='';else it.img=res;it.cut=true;it.iv=Date.now();ivMark(it.id,it.iv);n++}
      it.ai=1;save();if(S.tab==='closet'&&!document.body.classList.contains('sheet-open'))render();await sleep(60);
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
  try{const src=scaled(await loadImg(f),560);let r=null;const keep=SHAPE;try{r=await smartCut(src,2)}catch(e){}SHAPE=keep;E._back=r||encode(src,360)}catch(e){toast('No pude abrir esa foto')}
  E._busyBack=false;drawEdit();
}
function backHtml(){
  const b=E._back===undefined?backOf(E):E._back;
  return `<label class="f">Parte de atrás (opcional)</label>${E._busyBack?'<div class="hint">Quitando el fondo…</div>':b?`<div class="backrow"><img src="${b}" alt="Parte de atrás"><button class="mini" onclick="cap();E._back='';drawEdit()">Quitar</button></div>`:'<div class="hint" style="margin:0 0 8px">Si tiene estampado o algo atrás, súbelo. Si no, déjalo así.</div>'}<button class="btn ghost sm" onclick="$('#bk').click()">${b?'Cambiar foto de atrás':'Agregar foto de atrás'}</button><input type="file" accept="image/*" id="bk" hidden onchange="addBack(this.files[0])">`;
}
function flipCard(ev,id){ev.stopPropagation();const i=byId(id),el=ev.target.closest('.gimg').querySelector('.cutimg,.phcard');if(!el||!i)return;const f=el.dataset.back!=='1';const u=f?backOf(i):imgOf(i);if(!u)return;el.dataset.back=f?'1':'';if(el.tagName==='IMG')el.src=u;else el.style.backgroundImage='url('+u+')';ev.target.textContent=f?'Ver frente':'Ver atrás'}
