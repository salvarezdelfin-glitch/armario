// Junta src/ en index.html (la app publicada sigue siendo un solo archivo).  Uso: node build.js
const fs=require('fs'),path=require('path');
const src=path.join(__dirname,'src'),read=f=>fs.readFileSync(path.join(src,f),'utf8');
const app=fs.readdirSync(path.join(src,'js')).filter(f=>f.endsWith('.js')).sort().map(f=>read('js/'+f)).join('');
new Function(app); // falla aquí si hay un error de sintaxis
const html=read('plantilla.html').replace('/*@estilos*/',()=>read('estilos.css')).replace('/*@app*/',()=>app);
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('index.html listo:',(html.match(/APP_VERSION = "([^"]+)"/)||[])[1]);
