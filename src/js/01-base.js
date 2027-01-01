
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={
 top:'<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.6-2 2.6-4 2.6S8.5 4.6 8 3z"/>',
 bottom:'<path d="M7 3h10l1.2 18h-4.2l-2-10.5L10 21H5.8z"/>',
 vestido:'<path d="M9 3 8 9l-4 12h16L16 9l-1-6z"/>',
 capa:'<path d="M9 3l3 3 3-3 5 4-1 14h-5V12h-4v9H5L4 7z"/>',
 calzado:'<path d="M2.5 16.5c0-2 1-4 3-5l2.5 1 3-2.5 3 3 5.5 1c1.2.3 2 1 2 2.2v1.8h-19z"/>',
 accesorio:'<circle cx="12" cy="12" r="4.2"/><path d="M9.2 7.8 10 3h4l.8 4.8M9.2 16.2 10 21h4l.8-4.8"/>',
 gen:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
 closet:'<path d="M12 4a2 2 0 1 1 2 2l-2 1.5L3 14.5V16h18v-1.5L12 7.5"/><path d="M3 16v2h18v-2"/>',
 ideas:'<path d="M12 3l2.4 5.6 6 .6-4.5 4 1.3 5.9L12 16.2 6.8 19.1l1.3-5.9-4.5-4 6-.6z"/>',
 favs:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'
};
const svg=(k,sw)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw||1.3}" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const heartSvg=on=>`<svg viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
const HANGER='<svg class="hg" viewBox="0 0 64 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10V7a3 3 0 1 0-3-3"/><path d="M32 10 5 23c-2 1-1 5 2 5h50c3 0 4-4 2-5z"/></svg>';
const CATS={top:'Arriba',bottom:'Abajo',vestido:'Vestido / mono',capa:'Capa / abrigo',calzado:'Calzado',accesorio:'Accesorio'};
const SUBS={
 playera:{n:'Playeras',s:'Playera',cat:'top',w:1,f:1},camisa:{n:'Camisas',s:'Camisa',cat:'top',w:1,f:2},polo:{n:'Polos',s:'Polo',cat:'top',w:1,f:2},
 mangalarga:{n:'Manga larga y henleys',s:'Manga larga',cat:'top',w:2,f:1},tank:{n:'Playeras sin mangas',s:'Playera sin mangas',cat:'top',w:1,f:1},
 topdep:{n:'Tops deportivos',s:'Top deportivo',cat:'top',w:1,f:0},
 blusa:{n:'Blusas',s:'Blusa',cat:'top',w:1,f:2,g:'m'},crop:{n:'Crop tops',s:'Crop top',cat:'top',w:1,f:1,g:'m'},
 sueter:{n:'Suéteres',s:'Suéter',cat:'top',w:3,f:2},cardigan:{n:'Cárdigans',s:'Cárdigan',cat:'top',w:2,f:2},chaleco:{n:'Chalecos',s:'Chaleco',cat:'top',w:2,f:2},
 hoodie:{n:'Sudaderas y hoodies',s:'Sudadera',cat:'top',w:2,f:1},
 jeans:{n:'Jeans',s:'Jeans',cat:'bottom',w:2,f:1},pantalon:{n:'Pantalones',s:'Pantalón',cat:'bottom',w:2,f:2},cargo:{n:'Pantalones cargo',s:'Cargo',cat:'bottom',w:2,f:1},
 jogger:{n:'Joggers y deportivos',s:'Jogger',cat:'bottom',w:2,f:0},short:{n:'Shorts y bermudas',s:'Short',cat:'bottom',w:1,f:1},
 falda:{n:'Faldas',s:'Falda',cat:'bottom',w:1,f:2,g:'m'},leggings:{n:'Leggings',s:'Leggings',cat:'bottom',w:2,f:0},
 vestido:{n:'Vestidos y monos',s:'Vestido',cat:'vestido',w:1,f:2,g:'m'},
 chamarra:{n:'Chamarras',s:'Chamarra',cat:'capa',w:2,f:1},overshirt:{n:'Overshirts',s:'Overshirt',cat:'capa',w:1,f:1},bomber:{n:'Bombers',s:'Bomber',cat:'capa',w:2,f:1},
 rompevientos:{n:'Rompevientos',s:'Rompevientos',cat:'capa',w:1,f:0},
 blazer:{n:'Blazers y sacos',s:'Blazer',cat:'capa',w:2,f:3},abrigo:{n:'Abrigos',s:'Abrigo',cat:'capa',w:3,f:2},trench:{n:'Gabardinas y trench',s:'Trench',cat:'capa',w:2,f:2},
 tenis:{n:'Tenis',s:'Tenis',cat:'calzado',w:2,f:1},running:{n:'Tenis de entrenamiento',s:'Tenis de entrenamiento',cat:'calzado',w:2,f:0},
 botas:{n:'Botas y botines',s:'Botas',cat:'calzado',w:3,f:2},mocasin:{n:'Mocasines',s:'Mocasines',cat:'calzado',w:2,f:2},
 zapato:{n:'Zapatos de vestir',s:'Zapatos',cat:'calzado',w:2,f:3},sandalia:{n:'Sandalias',s:'Sandalias',cat:'calzado',w:1,f:1},chanclas:{n:'Chanclas',s:'Chanclas',cat:'calzado',w:1,f:0},
 tacones:{n:'Tacones',s:'Tacones',cat:'calzado',w:2,f:2,g:'m'},bailarinas:{n:'Flats y bailarinas',s:'Bailarinas',cat:'calzado',w:1,f:1,g:'m'},
 reloj:{n:'Relojes',s:'Reloj',cat:'accesorio',w:2,f:2},lentes:{n:'Lentes',s:'Lentes',cat:'accesorio',w:1,f:1},gorra:{n:'Gorras y gorros',s:'Gorra',cat:'accesorio',w:1,f:1},
 sombrero:{n:'Sombreros',s:'Sombrero',cat:'accesorio',w:1,f:1},cinturon:{n:'Cinturones',s:'Cinturón',cat:'accesorio',w:2,f:2},bolsa:{n:'Bolsas y mochilas',s:'Bolsa',cat:'accesorio',w:2,f:1},
 bufanda:{n:'Bufandas',s:'Bufanda',cat:'accesorio',w:3,f:1},guantes:{n:'Guantes',s:'Guantes',cat:'accesorio',w:3,f:1},
 corbata:{n:'Corbatas y pañuelos',s:'Corbata',cat:'accesorio',w:2,f:3},calcetines:{n:'Calcetines',s:'Calcetines',cat:'accesorio',w:2,f:1},joyeria:{n:'Joyería',s:'Joyería',cat:'accesorio',w:2,f:2}
};
const GROUPS=[{cat:'top',n:'Arriba'},{cat:'bottom',n:'Abajo'},{cat:'vestido',n:'Vestidos'},{cat:'capa',n:'Capas'},{cat:'calzado',n:'Calzado'},{cat:'accesorio',n:'Accesorios'}];
function inferSub(i){
  const n=(i.name||'').toLowerCase();
  const rules=[['crop','crop'],['blusa','blusa'],['tacón|tacon|stiletto','tacones'],['bailarina|flat','bailarinas'],['hoodie|sudadera','hoodie'],['cardigan|cárdigan','cardigan'],['chaleco','chaleco'],['suéter|sueter|sweater','sueter'],['polo','polo'],['sin mangas|tirantes|tank','tank'],['manga larga|henley','mangalarga'],['top deportivo|dry fit','topdep'],['playera|camiseta','playera'],['camisa','camisa'],
   ['cargo','cargo'],['jeans','jeans'],['jogger|deportivo|pants','jogger'],['short|bermuda','short'],['falda','falda'],['legging','leggings'],['pantal|chino','pantalon'],
   ['bomber','bomber'],['rompevientos|cortaviento','rompevientos'],['trench|gabardina','trench'],['blazer|saco','blazer'],['abrigo|parka','abrigo'],['overshirt','overshirt'],['chamarra|chaqueta','chamarra'],
   ['running|entrenamiento','running'],['tenis|sneaker','tenis'],['mocas','mocasin'],['bota|botín|botin','botas'],['zapato|oxford|derby','zapato'],['chancla|flip','chanclas'],['sandalia|huarache','sandalia'],
   ['reloj','reloj'],['lente|gafas','lentes'],['sombrero','sombrero'],['gorra|gorro','gorra'],['cintur','cinturon'],['bolsa|mochila|tote','bolsa'],['bufanda','bufanda'],['guante','guantes'],['corbata|pañuelo|panuelo','corbata'],['calcet','calcetines'],['collar|pulsera|anillo|arete','joyeria']];
  for(const [re,sub] of rules){if(new RegExp(re).test(n)&&SUBS[sub].cat===i.cat)return sub}
  return {top:'playera',bottom:'pantalon',vestido:'vestido',capa:'chamarra',calzado:'tenis',accesorio:'reloj'}[i.cat]||'playera';
}
const ROLE={top:'Arriba',bottom:'Abajo',vest:'Vestido',outer:'Capa',shoe:'Calzado'};
const FORM=['Deportivo','Casual','Semi formal','Etiqueta'];
const WARM=['','Ligera','Media','Gruesa'];
const WARM_ACC=['','Para calor','Cualquier clima','Para frío'];
const COL={negro:['#1a1a1a','n'],blanco:['#f5f5f0','n'],gris:['#9a9a9a','n'],beige:['#d8c3a5','n'],marino:['#1f2f54','n'],café:['#6b4a32','n'],denim:['#4f6f94','n'],
 rojo:['#c0392b','a'],vino:['#6d1f2f','a'],verde:['#2e7d4f','a'],oliva:['#6b6b2e','a'],azul:['#2f6fd0','a'],amarillo:['#e8c32a','a'],rosa:['#e89bb5','a'],morado:['#6f4ca8','a'],naranja:['#e07a2b','a'],
 camel:['#b98a54','n'],taupe:['#8b7d70','n'],crema:['#efe6d2','n']};
const STY={street:'Street',minimal:'Minimal',clasico:'Clásico',elegante:'Elegante',deportivo:'Deportivo',workwear:'Workwear',starboy:'Starboy',softboy:'Softboy'};
const STYD={street:'Oversize, sneakers, capas y actitud',minimal:'Líneas limpias y pocos colores',clasico:'Atemporal y bien hecho',elegante:'Sastrería y detalles finos',deportivo:'Cómodo, técnico, athleisure',workwear:'Chamarras de trabajo, cargo, mezclilla, botas y tonos tierra',starboy:'Todo negro, piel, botas y un toque de rojo',softboy:'Colores suaves, punto, cárdigan y tenis blancos'};
const TONES={neutros:['negro','blanco','gris','beige','crema'],tierra:['café','camel','taupe','beige','oliva','crema'],oscuros:['negro','marino','vino','gris'],color:['rojo','azul','verde','morado','naranja','amarillo','rosa']};
const TONEN={neutros:'Neutros limpios',tierra:'Tonos tierra',oscuros:'Oscuros',color:'Con color'};
const BOLDN=['Discreto','Equilibrado','Llamativo'];
const FIT=['Ajustado','Regular','Oversize'];
const EARTH=['beige','café','oliva','naranja','vino','denim','camel','taupe'];
const OCC={casual:{n:'Casual',ideal:1},oficina:{n:'Oficina',ideal:2},semi:{n:'Semi formal',ideal:2},cita:{n:'Cita',ideal:2},noche:{n:'Salida / noche',ideal:2},etiqueta:{n:'Etiqueta',ideal:3},viaje:{n:'Viaje',ideal:1},deportivo:{n:'Gym / deporte',ideal:0},playa:{n:'Playa',ideal:1}};
const WX={frio:{n:'Frío',t:'menos de 15°',L:3,T:3.6},templado:{n:'Templado',t:'15° a 24°',L:2,T:1.9},calor:{n:'Calor',t:'25° o más',L:1,T:1.0}};

const TIPS_OCC={
 casual:['Una prenda protagonista y el resto en tonos neutros.','Tenis limpios elevan cualquier look casual.','Dobla mangas o el bajo del pantalón para verte relajado.'],
 semi:['Camisa o suéter fino + pantalón de vestir o chino.','Cinturón y zapatos del mismo tono.','Evita estampados grandes; juega con texturas.'],
 etiqueta:['Saco bien ajustado en color sólido: negro, marino o gris.','Calcetines del tono del pantalón.','Pocos accesorios, pero buenos: reloj clásico, corbata o pañuelo.'],
 deportivo:['Capas que puedas quitar: top transpirable + chamarra.','Tela técnica; evita algodón pesado.','Gorra o banda si hay sol o sudor.'],
 noche:['Tonos oscuros y un detalle que llame la atención.','Una textura distinta (cuero, satín, punto) le da vida al look.','Calzado limpio: se nota más de lo que crees.']};
const TIPS_W={
 frio:['Hazlo en capas: térmica fina, suéter y abrigo.','Bufanda y gorro suman calor y estilo.','Calcetines gruesos y calzado cerrado.'],
 templado:['Una capa ligera que puedas quitarte durante el día.','Telas que respiren: algodón, lino, mezclas.','Lleva algo extra por si baja la temperatura en la noche.'],
 calor:['Telas ligeras y colores claros reflejan el calor.','Lentes de sol y gorra si estarás al aire libre.','Calzado abierto o tenis ventilados.']};
const ACC_GEN={
 casual:['reloj casual','lentes de sol','mochila o tote','pulsera'],semi:['reloj','cinturón de piel','lentes','bolsa o portafolio'],
 etiqueta:['reloj clásico','corbata o pañuelo','cinturón a juego','joyería fina'],deportivo:['reloj deportivo','gorra','banda para el sudor','mochila ligera'],
 noche:['pulsera o collar','reloj elegante','bolsa pequeña','aretes o anillo statement']};
const ACC_W={frio:['bufanda','gorro','guantes'],templado:[],calor:['gorra o sombrero','lentes de sol']};

Object.assign(TIPS_OCC,{
 oficina:['Camisa o polo con pantalón de sastre: serio sin verse rígido.','Zapato limpio y cinturón a juego.','Un suéter fino sobre la camisa funciona si hay aire acondicionado.'],
 cita:['Elige una prenda que te quede perfecta y el resto, simple.','Huele bien y cuida el calzado: se nota.','Un toque de tendencia, como el marrón, y nada más.'],
 viaje:['Capas que puedas quitar: avión frío, destino cálido.','Calzado cómodo que se pueda quitar rápido.','Colores que combinen entre sí para empacar menos.'],
 playa:['Telas ligeras y colores claros.','Lentes y gorra o sombrero.','Calzado que aguante arena y agua.']});
Object.assign(ACC_GEN,{
 oficina:['reloj','cinturón de piel','portafolio o mochila limpia','lentes'],cita:['reloj','pulsera discreta','lentes','cinturón'],
 viaje:['mochila','gorra','lentes','bufanda ligera'],playa:['lentes de sol','gorra o sombrero','reloj resistente al agua','pulsera']});
/* ---------- estado y almacenamiento ---------- */
const SB='https://kmthfbxbmymdhrrmrzop.supabase.co/rest/v1/rpc/';
const SBK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImttdGhmYnhibXltZGhycm1yem9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MTA5NzksImV4cCI6MjExMTk4Njk3OX0.TxiefZSmQeVE20KBciD_cUqnUxe_VKvSq0EzAHLh-9A';
async function rpc(fn,a){const r=await fetch(SB+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'content-type':'application/json'},body:JSON.stringify(a||{})});if(!r.ok)throw new Error('http '+r.status);const t=await r.text();return t?JSON.parse(t):null}
let SESS=null;try{SESS=JSON.parse(localStorage.getItem('armario_sess')||'null')}catch(e){}
if(SESS&&!(SESS.token&&SESS.u&&SESS.g))SESS=null;
const GEN=SESS?SESS.g:'h',KEY='armario_outfits_v1_'+(SESS?SESS.u:'_');
if(GEN!=='m')Object.assign(SUBS.topdep,{n:'Playeras deportivas',s:'Playera deportiva'});
const UPK='armario_up_'+(SESS?SESS.u:'_');
const MEDEF=GEN==='m'?{brands:[],body:'',leg:'',likes:[]}:{brands:['Zara','Bershka','Abercrombie','Hollister'],body:'atletico',leg:'ancho',likes:['basicos','zapatos','chamarras']};
const subOK=(k,v)=>!v.g||v.g===GEN||S.items.some(i=>i.sub===k);
const vGroups=()=>GROUPS.filter(g=>Object.entries(SUBS).some(([k,v])=>v.cat===g.cat&&subOK(k,v)));
