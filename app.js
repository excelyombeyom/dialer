/* لوحة اتصال محمد — بياناتك على تليفونك */
const KEY='mdialer.v1';
const APP_VERSION='5';
async function hardRefresh(){
  try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister()}catch(e){}
  try{const ks=await caches.keys();for(const k of ks)await caches.delete(k)}catch(e){}
  location.href=location.pathname+'?v='+Date.now();
}
const THEMES=[
 {id:'barca',name:'برشلونة',note:'أزرق وأحمر وذهبي',c:['#004D98','#A50044','#E9C672']},
 {id:'ahly',name:'الأهلي',note:'أحمر وأسود',c:['#D31A1E','#0B0708','#FFFFFF']},
 {id:'modern',name:'حديث',note:'نعناعي وهادي',c:['#35E0A1','#0A0E0D','#EAF6F1']},
 {id:'classic',name:'كلاسيك',note:'حبر وورق',c:['#C8A96A','#14100C','#F2E4C6']},
 {id:'iphone',name:'آيفون',note:'فاتح ونظيف',c:['#0A84FF','#F2F2F7','#111114']},
 {id:'glass',name:'زجاج',note:'بنفسجي ملوّن',c:['#8B7CFF','#FF5CB4','#FFFFFF']},
 {id:'gold',name:'ذهبي',note:'فخم',c:['#F3D07A','#120C02','#9C7A2C']}
];
const DEFAULTS={contacts:[],recent:[],theme:'barca'};
let S=load(),typed='',q='';
let TAB=(['pad','contacts','fav','themes'].includes(location.hash.slice(1))?location.hash.slice(1):'pad');
function load(){try{const r=localStorage.getItem(KEY);if(!r)return structuredClone(DEFAULTS);return Object.assign(structuredClone(DEFAULTS),JSON.parse(r))}catch(e){return structuredClone(DEFAULTS)}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const $=s=>document.querySelector(s);
function applyTheme(){document.documentElement.dataset.theme=S.theme||'barca'}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
function norm(p){return String(p||'').replace(/[^\d+*#]/g,'')}
function initial(n){n=String(n||'').trim();return n?n[0]:'•'}
function fmtPhone(p){p=String(p||'');if(p.length<=4)return p;
  if(p.startsWith('+'))return p.slice(0,3)+' '+p.slice(3).replace(/(\d{3})(?=\d)/g,'$1 ').trim();
  return p.replace(/(\d{4})(?=\d)/g,'$1 ').trim()}

/* ---------- keypad ---------- */
const KEYS=[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['*',''],['0','+'],['#','']];
function padView(){
  return `<div class="pad">${KEYS.map(([d,l])=>`<button class="key ${d==='*'||d==='#'?'sym':''}" data-key="${d}"><span class="d">${d}</span><span class="l">${l}</span></button>`).join('')}</div>
  <div class="actions">
    <div class="side ${typed?'':'empty'}" data-back><svg viewBox="0 0 24 24"><path d="M20 6H9L3 12l6 6h11a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="m13 9 6 6M19 9l-6 6"/></svg></div>
    <button class="call" data-call aria-label="اتصل"><svg viewBox="0 0 24 24"><path d="M6.6 3h3l1.6 4.3-2.1 1.6a12 12 0 0 0 6 6l1.6-2.1L21 14.4v3A2.6 2.6 0 0 1 18.4 20C10.9 20 4 13.1 4 5.6A2.6 2.6 0 0 1 6.6 3z"/></svg></button>
    <div class="side ${typed?'':'empty'}" data-addquick><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div>
  </div>
  ${S.recent.length?`<section class="card" style="margin-top:14px"><div class="sec"><h2>اتصالات قريبة</h2><div class="rule"></div><div class="tag">${S.recent.length}</div></div>
    ${S.recent.slice(0,4).map(r=>`<div class="person" data-callnum="${esc(r.tel)}"><div class="av">${esc(initial(r.name||r.tel))}</div>
      <div><div class="nm">${esc(r.name||fmtPhone(r.tel))}</div><div class="tl">${esc(fmtPhone(r.tel))}</div></div>
      <span class="star">↗</span></div>`).join('')}</section>`:''}`;
}
function contactsView(){
  const list=S.contacts.slice().sort((a,b)=>a.name.localeCompare(b.name,'ar'));
  const shown=q?list.filter(c=>c.name.includes(q)||norm(c.tel).includes(norm(q))):list;
  return `<section class="card">
    <div class="sec"><h2>أسماءك</h2><div class="rule"></div><div class="tag">${S.contacts.length?S.contacts.length+' اسم':'فاضية'}</div></div>
    <button class="addbtn" data-pick>+ ضيف من جهات اتصال الموبايل<small>تختار الأسماء اللي تحبها مرة واحدة وتفضل محفوظة هنا</small></button>
    <button class="addbtn" data-manual style="margin-top:8px">+ اكتب اسم ورقم بنفسك</button>
    ${S.contacts.length?`<input id="qBox" placeholder="دوّر باسم أو رقم" value="${esc(q)}" style="margin-top:12px">`:''}
    ${shown.length?shown.map(c=>`<div class="person" data-person="${c.id}">
      <div class="av">${esc(initial(c.name))}</div>
      <div style="flex:1;min-width:0"><div class="nm">${esc(c.name)}</div><div class="tl">${esc(fmtPhone(c.tel))}</div></div>
      <span class="star ${c.fav?'on':''}" data-fav="${c.id}">★</span></div>`).join(''):(S.contacts.length?'<div class="empty2" style="margin-top:12px">مفيش اسم بالبحث ده.</div>':'<div class="empty2" style="margin-top:12px">لسه مفيش أسماء. دوس «ضيف من جهات اتصال الموبايل» واختار اللي تحبهم.</div>')}
  </section>`;
}
function themesView(){
  return `<section class="card">
    <div class="sec"><h2>شكل التطبيق</h2><div class="rule"></div><div class="tag">${THEMES.length} أشكال</div></div>
    <div class="tgrid">${THEMES.map(t=>`<div class="tcard ${S.theme===t.id?'on':''}" data-pick-theme="${t.id}">
      <div class="tswatch" style="background:${t.c[1]}">${t.c.map(c=>`<i style="background:${c}"></i>`).join('')}</div>
      <div class="tname">${t.name}</div><div class="tnote">${t.note}</div></div>`).join('')}</div>
    <p class="hint">الشكل اللي تختاره بيفضل زي ما هو لما تقفل التطبيق وتفتحه تاني.</p>
    <button class="btn ghost" data-refresh style="margin-top:8px">تحديث التطبيق</button>
    <div style="text-align:center;font-size:10px;color:var(--muted);margin-top:8px">النسخة ${APP_VERSION}</div></section>`;
}
function favView(){
  const favs=S.contacts.filter(c=>c.fav);
  return `<section class="card">
    <div class="sec"><h2>المفضلة</h2><div class="rule"></div><div class="tag">${favs.length?favs.length+' أشخاص':'فاضية'}</div></div>
    ${favs.length?`<div class="favs">${favs.map(c=>`<div class="fav" data-callnum="${esc(c.tel)}"><div class="av">${esc(initial(c.name))}</div><div class="nm">${esc(c.name)}</div></div>`).join('')}</div>`
    :'<div class="empty2">دوس ★ جنب أي اسم في «الأسماء» وهو يظهر هنا.</div>'}
  </section>`;
}
function render(){
  applyTheme();
  const n=$('#numLine'),w=$('#whoLine'),disp=document.querySelector('.display');
  disp.style.display=TAB==='pad'?'':'none';
  if(TAB!=='pad'){w.textContent='';}
  else if(typed){n.classList.remove('empty');n.textContent=typed;
    const hit=S.contacts.find(c=>typed.length>=3&&(norm(c.tel).endsWith(typed)||norm(c.tel).startsWith(typed)));
    w.textContent=hit?hit.name:'';}
  else{n.classList.add('empty');n.textContent='اكتب رقم أو اختار اسم';w.textContent='';}
  $('#view').innerHTML=TAB==='pad'?padView():TAB==='contacts'?contactsView():TAB==='themes'?themesView():favView();
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===TAB));
  save();
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;history.replaceState(null,'','#'+TAB);render()});

/* ---------- sheet ---------- */
const sheet=$('#sheet'),box=$('#sheetBox');
function closeSheet(){sheet.classList.remove('open');box.innerHTML=''}
sheet.onclick=e=>{if(e.target===sheet)closeSheet()};
function openSheet(html,wire){
  box.innerHTML=html;sheet.classList.add('open');
  box.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheet);
  if(wire)wire();
}
function callPerson(c){
  openSheet(`<h3>${esc(c.name)}</h3><p class="sub2">${esc(fmtPhone(c.tel))}</p>
    <button class="btn" data-do="call">اتصل</button>
    <button class="btn ghost" data-do="sms">ابعت رسالة</button>
    <button class="btn ghost" data-do="fav">${c.fav?'شيل من المفضلة':'ضيف للمفضلة'}</button>
    <button class="btn ghost" data-do="edit">تعديل الاسم أو الرقم</button>
    <button class="btn warn" data-do="del">امسح الاسم</button>
    <button class="btn ghost" data-close>إلغاء</button>`,()=>{
    box.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>{
      const d=b.dataset.do;
      if(d==='call'){dial(c.tel,c.name);closeSheet()}
      else if(d==='sms'){location.href='sms:'+norm(c.tel);closeSheet()}
      else if(d==='fav'){c.fav=!c.fav;closeSheet();render()}
      else if(d==='edit'){closeSheet();editContact(c)}
      else if(d==='del'){closeSheet();delContact(c)}
    });
  });
}
function dial(tel,name){
  if(!tel)return;
  S.recent=[{tel:norm(tel),name:name||'',at:Date.now()},...S.recent.filter(r=>norm(r.tel)!==norm(tel))].slice(0,12);
  save();
  location.href='tel:'+norm(tel);
}
function editContact(c){
  openSheet(`<h3>تعديل الاسم</h3>
    <div class="field"><label>الاسم</label><input id="eName" value="${esc(c.name)}"></div>
    <div class="field"><label>الرقم</label><input class="numIn" id="eTel" inputmode="tel" value="${esc(c.tel)}"></div>
    <button class="btn" data-save>احفظ</button><button class="btn ghost" data-close>إلغاء</button>`,()=>{
    box.querySelector('[data-save]').onclick=()=>{
      const nm=$('#eName').value.trim(),tl=norm($('#eTel').value);
      if(!tl)return;c.name=nm||fmtPhone(tl);c.tel=tl;closeSheet();render()};
  });
}
function delContact(c){
  openSheet(`<h3>تمسح ${esc(c.name)}؟</h3><p class="hint">ده بيمسح الاسم من التطبيق بس، مش من جهات اتصال الموبايل.</p>
    <button class="btn warn" data-yes>امسح</button><button class="btn ghost" data-close>إلغاء</button>`,()=>{
    box.querySelector('[data-yes]').onclick=()=>{S.contacts=S.contacts.filter(x=>x.id!==c.id);closeSheet();render()};
  });
}
function manualAdd(prefill){
  openSheet(`<h3>اسم جديد</h3>
    <div class="field"><label>الاسم</label><input id="nName" value="${esc(prefill||'')}" placeholder="مثلاً: أحمد"></div>
    <div class="field"><label>الرقم</label><input class="numIn" id="nTel" inputmode="tel" value="" placeholder="01xxxxxxxxx"></div>
    <button class="btn" data-save>احفظ</button><button class="btn ghost" data-close>إلغاء</button>`,()=>{
    box.querySelector('[data-save]').onclick=()=>{
      const nm=$('#nName').value.trim(),tl=norm($('#nTel').value);
      if(!tl){$('#nTel').focus();return}
      S.contacts.push({id:uid(),name:nm||fmtPhone(tl),tel:tl,fav:false});typed='';closeSheet();render()};
  });
}
async function pickContacts(){
  if(!('contacts' in navigator&&'ContactsManager' in window)){
    openSheet(`<h3>متصفحك مش بيسمح بالاختيار من جهات الاتصال</h3>
      <p class="hint">افتح التطبيق من كروم على الأندرويد. وتقدر تضيف الاسم والرقم بإيدك دلوقتي.</p>
      <button class="btn" data-manual2>اكتب اسم ورقم</button><button class="btn ghost" data-close>تمام</button>`,()=>{
      box.querySelector('[data-manual2]').onclick=()=>{closeSheet();manualAdd('')};
    });
    return;
  }
  try{
    const picked=await navigator.contacts.select(['name','tel'],{multiple:true});
    let added=0;
    for(const p of picked){
      const nm=(p.name&&p.name[0])||'';
      const tels=(p.tel||[]).map(norm).filter(Boolean);
      if(!tels.length)continue;
      const tel=tels[0];
      if(S.contacts.some(c=>norm(c.tel)===tel))continue;
      S.contacts.push({id:uid(),name:nm||fmtPhone(tel),tel,fav:false});added++;
    }
    render();
    if(added)openSheet(`<h3>تم ${added>1?'إضافة':'إضافة'} ${added} ${added>1?'أسماء':'اسم'}</h3>
      <p class="hint">الأسماء محفوظة في التطبيق. دوس ★ جنب أي اسم يبقى في المفضلة.</p>
      <button class="btn" data-close>تمام</button>`);
  }catch(e){/* المستخدم قفل الاختيار */}
}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{
  const k=e.target.closest('[data-key]');
  if(k){typed+=k.dataset.key;if(typed.length>18)typed=typed.slice(0,18);render();return}
  if(e.target.closest('[data-back]')){typed=typed.slice(0,-1);render();return}
  if(e.target.closest('[data-call]')){if(typed)dial(typed,S.contacts.find(c=>norm(c.tel)===norm(typed))?.name||'');return}
  if(e.target.closest('[data-addquick]')){manualAdd('');return}
  const cn=e.target.closest('[data-callnum]');
  if(cn){const tel=cn.dataset.callnum;dial(tel,S.contacts.find(c=>norm(c.tel)===norm(tel))?.name||'');return}
  const fv=e.target.closest('[data-fav]');
  if(fv){const c=S.contacts.find(x=>x.id===fv.dataset.fav);if(c){c.fav=!c.fav;render()}return}
  const p=e.target.closest('[data-person]');
  if(p){const c=S.contacts.find(x=>x.id===p.dataset.person);if(c)callPerson(c);return}
  if(e.target.closest('[data-refresh]')){hardRefresh();return}
  const tp=e.target.closest('[data-pick-theme]');
  if(tp){S.theme=tp.dataset.pickTheme;render();return}
  if(e.target.closest('[data-pick]')){pickContacts();return}
  if(e.target.closest('[data-manual]')){manualAdd('');return}
});
render();
document.addEventListener('input',e=>{if(e.target.id==='qBox'){q=e.target.value;const v=$('#view');render();const b=$('#qBox');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
setInterval(()=>{if(TAB==='pad'&&!typed)render()},30000);
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
