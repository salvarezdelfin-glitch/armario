/* ---------- arranque: va al final, cuando todo ya está definido ---------- */
if(SESS){$('#who').textContent='@'+SESS.u;setSync('ok')}else{$('#who').style.display='none';showAuth('in')}
render();
window.matchMedia('(min-width:1100px)').addEventListener('change',()=>render());
(async()=>{DB=await idbOpen();await idbAll();render();if(SESS)pullAll()})();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
$('#imp').onchange=e=>{const f=e.target.files[0];if(f)importFile(f);e.target.value=''};
