/* ---------- sincronización con la cuenta ---------- */
const SYN={busy:false,dirty:false,timer:null,st:'ok',lp:0};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sig=s=>s.length+':'+s.slice(-24);
const getUp=()=>{try{return JSON.parse(localStorage.getItem(UPK)||'{}')||{}}catch(e){return{}}};
const setUp=o=>{try{localStorage.setItem(UPK,JSON.stringify(o))}catch(e){}};
function setSync(st){SYN.st=st;const w=document.getElementById('who');if(w)w.className='whochip s-'+st}
function schedSync(){if(!SESS)return;setSync('off');clearTimeout(SYN.timer);SYN.timer=setTimeout(()=>syncUp(true),1500)}
function sessLost(){try{localStorage.removeItem('armario_sess')}catch(e){}SESS=null;toast('Tu sesión venció. Entra otra vez');showAuth('in')}
async function syncUp(dataToo){
  if(!SESS)return false;
  while(SYN.busy)await sleep(150);
  SYN.busy=true;let ok=false;
  try{
    const up=getUp();
    const pics=[];S.items.forEach(i=>{const im=imgOf(i);if(im)pics.push([i.id,im]);if(backOf(i))pics.push([i.id+'~b',backOf(i)])});
    for(const [k,im] of pics){const sg=sig(im);if(up[k]===sg)continue;
      const r=await rpc('arm_put_img',{p_token:SESS.token,p_id:k,p_img:im});
      if(r.ok){up[k]=sg;setUp(up)}else if(r.e==='sesion'){SYN.busy=false;sessLost();return false}}
    if(dataToo!==false){
      const d=dataObj();d.items=d.items.map(i=>{const c=Object.assign({},i);delete c.img;return c});delete d.wx;
      const r=await rpc('arm_put_data',{p_token:SESS.token,p_data:d});
      if(r.ok)ok=true;else if(r.e==='sesion'){SYN.busy=false;sessLost();return false}
    }else ok=true;
  }catch(e){ok=false}
  SYN.busy=false;setSync(ok?'ok':'off');return ok;
}
async function pullImgs(){
  const r=await rpc('arm_list_imgs',{p_token:SESS.token});if(!r.ok)return;
  const seen=ivSeen(),info=k=>{const [id,b]=k.split('~'),it=byId(id);return it?{it,b:b==='b',v:b?it.back:it.iv}:null};
  const need=r.ids.filter(k=>{const x=info(k);if(!x||(x.b&&!x.it.back))return false;const has=x.b?IMG[k]:imgOf(x.it);return !has||(x.v&&seen[k]!==x.v)});
  const up=getUp();let inl=false;
  for(let k=0;k<need.length;k+=3){
    const g=await rpc('arm_get_imgs',{p_token:SESS.token,p_ids:need.slice(k,k+3)});if(!g.ok)break;
    for(const id in g.imgs){const v=g.imgs[id];IMG[id]=v;const x=info(id);if(!idbPut(id,v)){if(x&&!x.b){x.it.img=v;inl=true}}else if(x&&!x.b)x.it.img='';if(x&&x.v)ivMark(id,x.v);up[id]=sig(v)}
    render();
  }
  setUp(up);if(inl){try{localStorage.setItem(KEY,JSON.stringify(dataObj()))}catch(e){}}
}
async function pullAll(){
  if(!SESS)return;
  try{
    const r=await rpc('arm_get_data',{p_token:SESS.token});
    if(!r.ok){if(r.e==='sesion')sessLost();return}
    const cd=r.data;const newer=cd&&(cd._t||0)>(S.t||0);
    if(newer){try{localStorage.setItem(KEY+'_prev',JSON.stringify(dataObj()))}catch(e){}applyData(cd);S.prof=null;S.results=[];S.seen=[];try{localStorage.setItem(KEY,JSON.stringify(dataObj()))}catch(e){}render()}
    await pullImgs();
    await syncUp(!cd||(S.t||0)>(cd._t||0));
    setTimeout(()=>cleanPhotos().then(applyErase).then(analyzeAll),600);
  }catch(e){setSync('off')}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SESS&&Date.now()-SYN.lp>30000){SYN.lp=Date.now();pullAll()}});
/* ---------- entrar / crear cuenta ---------- */
function authErr(e){return({credenciales:'Usuario o contraseña incorrectos.',bloqueado:'Demasiados intentos. Espera unos minutos.',codigo:'Ese código de invitación no es correcto.',usuario:'El usuario debe tener de 3 a 20 letras, números, punto o guion bajo.',clave:'La contraseña debe tener al menos 6 caracteres.',existe:'Ese usuario ya existe. Elige otro.',lleno:'Ya no hay cupo para más cuentas.',genero:'Elige una opción.',sesion:'Tu sesión venció.'})[e]||'No se pudo. Intenta de nuevo.'}
const AU={m:'in',g:'h'};
function showAuth(m){
  if(m)AU.m=m;const up=AU.m==='up';const el=document.getElementById('auth');el.classList.add('open');
  el.innerHTML=`<div class="au"><div class="kick"><span>Tu clóset en la nube</span></div><h1>Armario<i>.</i></h1><p class="tagline">Entra con tu usuario y tu contraseña. Tu ropa y tus fotos son solo tuyas.</p>
  <div class="seg" style="grid-template-columns:1fr 1fr;margin:20px 0 6px"><button class="${up?'':'on'}" onclick="showAuth('in')"><b>Entrar</b></button><button class="${up?'on':''}" onclick="showAuth('up')"><b>Crear cuenta</b></button></div>
  <form onsubmit="return authGo(event)">
  <label class="f">Usuario</label><input id="au-u" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required>
  <label class="f">Contraseña</label><input id="au-p" type="password" autocomplete="${up?'new-password':'current-password'}" required>
  ${up?`<label class="f">Código de invitación</label><input id="au-c" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" required>
  <label class="f">Quién eres</label><div class="chips"><button type="button" class="chip ${AU.g==='h'?'on':''}" onclick="AU.g='h';this.parentNode.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b===this))">Hombre</button><button type="button" class="chip ${AU.g==='m'?'on':''}" onclick="AU.g='m';this.parentNode.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b===this))">Mujer</button></div><div class="hint" style="margin-top:8px">Con esto te muestro prendas y sugerencias que van contigo.</div>`:''}
  <div id="au-e" class="au-e" role="alert"></div>
  <button class="btn" id="au-b" type="submit">${up?'Crear cuenta':'Entrar'}</button></form></div>`;
}
async function authGo(ev){
  ev.preventDefault();const b=document.getElementById('au-b'),e=document.getElementById('au-e');e.textContent='';b.disabled=true;
  try{
    const u=document.getElementById('au-u').value,p=document.getElementById('au-p').value;
    const up=AU.m==='up';
    const r=up?await rpc('arm_signup',{p_user:u,p_pass:p,p_code:document.getElementById('au-c').value.trim().toUpperCase(),p_g:AU.g}):await rpc('arm_login',{p_user:u,p_pass:p});
    if(!r.ok){e.textContent=authErr(r.e);b.disabled=false;return false}
    if(r.g==='h'&&!localStorage.getItem('armario_outfits_v1_'+r.u)){const leg=localStorage.getItem('armario_outfits_v1');
      if(leg&&confirm('Encontré un clóset guardado en este dispositivo. ¿Lo paso a tu cuenta?')){try{const o=JSON.parse(leg);o._t=Date.now();localStorage.setItem('armario_outfits_v1_'+r.u,JSON.stringify(o))}catch(x){}}}
    localStorage.setItem('armario_sess',JSON.stringify({token:r.token,u:r.u,g:r.g}));location.reload();
  }catch(x){e.textContent='Sin conexión. Revisa tu internet e intenta otra vez.';b.disabled=false}
  return false;
}
function openAcct(){
  openSheet(`<h2>@${esc(SESS.u)}</h2><p style="color:var(--mute);margin:6px 0 0">${SYN.st==='ok'?'Todo está guardado en tu cuenta.':'Hay cambios por subir. Se suben solos cuando haya internet.'}</p>
  <label class="f">Cambiar contraseña</label><input id="cp-o" type="password" placeholder="Contraseña actual" autocomplete="current-password"><input id="cp-n" type="password" placeholder="Nueva contraseña (mínimo 6)" autocomplete="new-password" style="margin-top:8px">
  <div style="height:10px"></div><button class="btn ghost" onclick="chPass()">Guardar contraseña</button>
  <div style="height:22px"></div><button class="btn danger" onclick="logout()">Cerrar sesión</button>
  <div style="height:10px"></div><button class="btn ghost" onclick="closeSheet()">Cerrar</button>`);
}
async function chPass(){
  try{const r=await rpc('arm_change_pass',{p_token:SESS.token,p_old:document.getElementById('cp-o').value,p_new:document.getElementById('cp-n').value});
    if(r.ok){closeSheet();toast('Contraseña cambiada')}else toast(authErr(r.e))}catch(e){toast('Sin conexión')}
}
async function logout(){
  toast('Guardando…');const ok=await syncUp(true);
  if(!ok&&!confirm('No pude subir tus últimos cambios. Si cierras sesión se perderán en este dispositivo. ¿Cerrar sesión de todos modos?'))return;
  try{await rpc('arm_logout',{p_token:SESS.token})}catch(e){}
  [ 'armario_sess',KEY,UPK ].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  try{if(DB)DB.close();const q=indexedDB.deleteDatabase('armario_img');q.onsuccess=q.onerror=q.onblocked=()=>location.reload()}catch(e){location.reload()}
  setTimeout(()=>location.reload(),1500);
}
let S={me:MEDEF,items:[],favs:[],ctl:{weather:'templado',occ:'casual',anchor:null,rain:false},vibe:{styles:[],tone:'',bold:1},neg:{},hideGap:[],plan:{},pack:null,wx:null,refs:GEN==='m'?[]:[{id:'emiliano',n:'Emiliano Medina',traits:['totalook','denim','basico','mocasin','plomo','sastre','statement']}],dna:null,body:null,outfits:[],taste:{},wish:[],budget:'',chal:[],results:[],seen:[],tab:'closet',msg:''};
function applyData(r){try{if(!r)return;S.items=r.items||[];S.favs=r.favs||[];Object.assign(S.ctl,r.ctl||{});if(r.vibe)S.vibe=Object.assign(S.vibe,r.vibe);S.neg=r.neg||{};S.hideGap=r.hideGap||[];S.plan=r.plan||{};S.pack=r.pack||null;S.wx=r.wx||null;if(r.refs)S.refs=r.refs;if(r.me)S.me=Object.assign(S.me,r.me);if(r.dna)S.dna=r.dna;if(r.body)S.body=r.body;S.outfits=Array.isArray(r.outfits)?r.outfits:[];S.taste=r.taste||{};S.wish=Array.isArray(r.wish)?r.wish:[];S.budget=r.budget||'';S.fitAdj=r.fitAdj||{};S.chal=Array.isArray(r.chal)?r.chal:[];S.t=r._t||0;S.items.forEach(i=>{if(!i.sub||!SUBS[i.sub])i.sub=inferSub(i)})}catch(e){}}
try{applyData(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}
S.items.forEach(i=>{if(!i.sub||!SUBS[i.sub])i.sub=inferSub(i)});
function dataObj(){return {items:S.items,favs:S.favs,ctl:S.ctl,vibe:S.vibe,neg:S.neg,hideGap:S.hideGap,plan:S.plan,pack:S.pack,wx:S.wx,refs:S.refs,me:S.me,dna:S.dna,body:S.body,outfits:S.outfits,taste:S.taste,wish:S.wish,budget:S.budget,chal:S.chal,fitAdj:S.fitAdj,_t:S.t||0}}
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(dataObj()))}catch(e){toast('Sin espacio guardando. Elimina alguna foto')}schedSync()}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2300)}
const uid=()=>Math.random().toString(36).slice(2,9);
const byId=id=>S.items.find(i=>i.id===id);
const avail=()=>S.items.filter(i=>!i.away);
const FEM=['playera','camisa','chamarra','sudadera','blusa','falda','sandalia','bolsa','gorra','bufanda','corbata'];
const itemName=i=>i.name||((SUBS[i.sub]?SUBS[i.sub].s:CATS[i.cat])+' '+(FEM.includes(i.sub)||i.sub==='hoodie'?i.color.replace(/^(negr|blanc|roj|amarill|morad)o$/,'$1a'):i.color));
