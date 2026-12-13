'use strict';
(()=>{
 const svg=(body)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
 const icons={chat:svg('<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-9.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="m13 5 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>'),close:svg('<path d="m6 6 12 12M18 6 6 18"/>'),send:svg('<path d="m5 12 7-7 7 7M12 5v15"/>'),clear:svg('<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'),stop:svg('<rect x="6" y="6" width="12" height="12" rx="2"/>')};
 const launcher=document.createElement('button');
 launcher.id='ai-launcher';launcher.className='ai-launcher';launcher.type='button';launcher.setAttribute('aria-label','Tanya AI');launcher.setAttribute('aria-haspopup','dialog');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','ai-chat');launcher.innerHTML=icons.chat+'<span>Tanya AI</span>';
 const panel=document.createElement('dialog');panel.id='ai-chat';panel.className='ai-chat';panel.setAttribute('aria-labelledby','ai-chat-title');
 panel.innerHTML='<header class="ai-chat-header"><span class="ai-avatar">'+icons.chat+'</span><div><h2 id="ai-chat-title">Tanya SEPIRING</h2><p id="ai-connection"><i></i>Mode demo · jawaban otomatis</p></div><button type="button" class="ai-icon-button" id="ai-clear" aria-label="Hapus percakapan">'+icons.clear+'</button><button type="button" class="ai-icon-button" id="ai-close" aria-label="Tutup chat">'+icons.close+'</button></header><div class="ai-clear-confirm" id="ai-clear-confirm" hidden><span>Hapus percakapan di tab ini?</span><button type="button" id="ai-keep">Batal</button><button type="button" id="ai-confirm-clear">Hapus</button></div><div class="ai-feed" id="ai-feed" role="log" aria-label="Percakapan dengan AI" aria-live="polite" aria-relevant="additions text"><section class="ai-welcome" id="ai-welcome"><span class="ai-welcome-icon">'+icons.chat+'</span><p class="ai-eyebrow">TEMAN PIKIR UNTUK HARIMU</p><h3>Mau dibantu apa hari ini?</h3><p>Uang makan, ide menu, atau rutinitas sehat. Kita pikirkan pelan-pelan.</p><div class="ai-suggestions"><button type="button" data-ai-prompt="Bantu aku mengatur uang makan selama seminggu. Apa yang perlu aku siapkan?"><span>Rp</span>Atur uang makan</button><button type="button" data-ai-prompt="Beri ide menu sederhana dan hemat untuk mahasiswa, dengan perkiraan biaya."><span>♧</span>Ide menu hemat</button><button type="button" data-ai-prompt="Bantu aku membuat rutinitas makan dan minum yang mudah diikuti di sela kuliah."><span>♡</span>Rutinitas sehat</button><button type="button" data-ai-prompt="Bagaimana menyisipkan jalan santai atau peregangan di sela jadwal kuliah yang padat?"><span>↗</span>Gerak ringan</button></div><p class="ai-welcome-note">Pilih topik atau tulis pertanyaanmu sendiri.</p></section><div id="ai-messages"></div><div id="ai-typing" class="ai-typing" hidden><span></span><span></span><span></span><small>Menyiapkan jawaban demo…</small></div><div class="ai-chat-error" id="ai-chat-error" role="alert" hidden><p></p><button type="button" id="ai-retry">Coba lagi</button></div></div><footer class="ai-chat-footer"><label class="ai-context-choice"><input type="checkbox" id="ai-context"><span>Gunakan ringkasan anggaran & aktivitas</span></label><form id="ai-chat-form"><label class="ai-sr-only" for="ai-input">Pesan untuk AI</label><textarea id="ai-input" rows="1" maxlength="1500" placeholder="Tanyakan sesuatu…" enterkeyhint="send"></textarea><button type="submit" class="ai-send" id="ai-send" aria-label="Kirim pesan" disabled>'+icons.send+'</button><button type="button" class="ai-send ai-stop" id="ai-stop" aria-label="Batalkan pengiriman" hidden>'+icons.stop+'</button></form><p class="ai-disclaimer">Mode demo: respons contoh, bukan AI sungguhan atau diagnosis medis.</p></footer>';
 document.body.append(launcher,panel);
 const $=s=>panel.querySelector(s),input=$('#ai-input'),feed=$('#ai-feed'),messagesEl=$('#ai-messages'),errorEl=$('#ai-chat-error'),send=$('#ai-send'),stop=$('#ai-stop');
 const demo=globalThis.SepiringDemoChat.createResponder(globalThis.SEPIRING_CHAT_DEMO_DATA);
 let demoMemory={};
 const followups=document.createElement('div');followups.id='ai-followups';followups.className='ai-followups';followups.setAttribute('aria-label','Contoh pertanyaan lanjutan');$('#ai-messages').after(followups);
 const catalog=globalThis.SEPIRING_CHAT_DEMO_DATA;
 $('#ai-welcome h3').textContent=catalog.welcome.title;$('#ai-welcome>p:not(.ai-eyebrow)').textContent=catalog.welcome.description;$('.ai-welcome-note').textContent=catalog.welcome.note;
 $('.ai-suggestions').replaceChildren();for(const prompt of catalog.quickPrompts){const button=document.createElement('button');button.type='button';button.dataset.aiPrompt=prompt.prompt;const mark=document.createElement('span');mark.textContent=prompt.icon;button.append(mark,document.createTextNode(prompt.label));$('.ai-suggestions').append(button);}
 let messages=[],controller=null,busy=false,requestId=0,failedMessage=null,lastFocus=null,lockedScrollY=0,previousOverflow='';
 function layout(){
  const nav=document.querySelector('#navigation'),dock=document.querySelector('.mobile-action-dock'),mobile=innerWidth<768;
  const navHeight=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().height:0;
  const dockHeight=dock&&getComputedStyle(dock).position==='fixed'?dock.getBoundingClientRect().height:0;
  launcher.style.bottom=(mobile?navHeight+dockHeight+14:24)+'px';
  const vv=window.visualViewport,vh=vv?.height||innerHeight,offset=vv?.offsetTop||0,keyboard=Math.max(0,innerHeight-vh-offset);
  panel.style.setProperty('--ai-vh',vh+'px');panel.style.setProperty('--ai-room',keyboard>150?'24px':mobile?'110px':'110px');
  panel.style.bottom=(keyboard>150?keyboard+8:mobile?navHeight+12:86)+'px';
 }
 new MutationObserver(layout).observe(document.querySelector('#app'),{attributes:true,attributeFilter:['class','style','data-page']});
 window.addEventListener('resize',layout);window.visualViewport?.addEventListener('resize',layout);window.visualViewport?.addEventListener('scroll',layout);layout();
 function bottom(){const latest=messagesEl.lastElementChild;if(messages.at(-1)?.role==='assistant'&&latest){feed.scrollTop+=latest.getBoundingClientRect().top-feed.getBoundingClientRect().top-10;}else feed.scrollTop=messages.length||!errorEl.hidden?feed.scrollHeight:0;}
 function setBusy(value){busy=value;send.hidden=value;stop.hidden=!value;send.disabled=!input.value.trim();$('#ai-typing').hidden=!value;$('#ai-chat-form').setAttribute('aria-busy',String(value));}
 function resetInput(){input.style.height='auto';input.style.height=Math.min(104,input.scrollHeight)+'px';send.disabled=!input.value.trim();}
 function renderMessages(){
  while(messagesEl.children.length>messages.length)messagesEl.lastElementChild.remove();$('#ai-welcome').hidden=messages.length>0;
  for(const [index,m] of messages.entries()){if(messagesEl.children[index])continue;const item=document.createElement('article');item.className='ai-message '+m.role;const name=document.createElement('span');name.className='ai-message-name';name.textContent=m.role==='user'?'Kamu':'SEPIRING · Demo';const text=document.createElement('p');text.textContent=m.content;item.append(name,text);messagesEl.append(item);}
  $('#ai-clear').disabled=!messages.length;bottom();
 }
 function checkAvailability(){const label=$('#ai-connection');label.replaceChildren();const dot=document.createElement('i');dot.className='connected';label.append(dot,document.createTextNode('Mode demo · jawaban otomatis'));}
 function open(){
  if(panel.open)return;lastFocus=document.activeElement;lockedScrollY=scrollY;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  panel.showModal();launcher.setAttribute('aria-expanded','true');layout();$('#ai-close').focus({preventScroll:true});bottom();checkAvailability();
 }
 function close(){panel.close();document.body.style.overflow=previousOverflow;launcher.setAttribute('aria-expanded','false');$('#ai-clear-confirm').hidden=true;scrollTo({top:lockedScrollY,behavior:'instant'});if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});}
 function context(){
  if(!$('#ai-context').checked)return undefined;
  try{const d=wellnessDay();return {budget:state.budget,balance:balance(),daily:Math.round(daily()),daysLeft:planDaysLeft(),water:d.water,waterGoal:state.wellness.waterGoal,glassMl:state.wellness.glassMl,mealsDone:state.wellness.meals.filter(m=>d.done[m.id]).length,walkMinutes:state.wellness.movements.filter(m=>d.done[m.id]).reduce((sum,m)=>sum+m.duration,0)};}catch{return undefined;}
 }
 async function ask(retry=false){
  if(busy)return;
  let record;
  if(retry&&failedMessage){record=failedMessage;record.status='pending';}
  else{const text=input.value.trim();if(!text)return;record={role:'user',content:text,status:'pending'};messages.push(record);input.value='';resetInput();}
  failedMessage=null;errorEl.hidden=true;$('#ai-followups').replaceChildren();renderMessages();setBusy(true);bottom();
  const activeController=new AbortController();controller=activeController;const myId=++requestId;
  try{
   const result=demo.respond(record.content,{memory:demoMemory,context:context()});
   await new Promise((resolve,reject)=>{
    const cancel=()=>{clearTimeout(timer);reject(new DOMException('Dibatalkan','AbortError'));};
    const timer=setTimeout(()=>{activeController.signal.removeEventListener('abort',cancel);resolve();},450);
    activeController.signal.addEventListener('abort',cancel,{once:true});
   });
   if(myId!==requestId)return;
   demoMemory=result.memory;record.status='sent';messages.push({role:'assistant',content:result.reply,status:'sent'});renderMessages();
   for(const prompt of result.followUps){const button=document.createElement('button');button.type='button';button.dataset.aiPrompt=prompt;button.textContent=prompt;$('#ai-followups').append(button);}
  }catch(error){
   if(myId!==requestId)return;
   record.status='failed';failedMessage=record;errorEl.querySelector('p').textContent=activeController.signal.aborted?'Jawaban demo dibatalkan. Kamu bisa mencoba lagi.':'Jawaban demo belum tersedia. Coba pertanyaan lain atau muat ulang halaman.';errorEl.hidden=false;
  }finally{if(myId===requestId){controller=null;setBusy(false);bottom();}}
 }
 launcher.addEventListener('click',open);$('#ai-close').addEventListener('click',close);
 panel.addEventListener('cancel',e=>{e.preventDefault();close();});panel.addEventListener('click',e=>{if(e.target===panel)close();});
 panel.addEventListener('click',e=>{const suggestion=e.target.closest('[data-ai-prompt]');if(suggestion){input.value=suggestion.dataset.aiPrompt;resetInput();input.focus();}});
 input.addEventListener('input',resetInput);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask();}});
 $('#ai-chat-form').addEventListener('submit',e=>{e.preventDefault();ask();});
 stop.addEventListener('click',()=>controller?.abort('user'));
 $('#ai-retry').addEventListener('click',()=>ask(true));
 $('#ai-clear').addEventListener('click',()=>{$('#ai-clear-confirm').hidden=false;$('#ai-keep').focus();});
 $('#ai-keep').addEventListener('click',()=>{$('#ai-clear-confirm').hidden=true;$('#ai-clear').focus();});
 $('#ai-confirm-clear').addEventListener('click',()=>{requestId++;controller?.abort();controller=null;messages=[];failedMessage=null;demoMemory={};$('#ai-followups').replaceChildren();input.value='';resetInput();errorEl.hidden=true;$('#ai-clear-confirm').hidden=true;setBusy(false);renderMessages();input.focus();});
 document.addEventListener('click',e=>{if(e.target.closest('[data-action="confirm-delete-data"]')){requestId++;controller?.abort();messages=[];failedMessage=null;demoMemory={};$('#ai-followups').replaceChildren();errorEl.hidden=true;setBusy(false);renderMessages();}});
 renderMessages();
})();
