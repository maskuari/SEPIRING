import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=new URL('../chat-demo-engine.js',import.meta.url),catalogPath=new URL('../chat-demo.json',import.meta.url);
export async function runDemoTests(){
 const catalog=JSON.parse(await readFile(catalogPath,'utf8')),sandbox={};vm.runInNewContext(await readFile(source,'utf8'),sandbox);
 const engine=sandbox.SepiringDemoChat.createResponder(catalog),passed=[];
 const test=(name,fn)=>{fn();passed.push(name);};
 const ask=(text,options)=>engine.respond(text,options);
 test('Katalog valid dengan topik unik dan prompt lengkap',()=>{assert.ok(catalog.intents.length>=10);assert.equal(new Set(catalog.intents.map(i=>i.id)).size,catalog.intents.length);assert.ok(catalog.quickPrompts.length>0);});
 for(const [question,id] of [
  ['Halo!','greeting'],['haiii','greeting'],['Assalamualaikum','greeting'],['terima kasih ya','thanks'],['kamu AI beneran?','identity'],
  ['Bagaimana mencatat pengeluaran?','record'],['Bagaimana mengedit transaksi?','edit_record'],['Bagaimana melihat rekap?','recap'],
  ['Ada ide menu hemat untuk anak kos?','menu'],['mau masak sendiri','recipe'],['menu tanpa daging','vegetarian'],['belanja bahan apa?','grocery'],
  ['Aku lupa makan','skipped_meal'],['Sarapan apa?','breakfast'],['Sudah minum berapa?','hydration'],['Mau jalan santai','exercise'],
  ['Bagaimana melakukan peregangan?','stretch'],['Bantu susun rutinitas saat kuliah','routine'],['Bagaimana mengatur pengingat?','reminder'],
  ['Cara check-in suasana hati?','mood'],['Aku sedang capek dan stres','stress'],['Sering begadang','sleep'],
  ['Bagaimana mengatur preferensi makanan?','preferences'],['Bagaimana lihat lokasi mitra?','map'],['uang habis','budget_empty'],
  ['hari ini cerah','fallback'],['siapa juara bola?','fallback']
 ])test('Topik: '+question,()=>assert.equal(ask(question).intent,id));
 test('Nominal rb, ribu, titik, desimal juta menghasilkan hitungan yang benar',()=>{for(const text of ['200rb untuk 7 hari','Rp200.000 untuk seminggu','200.000 untuk seminggu','200 ribu untuk 7 hari']){assert.match(ask(text).reply,/Rp28\.571/);assert.match(ask(text).reply,/7 hari/);}assert.match(ask('Rp1,5 juta untuk 30 hari').reply,/Rp50\.000/);});
 test('Percakapan lanjut: dana dulu lalu hari',()=>{const first=ask('Aku punya uang makan 200 ribu');assert.equal(first.memory.pending,'days');assert.match(first.reply,/berapa hari/);const next=ask('7 hari',{memory:first.memory});assert.match(next.reply,/Rp28\.571/);assert.equal(next.memory.days,7);const changed=ask('kalau 10 hari?',{memory:next.memory});assert.match(changed.reply,/Rp20\.000/);});
 test('Percakapan lanjut: durasi dulu lalu dana',()=>{const first=ask('Atur uang makan untuk seminggu');assert.equal(first.memory.pending,'amount');const next=ask('Rp200.000',{memory:first.memory});assert.match(next.reply,/Rp28\.571/);});
 test('Anggaran dan durasi di luar batas ditolak',()=>{for(const text of ['Rp0 untuk 7 hari','Rp-50000 untuk 7 hari','Rp50000 untuk 0 hari','Rp50000 untuk 999 hari','Rp2000000000 untuk 7 hari'])assert.match(ask(text).reply,/Rp1–Rp1\.000\.000\.000/);});
 test('Ringkasan saldo hanya digunakan jika diberikan',()=>{assert.doesNotMatch(ask('Berapa sisa anggaranku?').reply,/Rp210\.000/);const ctx={balance:210000,daily:30000,daysLeft:7,water:2,waterGoal:8,glassMl:250};assert.match(ask('Berapa sisa anggaranku?',{context:ctx}).reply,/Rp210\.000/);assert.match(ask('Atur uang makan',{context:ctx}).reply,/Rp30\.000/);assert.match(ask('Sudah minum berapa?',{context:ctx}).reply,/2 dari target pribadi 8/);});
 test('Pertanyaan kesehatan tetap mendapat batasan demo meskipun ada nominal',()=>{const result=ask('Aku pusing, uang 200rb untuk 7 hari');assert.equal(result.intent,'health_concern');assert.doesNotMatch(result.reply,/Rp28/);});
 test('Variasi jawaban dapat diminta dengan yang lain',()=>{const first=ask('Ide menu hemat');const next=ask('yang lain',{memory:first.memory});assert.equal(next.intent,'menu');assert.notEqual(next.reply,first.reply);});
 test('Teks berbahaya tidak dieksekusi oleh mesin pencocokan',()=>{const result=ask('<script>alert(1)</script>');assert.equal(result.intent,'fallback');assert.ok(result.reply);});
 test('Semua jawaban yang terisi tidak menyisakan placeholder',()=>{for(const item of catalog.intents){const result=ask(item.any[0]);assert.ok(result.reply.trim());assert.doesNotMatch(result.reply,/\{[a-zA-Z]+\}/);}});
 return passed;
}
if(globalThis.process?.argv[1]&&globalThis.process.argv[1].replaceAll('\\','/').endsWith('/chat-demo.test.mjs')){
 runDemoTests().then(passed=>console.log(passed.length+' pengujian chat demo JSON lolos.')).catch(error=>{console.error(error);globalThis.process.exitCode=1;});
}
