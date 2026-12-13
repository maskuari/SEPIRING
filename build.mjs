import {mkdir,copyFile,stat,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const assets=['logo-light.svg','logo-dark.svg','salad.svg','mascot-happy.svg','mascot-sad.svg','menu-telur-final.webp','menu-pecel-final.webp','menu-ayam-final.webp','resep-telur.webp','resep-pecel.webp','resep-ayam.webp','open-sans-400.ttf','open-sans-600.ttf','open-sans-700.ttf','open-sans-800.ttf','OpenSans-OFL.txt','app-icon-192.png','app-icon-512.png','app-icon-maskable-512.png','apple-touch-icon.png'];
const demo=JSON.parse(await readFile(path.join(root,'chat-demo.json'),'utf8'));
if(demo.mode!=='demo'||!Array.isArray(demo.intents))throw Error('Katalog chat-demo.json tidak valid.');
await writeFile(path.join(root,'chat-demo-data.js'),'// Generated from chat-demo.json; edit the JSON and run npm run build.\n'+'globalThis.SEPIRING_CHAT_DEMO_DATA='+JSON.stringify(demo)+';\n');
await mkdir(path.join(root,'dist','assets'),{recursive:true});
const files=['index.html','styles.css','features.css','chat.css','data.js','motion.js','features.js','app.js','chat-demo.json','chat-demo-data.js','chat-demo-engine.js','chat.js','pwa.js','manifest.webmanifest',...assets.map(file=>'assets/'+file)];
for(const file of files){const source=path.join(root,file);if((await stat(source)).size===0)throw Error('Berkas kosong: '+file);await copyFile(source,path.join(root,'dist',file));}
const worker=await readFile(path.join(root,'sw.js'),'utf8');
const version=createHash('sha256').update(worker);
for(const file of files)version.update(await readFile(path.join(root,file)));
await writeFile(path.join(root,'dist','sw.js'),worker.replace('sepiring-shell-dev','sepiring-shell-'+version.digest('hex').slice(0,16)));
console.log('Paket hosting siap: dist/ — unggah seluruh isinya.');
