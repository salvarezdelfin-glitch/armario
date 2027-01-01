/* ---------- foto: recorte de fondo ---------- */
function loadImg(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
function scaled(im,M){const k=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
function encode(c,max){
  const k=Math.min(1,max/Math.max(c.width,c.height));const o=document.createElement('canvas');o.width=Math.max(1,Math.round(c.width*k));o.height=Math.max(1,Math.round(c.height*k));o.getContext('2d').drawImage(c,0,0,o.width,o.height);
  let u=o.toDataURL('image/webp',.82);if(u.indexOf('data:image/webp')!==0)u=o.toDataURL('image/png');return u;
}
/* calidad alta: hasta 2048 px. La nube acepta fotos de hasta 6.5 millones de caracteres, así que si una pesa más
   (el iPhone no guarda webp y usa png) se reduce solo lo necesario. */
const HD=2048,IMG_MAX=6200000;
function encodeHD(c,opaque){
  let m=Math.min(HD,Math.max(c.width,c.height)),u='';
  for(;;){const k=m/Math.max(c.width,c.height),o=document.createElement('canvas');o.width=Math.max(1,Math.round(c.width*k));o.height=Math.max(1,Math.round(c.height*k));const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);
    u=o.toDataURL('image/webp',.95);if(u.indexOf('data:image/webp')!==0)u=o.toDataURL(opaque?'image/jpeg':'image/png',.92);
    if(u.length<=IMG_MAX||m<700)return u;m=Math.round(m*Math.max(.7,Math.min(.92,Math.sqrt(IMG_MAX/u.length))))}
}
let SPLIT=null;
/* el modelo a veces se come partes de adentro (plantillas, estampados claros): un hueco rodeado por la prenda
   que no se ve como el fondo, se regresa. Los huecos que sí son fondo (entre brazo y cuerpo) se quedan. */
function fillHoles(fg,a,w,h,bg){
  const N=w*h,seen=new Uint8Array(N),st=new Int32Array(N);
  for(let s=0;s<N;s++){if(fg[s]||seen[s])continue;let sp=0,out=false,dif=0;const comp=[];st[sp++]=s;seen[s]=1;
    while(sp){const i=st[--sp],x=i%w,y=(i/w)|0;comp.push(i);if(!x||!y||x===w-1||y===h-1)out=true;
      const r=a[i*4]-bg[0],g=a[i*4+1]-bg[1],b=a[i*4+2]-bg[2];if(Math.sqrt((2*r*r+4*g*g+3*b*b)/9)>18)dif++;
      for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(j>=0&&!fg[j]&&!seen[j]){seen[j]=1;st[sp++]=j}}
    if(!out&&(dif>comp.length*.25||comp.length<N*.002))for(const i of comp){fg[i]=1}
  }
}
function cutout(src,level,mask){
  SHAPE=null;
  const w=src.width,h=src.height;
  const d=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);const a=d.data;
  const ring=Math.max(2,Math.round(Math.min(w,h)*.025));const bs=[];
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){if(x<ring||y<ring||x>=w-ring||y>=h-ring){const o=(y*w+x)*4;bs.push([a[o],a[o+1],a[o+2]])}}
  const med=c=>{const v=bs.map(p=>p[c]).sort((p,q)=>p-q);return v[v.length>>1]};
  const bg=[med(0),med(1),med(2)];
  let wbg=null;{const bmx=Math.max(...bg),bmn=Math.min(...bg);if(bmx>140&&(bmx-bmn)/bmx<.16){const m=(bg[0]+bg[1]+bg[2])/3;wbg=bg.map(v=>Math.max(.8,Math.min(1.25,m/Math.max(v,1))))}}
  const tol=[20,32,48][level-1]||32;
  const BG=bgCenters(bs,bg);const dBg=o=>{let m=1e9;for(const c of BG){const dr=a[o]-c[0],dg=a[o+1]-c[1],db=a[o+2]-c[2],d=2*dr*dr+4*dg*dg+3*db*db;if(d<m)m=d}return Math.sqrt(m/9)};
  const dPx=(o,p)=>{const dr=a[o]-a[p],dg=a[o+1]-a[p+1],db=a[o+2]-a[p+2];return Math.sqrt((2*dr*dr+4*dg*dg+3*db*db)/9)};
  const N=w*h;const isBg=new Uint8Array(N);const stack=new Int32Array(N);let sp=0;
  if(mask){const th=[50,100,160][level-1]||100;for(let i=0;i<N;i++)isBg[i]=mask[i]>th?0:1}
  else{
  const seed=(x,y)=>{const i=y*w+x;if(!isBg[i]&&dBg(i*4)<tol){isBg[i]=1;stack[sp++]=i}};
  for(let x=0;x<w;x++){seed(x,0);seed(x,h-1)}for(let y=0;y<h;y++){seed(0,y);seed(w-1,y)}
  while(sp){
    const i=stack[--sp],x=i%w,y=(i/w)|0;
    const nb=[x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1];
    for(let k=0;k<4;k++){const j=nb[k];if(j<0||isBg[j])continue;const bd=dBg(j*4);
      if(bd<tol||(bd<tol*2&&dPx(j*4,i*4)<tol*.3)){isBg[j]=1;stack[sp++]=j}}
  }
  closeBg(isBg,w,h);
  }
  // quedarse con la mayor región de prenda
  const lab=new Int32Array(N);let best=0,bestId=0,id=0;const sizes=[0];
  for(let s=0;s<N;s++){if(isBg[s]||lab[s])continue;id++;let cnt=0;sp=0;stack[sp++]=s;lab[s]=id;
    while(sp){const i=stack[--sp];cnt++;const x=i%w,y=(i/w)|0;
      if(x>0&&!isBg[i-1]&&!lab[i-1]){lab[i-1]=id;stack[sp++]=i-1}
      if(x<w-1&&!isBg[i+1]&&!lab[i+1]){lab[i+1]=id;stack[sp++]=i+1}
      if(y>0&&!isBg[i-w]&&!lab[i-w]){lab[i-w]=id;stack[sp++]=i-w}
      if(y<h-1&&!isBg[i+w]&&!lab[i+w]){lab[i+w]=id;stack[sp++]=i+w}}
    sizes[id]=cnt;if(cnt>best){best=cnt;bestId=id}}
  /* conserva todas las piezas grandes (un par de zapatos son dos regiones) */
  let keepN=0;const keep=new Uint8Array(id+1);for(let k=1;k<=id;k++){if(sizes[k]>=best*.2&&sizes[k]>=N*.003){keep[k]=1;keepN+=sizes[k]}}
  if(SPLIT){for(let k=1;k<=id&&SPLIT.length<8;k++){if(!keep[k])continue;let a0=w,b0=h,a1=0,b1=0;for(let i=0;i<N;i++)if(lab[i]===k){const x=i%w,y=(i/w)|0;if(x<a0)a0=x;if(x>a1)a1=x;if(y<b0)b0=y;if(y>b1)b1=y}
    const m=Math.round(Math.max(a1-a0,b1-b0)*.12),c=document.createElement('canvas');c.width=a1-a0+1+m*2;c.height=b1-b0+1+m*2;const g=c.getContext('2d');const t=g.createImageData(c.width,c.height);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const sx=a0-m+x,sy=b0-m+y,o=(y*c.width+x)*4,i=sy*w+sx;const own=sx>=0&&sy>=0&&sx<w&&sy<h&&lab[i]===k;for(let q=0;q<3;q++)t.data[o+q]=own?a[i*4+q]:bg[q];t.data[o+3]=255}
    g.putImageData(t,0,0);SPLIT.push(c)}return null}
  const frac=keepN/N;if(frac<(mask?.03:.08)||frac>.93)return null;
  let fg=new Uint8Array(N);for(let i=0;i<N;i++)fg[i]=keep[lab[i]]?1:0;fg=openMask(fg,w,h);
  if(mask)fillHoles(fg,a,w,h,bg);
  // borde suave: quita 1px del contorno y deja otro semi transparente
  const edge=new Uint8Array(N);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(fg[i]&&(!fg[i-1]||!fg[i+1]||!fg[i-w]||!fg[i+w]))edge[i]=1}
  let x0=w,y0=h,x1=0,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let al=0;
    if(fg[i]){al=255;if(edge[i]){let k=0;for(const j of [i-w-1,i-w,i-w+1,i-1,i+1,i+w-1,i+w,i+w+1])k+=fg[j];al=Math.round(Math.max(0,k-3)*40)}if(mask&&edge[i])al=Math.min(al,Math.max(0,Math.min(255,(mask[i]-80)*3)))}
    a[i*4+3]=al;if(al){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(mask)despill(a,w,h,bg);
  if(x1<=x0||y1<=y0)return null;
  {const bw=x1-x0+1,bh=y1-y0+1;let area=0;const rs=[],gs=[],bs2=[],px=[];
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(fg[i]){area++;if(!edge[i]&&(i%3===0)){rs.push(a[i*4]);gs.push(a[i*4+1]);bs2.push(a[i*4+2]);px.push([a[i*4],a[i*4+1],a[i*4+2]])}}}
   const rowW=r=>{const y=y0+Math.min(bh-1,Math.floor(r*bh));let c=0;for(let x=x0;x<=x1;x++)if(fg[y*w+x])c++;return c/bw};
   let gap=0,tot=0;for(let y=y0+Math.floor(bh*.7);y<=y1;y++)for(let x=x0+Math.floor(bw*.4);x<=x0+Math.floor(bw*.6);x++){tot++;if(!fg[y*w+x])gap++}
   const med=v=>{v.sort((p,q)=>p-q);return v.length?v[v.length>>1]:128};
   SHAPE={asp:bw/bh,fill:area/(bw*bh),top:rowW(.12),mid:rowW(.5),bot:rowW(.9),gap:tot?gap/tot:0,pat:patternOf(a,fg,w,x0,y0,x1,y1),rgb:[med(rs),med(gs),med(bs2)],color:colorOfPixels(px,wbg)}}
  const full=document.createElement('canvas');full.width=w;full.height=h;full.getContext('2d').putImageData(d,0,0);
  const pad=Math.round(Math.max(x1-x0,y1-y0)*.05);
  const cx=Math.max(0,x0-pad),cy=Math.max(0,y0-pad),cw=Math.min(w,x1+pad)-cx,ch=Math.min(h,y1+pad)-cy;
  const out=document.createElement('canvas');out.width=cw;out.height=ch;out.getContext('2d').drawImage(full,cx,cy,cw,ch,0,0,cw,ch);
  return mask?encodeHD(out):encode(out,900);
}
function processPhoto(){
  if(!E._src)return;
  E._busy=true;drawEdit();
  setTimeout(async()=>{
    let res=null;
    if(E.mode!=='orig'){try{res=await smartCut(E._src,E.tol||2)}catch(e){res=null}}
    if(res){E.img=res;E.cut=true;E._msg='';applyGuess()}
    else{E.img=encodeHD(E._src,true);E.cut=false;E._msg=E.mode==='orig'?'':'No pude separar la prenda del fondo. Prueba con fondo liso y de otro color, o cambia el nivel de recorte.'}
    E._busy=false;drawEdit();smartGuess();
  },40);
}
function saveItem(){
  E.name=$('#nm').value.trim();{const pp=$('#pr');if(pp)E.price=pp.value}const n=E._new;
  const it={};Object.keys(E).forEach(k=>{if(k[0]!=='_'&&k!=='mode'&&k!=='tol')it[k]=E[k]});
  {const prev=byId(it.id);if(E.img&&(!prev||E.img!==imgOf(prev))){it.iv=Date.now();ivMark(it.id,it.iv);it.ai=4;delete IMG['o_'+it.id];idbDel('o_'+it.id)}
   if(E._back!==undefined&&E._back!==backOf(E)){const k=it.id+'~b';if(E._back){putImg(k,E._back);it.back=Date.now();ivMark(k,it.back)}else{delete IMG[k];idbDel(k);it.back=0}}}
  if(E._attr){it.ok=1;it.style=(it.stys||[])[0]||''}
  it.price=parseFloat(String(it.price||'').replace(/[^0-9.]/g,''))||'';const draft=it.img;
  if(draft){if(idbPut(it.id,draft)){IMG[it.id]=draft;it.img=''}else IMG[it.id]=draft}
  else{delete IMG[it.id];idbDel(it.id);it.cut=false}
  if(n)S.items.push(it);else S.items=S.items.map(i=>i.id===it.id?it:i);
  save();S.results=[];S.prof=null;closeSheet();render();toast('Prenda guardada');setTimeout(analyzeAll,300)}
function delItem(){for(const k of [E.id,E.id+'~b','o_'+E.id]){delete IMG[k];idbDel(k)}S.items=S.items.filter(i=>i.id!==E.id);if(S.ctl.anchor===E.id)S.ctl.anchor=null;save();S.results=[];S.prof=null;closeSheet();render();toast('Prenda eliminada')}
function useItem(){S.ctl.anchor=E.id;save();closeSheet();S.results=[];S.tab='gen';S.lmode='';doGen(false)}
/* ---------- detectar tipo y color de la prenda a partir del recorte ---------- */
let SHAPE=null;
function rgb2lab(r,g,b){
  const f=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92};
  const R=f(r),G=f(g),B=f(b);
  const X=(R*.4124+G*.3576+B*.1805)/.95047,Y=R*.2126+G*.7152+B*.0722,Z=(R*.0193+G*.1192+B*.9505)/1.08883;
  const t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;
  const fx=t(X),fy=t(Y),fz=t(Z);
  return [116*fy-16,500*(fx-fy),200*(fy-fz)];
}
let COLLAB=null;
function colLab(){if(!COLLAB){COLLAB={};for(const k in COL){const h=COL[k][0];COLLAB[k]=rgb2lab(parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16))}}return COLLAB}
function labColor(L,a,b){
  const C=Math.hypot(a,b);
  if(C<9)return L<26?'negro':L>78?'blanco':'gris';
  let best='negro',bd=1e9;const CL=colLab();
  for(const k in CL){const q=CL[k];const neu=C<16&&Math.hypot(q[1],q[2])<16;const wl=neu?1:.6;const d=(wl*(L-q[0]))**2+(a-q[1])**2+(b-q[2])**2;if(d<bd){bd=d;best=k}}
  return best;
}
function colorOfPixels(px,g){
  if(!px||!px.length)return 'negro';
  const votes={};let top='negro',tv=0;
  for(const p of px){
    let r=p[0],gg=p[1],b=p[2];
    if(g){r=Math.min(255,r*g[0]);gg=Math.min(255,gg*g[1]);b=Math.min(255,b*g[2])}
    const l=rgb2lab(r,gg,b);const k=labColor(l[0],l[1],l[2]);
    const v=(votes[k]=(votes[k]||0)+1);if(v>tv){tv=v;top=k}
  }
  return top;
}
function nearColor(rgb){const l=rgb2lab(rgb[0],rgb[1],rgb[2]);return labColor(l[0],l[1],l[2])}
function guessSub(s){
  if(!s)return null;
  if(s.asp>1.3&&s.fill<.85)return 'tenis';
  if(s.asp<.6)return 'pantalon';
  if(s.gap>.5&&s.asp<1.1)return s.asp>.85?'short':'pantalon';
  if(s.fill>.8&&s.asp>.75&&s.asp<1.25&&s.top<.9&&s.mid>.7)return 'camisa';
  return 'playera';
}
function applyGuess(){
  if(!E._new||E._userSub||!SHAPE)return;
  const sub=guessSub(SHAPE);if(!sub)return;
  E.sub=sub;E.cat=SUBS[sub].cat;E.warm=SUBS[sub].w;E.form=SUBS[sub].f;if(!E._userColor)E.color=SHAPE.color||nearColor(SHAPE.rgb);
  E.pat=canPat(sub)?SHAPE.pat||'':'';E._det={sub,src:'forma'};E._msg='';
}
async function batchAdd(files){
  files=[...files];if(!files.length)return;let n=0,ok=0;
  for(const f of files){
    n++;toast(n===1?'Procesando… la primera vez descarga el reconocimiento (unos 25 MB)':'Procesando '+n+' de '+files.length+'…');
    try{
      const im=await loadImg(f);const src=scaled(im,HD);let res=null;SHAPE=null;
      try{res=await smartCut(src,2)}catch(e){res=null}
      let sub='playera',color='negro',cut=true;
      if(res){sub=guessSub(SHAPE)||'playera';color=SHAPE.color||nearColor(SHAPE.rgb)}else{res=encodeHD(src,true);cut=false;color=centerColor(src)}
      const pat=cut&&SHAPE?SHAPE.pat||'':'';try{const top=await clipClassify(cut?await onWhite(res):res);sub=top[0][0]}catch(e){}
      const it={ai:4,id:uid(),name:'',sub,cat:SUBS[sub].cat,color,warm:SUBS[sub].w,form:SUBS[sub].f,style:'',fit:1,img:'',cut,price:'',wears:[],away:false,added:today(),pat:canPat(sub)?pat:''};
      if(idbPut(it.id,res)){IMG[it.id]=res}else{IMG[it.id]=res;it.img=res}
      S.items.push(it);ok++;
      await sleep(30);
    }catch(e){}
  }
  save();S.results=[];S.prof=null;closeSheet();S.tab='closet';render();
  toast(ok?('Agregué '+ok+' prenda'+(ok>1?'s':'')+'. Toca una si quieres corregir su tipo o color'):'No pude abrir esas fotos');
}
