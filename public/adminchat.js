(function(){
function tok(){try{return sessionStorage.getItem('t')||''}catch(e){return ''}}
function api(a,o){return fetch('/api/chat/'+a,{method:'POST',headers:{'Content-Type':'application/json','x-t':tok()},body:JSON.stringify(o||{})}).then(function(r){if(r.status===401)throw new Error('auth');return r.json()})}
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function tm(ts){var d=new Date(ts),n=new Date(),h=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return d.toDateString()===n.toDateString()?h:d.toLocaleDateString([],{day:'2-digit',month:'short'})+' '+h}
function lk(p,text){String(text).split(/(https?:\/\/[^\s]+)/).forEach(function(s){if(/^https?:\/\//.test(s)&&s.indexOf(location.origin+'/')===0){var a=el('a','color:#8ab4ff;word-break:break-all',s);a.href=s;a.target='_blank';a.rel='noopener noreferrer';p.appendChild(a)}else p.appendChild(document.createTextNode(s))})}
function beep(){try{var C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.1;o.start();setTimeout(function(){o.stop();c.close()},200)}catch(e){}try{if(navigator.vibrate)navigator.vibrate(200)}catch(e){}}
var base=document.title.replace(/^\(\d+\)\s*/,''),open=false,cur=null,shown=0,busy=false,lastU=-1;
var fab=el('button','position:fixed;right:16px;bottom:16px;z-index:2147482000;width:58px;height:58px;border-radius:50%;border:1px solid #c9a24d;background:#1b1b1b;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5);display:none','💬');
var badge=el('span','position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:10px;font-size:12px;padding:1px 6px;display:none','0');
fab.appendChild(badge);
var ov=el('div','position:fixed;left:0;right:0;top:0;height:100%;z-index:2147483000;display:none;flex-direction:column;background:#1b1b1b;color:#fff;font:15px/1.4 sans-serif');
var hd=el('div','display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(128,128,128,.4)');
var bk=el('button','background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:4px 8px;display:none','←');
var ttl=el('b','flex:1;font-size:17px','💬 Ujumbe wa wateja');
var dl=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px;display:none','🗑');
var cl=el('button','background:none;border:0;color:#fff;font-size:22px;cursor:pointer;padding:4px 8px','✕');
hd.appendChild(bk);hd.appendChild(ttl);hd.appendChild(dl);hd.appendChild(cl);
var lst=el('div','flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px');
var foot=el('div','display:none;gap:8px;padding:10px 12px;border-top:1px solid rgba(128,128,128,.4);align-items:flex-end');
var box=el('textarea','flex:1;resize:none;padding:10px;border-radius:12px;border:1px solid #666;background:transparent;color:#fff;font:inherit;box-sizing:border-box;max-height:120px');
box.rows=1;box.placeholder='Andika jibu...';box.maxLength=1000;
box.oninput=function(){box.style.height='auto';box.style.height=Math.min(box.scrollHeight,120)+'px'};
var sb=el('button','padding:10px 16px;border-radius:12px;border:1px solid #c9a24d;background:transparent;color:#fff;font:inherit;cursor:pointer','Tuma');
foot.appendChild(box);foot.appendChild(sb);
ov.appendChild(hd);ov.appendChild(lst);ov.appendChild(foot);
document.body.appendChild(fab);document.body.appendChild(ov);
if(window.visualViewport){var fit=function(){var v=window.visualViewport;ov.style.height=v.height+'px';ov.style.top=v.offsetTop+'px'};window.visualViewport.addEventListener('resize',fit);window.visualViewport.addEventListener('scroll',fit);fit()}
function setOpen(o){open=o;ov.style.display=o?'flex':'none';fab.style.display=(!o&&tok())?'block':'none';document.body.style.overflow=o?'hidden':''}
function renderList(items){
lst.replaceChildren();
if(!items.length){lst.appendChild(el('div','opacity:.7;text-align:center;margin-top:30px','Hakuna ujumbe bado.'));return}
items.forEach(function(t){
var r=el('button','display:block;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid rgba(128,128,128,.5);background:'+(t.unread?'rgba(201,162,77,.18)':'transparent')+';color:#fff;font:inherit;cursor:pointer;flex-shrink:0');
var top=el('div','display:flex;justify-content:space-between;gap:8px;font-size:12px;opacity:.8');
top.appendChild(el('span','',(t.ctx||'').split('\n').slice(1).join(' · ').slice(0,60)||'Mteja'));
top.appendChild(el('span','white-space:nowrap',tm(t.last)+(t.unread?'  🔴'+t.unread:'')));
r.appendChild(top);
r.appendChild(el('div','margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap',(t.from==='a'?'Wewe: ':'')+t.snip));
r.onclick=function(){openThread(t.id)};
lst.appendChild(r)})}
function addMsg(m){
var d;
if(m.f==='s'){d=el('div','align-self:center;max-width:92%;font-size:13px;white-space:pre-wrap;word-break:break-word;border:1px dashed rgba(128,128,128,.6);border-radius:10px;padding:8px 10px');d.appendChild(el('div','opacity:.7;margin-bottom:4px','📋 Taarifa za oda'));var s=el('div');lk(s,m.t);d.appendChild(s)}
else{var me=m.f==='a';d=el('div','max-width:80%;padding:8px 12px;border-radius:14px;white-space:pre-wrap;word-break:break-word;align-self:'+(me?'flex-end':'flex-start')+';background:'+(me?'rgba(201,162,77,.28)':'rgba(128,128,128,.28)'));var s2=el('div');if(m.f==='b')d.appendChild(el('div','font-size:11px;opacity:.7;margin-bottom:3px','\uD83E\uDD16 Menyu otomatiki'));lk(s2,m.t);d.appendChild(s2);d.appendChild(el('div','font-size:11px;opacity:.6;margin-top:3px;text-align:right',tm(m.ts)))}
lst.appendChild(d)}
function loadT(){
if(!cur||busy)return;busy=true;var id=cur;
api('get',{id:id,after:shown}).then(function(r){
if(cur!==id)return;
if(!r||!r.ok){toList();return}
if(r.msgs.length){r.msgs.forEach(addMsg);shown=r.n;lst.scrollTop=lst.scrollHeight}
}).catch(function(){}).then(function(){busy=false})}
function openThread(id){if(hs<2){history.pushState({adm:2},'');hs=2}cur=id;shown=0;lst.replaceChildren();bk.style.display='block';dl.style.display='block';dla.style.display='none';foot.style.display='flex';ttl.textContent='Mazungumzo';busy=false;loadT()}
function toList(){cur=null;bk.style.display='none';dl.style.display='none';dla.style.display='block';foot.style.display='none';ttl.textContent='💬 Ujumbe wa wateja';lst.replaceChildren();refresh()}
function refresh(){
if(!tok()){fab.style.display='none';return}
api('list').then(function(r){
if(!r||!r.ok)return;
var u=r.unread||0;
if(!open)fab.style.display='block';
badge.style.display=u?'block':'none';badge.textContent=u>9?'9+':String(u);
if(lastU>=0&&u>lastU)beep();
lastU=u;document.title=(u?'('+u+') ':'')+base;
if(open&&!cur)renderList(r.items||[])
}).catch(function(){fab.style.display='none'})}
var hs=0;function goList(){if(hs>=2)history.back();else toList()}window.addEventListener('popstate',function(){var d=(history.state&&history.state.adm)||0;hs=d;if(d<2&&cur)toList();if(d<1&&open)setOpen(false)});fab.onclick=function(){setOpen(true);toList();history.pushState({adm:1},'');hs=1};
cl.onclick=function(){if(hs>0)history.go(-hs);else setOpen(false)};
bk.onclick=goList;
dl.onclick=function(){if(!cur||!confirm('Futa mazungumzo haya?'))return;api('del',{id:cur}).then(function(){goList()})};
sb.onclick=function(){var t=box.value.trim();if(!t||!cur)return;sb.disabled=true;
api('reply',{id:cur,text:t}).then(function(r){if(r&&r.ok){box.value='';box.style.height='auto';loadT()}else alert('Imeshindwa kutuma')}).catch(function(){alert('Imeshindwa kutuma')}).then(function(){sb.disabled=false})};
var bgb=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px','🖼');
var bgx=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px','🚫');
var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.style.display='none';
hd.insertBefore(bgb,dl);hd.insertBefore(bgx,dl);
var avb=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px','\uD83D\uDC64');
var fa=document.createElement('input');fa.type='file';fa.accept='image/*';fa.style.display='none';
hd.insertBefore(avb,dl);
var dla=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px;display:none','\uD83E\uDDF9');
hd.insertBefore(dla,dl);
dla.onclick=function(){if(!confirm('Futa mazungumzo YOTE ya wateja? Haiwezi kurudishwa.'))return;api('delall',{}).then(function(r){if(r&&r.ok){lastU=0;toList()}else alert('Imeshindwa kufuta')}).catch(function(){alert('Imeshindwa kufuta')})};
var mnb=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px','\uD83D\uDCCB');
hd.insertBefore(mnb,dl);
var mo=el('div','position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483500;display:none;flex-direction:column;background:#1b1b1b;color:#fff;font:14px/1.4 sans-serif');
var mh=el('div','display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(128,128,128,.4)');
mh.appendChild(el('b','flex:1;font-size:16px','Menyu ya kujibu'));
var mx=el('button','background:none;border:0;color:#fff;font-size:22px;cursor:pointer;padding:4px 8px','\u2715');
mh.appendChild(mx);
var mt=el('textarea','flex:1;margin:10px;padding:10px;border-radius:10px;border:1px solid #666;background:#111;color:#fff;font:13px/1.5 monospace;white-space:pre;overflow:auto;resize:none');
mt.spellcheck=false;
var mf=el('div','display:flex;gap:8px;padding:10px;border-top:1px solid rgba(128,128,128,.4)');
var ms=el('button','flex:1;padding:12px;border-radius:12px;border:1px solid #c9a24d;background:transparent;color:#fff;font:inherit;cursor:pointer','Hifadhi');
var me2=el('button','padding:12px 16px;border-radius:12px;border:1px solid #666;background:transparent;color:#fff;font:inherit;cursor:pointer','Mfano');
mf.appendChild(ms);mf.appendChild(me2);
mo.appendChild(mh);mo.appendChild(mt);mo.appendChild(mf);document.body.appendChild(mo);
function tpl(){var s='# KARIBU\n## Chagua huduma unayohitaji kwa kutuma namba tu\n';for(var i=1;i<=6;i++){s+=i+'. Huduma '+i+'\n';for(var j=1;j<=3;j++)s+='  '+j+'. Chaguo '+i+'.'+j+' | Maelekezo ya mwisho ya '+i+'.'+j+' yaandikwe hapa.\n'}return s}
mnb.onclick=function(){mo.style.display='flex';ms.disabled=true;mt.value='Inapakia...';api('menuget',{}).then(function(r){if(r&&r.ok){mt.value=r.txt;ms.disabled=false}else mt.value='Imeshindwa kupakia'}).catch(function(){mt.value='Imeshindwa kupakia'})};
mx.onclick=function(){mo.style.display='none'};
me2.onclick=function(){if(ms.disabled)return;if(!mt.value.trim()||confirm('Badilisha na mfano?'))mt.value=tpl()};
ms.onclick=function(){ms.disabled=true;api('menuset',{txt:mt.value}).then(function(r){alert(r&&r.ok?'Menyu imehifadhiwa':'Imeshindwa kuhifadhi');if(r&&r.ok)mo.style.display='none'}).catch(function(){alert('Imeshindwa kuhifadhi')}).then(function(){ms.disabled=false})};

avb.onclick=function(){fa.click()};
fa.onchange=function(){var f=fa.files&&fa.files[0];fa.value='';if(!f)return;var im=new Image(),u=URL.createObjectURL(f);
im.onload=function(){var s=Math.min(im.width,im.height),cv=document.createElement('canvas');cv.width=cv.height=256;cv.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,256,256);URL.revokeObjectURL(u);
api('avset',{img:cv.toDataURL('image/jpeg',.85)}).then(function(r){alert(r&&r.ok?'Profile picha imewekwa':'Imeshindwa kuweka')}).catch(function(){alert('Imeshindwa kuweka')})};
im.onerror=function(){alert('Picha haisomeki')};im.src=u};

bgb.onclick=function(){fi.click()};
bgx.onclick=function(){if(!confirm('Ondoa picha ya background?'))return;api('bgset',{img:''}).then(function(r){alert(r&&r.ok?'Picha imeondolewa':'Imeshindwa')}).catch(function(){alert('Imeshindwa')})};
fi.onchange=function(){var f=fi.files&&fi.files[0];fi.value='';if(!f)return;
var im=new Image(),u=URL.createObjectURL(f);
im.onload=function(){var k=Math.min(1,1080/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
var q=.75,d=cv.toDataURL('image/jpeg',q);while(d.length>1.4e6&&q>.3){q-=.1;d=cv.toDataURL('image/jpeg',q)}
api('bgset',{img:d}).then(function(r){alert(r&&r.ok?'Picha ya background imewekwa':'Imeshindwa kuweka')}).catch(function(){alert('Imeshindwa kuweka')})};
im.onerror=function(){alert('Picha haisomeki')};im.src=u};
setInterval(function(){refresh();if(open&&cur)loadT()},3000);
refresh();
})();
