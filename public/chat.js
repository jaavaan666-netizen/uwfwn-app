(function(){
var mem={},loaded=false,avEl;
function get(k){try{var v=localStorage.getItem(k);return v===null?(mem[k]||''):v}catch(e){return mem[k]||''}}
function set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}
function rid(){var a=new Uint8Array(12);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
var tid=get('uwfwn_tid'),shown=0,polling=false,open=false,ov,list,box,sb,err,fab,badge;
var IC={
back:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/></svg>',
video:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="6.5" width="13" height="11" rx="2"/><path d="M16 10l5.5-3v10L16 14z"/></svg>',
phone:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.600 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z"/></svg>',
dots:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
user:'<svg width="30" height="30" viewBox="0 0 24 24" fill="#f9a8c9"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7z"/></svg>',
emoji:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.500"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><path d="M8 14.500c1 1.500 2.500 2.300 4 2.300s3-.8 4-2.300"/></svg>',
clip:'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16.500 6v11.500a4 4 0 0 1-8 0V5a2.500 2.500 0 0 1 5 0v10.500a1 1 0 0 1-2 0V6H10v9.500a2.500 2.500 0 0 0 5 0V5a4 4 0 0 0-8 0v12.500a5.500 5.500 0 0 0 11 0V6z"/></svg>',
cam:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8a1 1 0 0 1 1-1h3l1.500-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><circle cx="12" cy="13" r="3.500"/></svg>',
mic:'<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.900V21h2v-3.100A7 7 0 0 0 19 11z"/></svg>',
send:'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>',
lock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:-2px;margin-right:6px"><path d="M17 9V7a5 5 0 0 0-10 0v2H5v12h14V9zm-8-2a3 3 0 0 1 6 0v2H9z"/></svg>'
};
var TRI='<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M6 4.5l14.5 7.5L6 19.5z"/></svg>';IC.mic=IC.send=TRI;
function post(a,o){o.id=tid;return fetch('/api/chat/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function ib(svg,css){var b=el('span','display:inline-flex;align-items:center;justify-content:center;flex:none;'+(css||''));b.innerHTML=svg;var sv=b.firstChild;if(sv&&sv.setAttribute&&css&&css.indexOf('height:44px')>=0){sv.setAttribute('width','24');sv.setAttribute('height','24')}return b}
function build(){
if(ov)return;
var st=document.createElement('style');st.textContent='#lvbox::placeholder{color:#8696a0;opacity:1}';document.head.appendChild(st);
ov=el('div','position:fixed;left:0;right:0;top:0;height:100%;z-index:2147483000;overflow:hidden;display:none;flex-direction:column;background:#0b141a;color:#e9edef;font-family:Roboto,Arial,sans-serif');
var hd=el('div','display:flex;align-items:center;gap:8px;padding:10px 14px 10px 10px;background:#1f2c34;color:#e9edef');
var bk=ib(IC.back,'cursor:pointer;padding:6px');bk.onclick=close;
var av=avEl=ib(IC.user,'width:52px;height:52px;border-radius:50%;background:#4a1a2e');avEl.style.cursor='pointer';avEl.onclick=function(){showAv()};
var tt=el('div','flex:1;min-width:0');
tt.appendChild(el('div','font-size:19px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis','+255 747 199 685'));
var stEl=el('div','font-size:14px;color:#8696a0;margin-top:1px','online');tt.appendChild(stEl);(function(){var lsBase=Date.now()-5*60000;function pad(n){return n<10?'0'+n:''+n}function cycle(){setTimeout(function(){var now=new Date(),d=new Date(lsBase);stEl.textContent='last seen '+(d.getDate()===now.getDate()?'today':'yesterday')+' at '+pad(d.getHours())+':'+pad(d.getMinutes());setTimeout(function(){stEl.textContent='online';cycle()},5000)},10000)}cycle()})();
hd.appendChild(bk);hd.appendChild(av);hd.appendChild(tt);
hd.appendChild(ib(IC.video,'padding:6px'));hd.appendChild(ib(IC.phone,'padding:6px'));var dt=ib(IC.dots,'padding:6px;cursor:pointer');var mn=el('div','position:absolute;top:60px;right:10px;z-index:5;background:#233138;color:#e9edef;border-radius:8px;padding:14px 18px;font-size:17px;box-shadow:0 2px 10px rgba(0,0,0,.5);display:none;cursor:pointer','Clear all messages');dt.onclick=function(e){e.stopPropagation();mn.style.display=mn.style.display==='none'?'block':'none'};mn.onclick=function(){mn.style.display='none';clearAll()};ov.appendChild(mn);ov.addEventListener('click',function(){mn.style.display='none'});hd.appendChild(dt);
list=el('div','flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px;background:#0b141a');
list.appendChild(el('div','align-self:center;background:#182229;color:#8696a0;font-size:14px;padding:6px 14px;border-radius:9px;margin-top:4px','Today'));
var nt=el('div','align-self:center;max-width:94%;text-align:center;background:#182229;color:#ffd279;font-size:14px;line-height:1.35;padding:11px 16px;border-radius:12px;margin:8px 0');
var nl=document.createElement('span');nl.innerHTML=IC.lock;nt.appendChild(nl);nt.appendChild(document.createTextNode('Tutakujibu hapa hapa. Baki kwenye ukurasa huu ili uone jibu.'));
list.appendChild(nt);
err=el('div','color:#ef4444;font-size:13px;padding:4px 14px;background:#0b141a');
var row=el('div','display:flex;gap:8px;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));align-items:flex-end;background:#0b141a;box-sizing:border-box;width:100%');
var pill=el('div','flex:1;min-width:0;display:flex;align-items:flex-end;background:#232d33;border-radius:28px;padding:4px 12px 4px 10px;color:#8696a0;min-height:52px;box-sizing:border-box');
var em=ib(IC.emoji,'height:44px;padding-right:8px');
box=el('textarea','flex:1;resize:none;padding:12px 4px;border:0;outline:0;background:transparent;color:#e9edef;font-family:inherit;font-size:17px;box-sizing:border-box;max-height:120px;min-width:0;width:0');
box.id='lvbox';box.rows=1;box.placeholder='Ujumbe';box.maxLength=1000;
sb=el('button','width:52px;height:52px;border-radius:50%;border:0;background:#52a07f;color:#fff;cursor:pointer;flex:none;display:flex;align-items:center;justify-content:center;padding:0');
sb.innerHTML=IC.mic;
box.oninput=function(){box.style.height='auto';box.style.height=Math.min(box.scrollHeight,120)+'px';sb.innerHTML=box.value.trim()?IC.send:IC.mic};
sb.onclick=function(){if(box.value.trim())send(box.value.trim(),'')};
em.style.cursor='pointer';em.onclick=toggleEmoji;pill.appendChild(em);pill.appendChild(box);pill.appendChild(ib(IC.clip,'height:44px;padding:0 8px'));pill.appendChild(ib(IC.cam,'height:44px;padding-left:8px'));
row.appendChild(pill);row.appendChild(sb);
var epan=el('div','display:none;flex-direction:column;background:#0f151b;border-top:1px solid #232d33;height:260px;flex:none');
var etabs=el('div','display:flex;background:#1b252c');
var egrid=el('div','flex:1;overflow-y:auto;display:flex;flex-wrap:wrap;align-content:flex-start;padding:6px 4px');
var CATS=[[0x1F600,[[0x1F600,0x1F64F]]],[0x1F44D,[[0x1F440,0x1F4AB]]],[0x1F436,[[0x1F400,0x1F43F],[0x1F330,0x1F37F]]],[0x1F495,[[0x1F493,0x1F49F],[0x1F90D,0x1F90F]]],[0x1F697,[[0x1F680,0x1F6C5],[0x1F300,0x1F320]]],[0x1F929,[[0x1F910,0x1F9FF]]]];
function pick(s){var p=box.selectionStart==null?box.value.length:box.selectionStart,q=box.selectionEnd==null?p:box.selectionEnd;box.value=box.value.slice(0,p)+s+box.value.slice(q);box.selectionStart=box.selectionEnd=p+s.length;box.oninput()}
function showCat(i){egrid.replaceChildren();CATS[i][1].forEach(function(r){for(var cp=r[0];cp<=r[1];cp++){(function(s){var e=el('span','font-size:28px;width:12.5%;text-align:center;padding:5px 0;cursor:pointer',s);e.onclick=function(){pick(s)};egrid.appendChild(e)})(String.fromCodePoint(cp))}});egrid.scrollTop=0;Array.prototype.forEach.call(etabs.children,function(t,n){t.style.borderBottom=n===i?'3px solid #52a07f':'3px solid transparent'})}
CATS.forEach(function(c,i){var t=el('span','flex:1;text-align:center;font-size:22px;padding:8px 0;cursor:pointer',String.fromCodePoint(c[0]));t.onclick=function(){showCat(i)};etabs.appendChild(t)});
epan.appendChild(etabs);epan.appendChild(egrid);showCat(0);
function toggleEmoji(){var o=epan.style.display==='none';epan.style.display=o?'flex':'none';if(o)box.blur()}
box.onfocus=function(){epan.style.display='none';setTimeout(function(){list.scrollTop=list.scrollHeight},300)};
ov.appendChild(hd);ov.appendChild(list);ov.appendChild(err);ov.appendChild(row);ov.appendChild(epan);
document.body.appendChild(ov);
if(window.visualViewport){var fit=function(){var v=window.visualViewport;ov.style.height=v.height+'px';ov.style.top=v.offsetTop+'px';list.scrollTop=list.scrollHeight};window.visualViewport.addEventListener('resize',fit);window.visualViewport.addEventListener('scroll',fit);fit()}
}
function buildFab(){
if(fab)return;
fab=el('button','position:fixed;right:16px;bottom:16px;z-index:2147482000;width:56px;height:56px;border-radius:50%;border:0;background:#00a884;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4);display:none','\uD83D\uDCAC');
badge=el('span','position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:10px;font-size:12px;padding:1px 6px;display:none','1');
fab.appendChild(badge);fab.onclick=function(){openChat(false)};document.body.appendChild(fab)}
function payBox(p,mm){var cid;try{cid=localStorage.cid;if(!cid){cid=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.cid=cid}}catch(e){cid='x'}
var w=el('div','position:relative;align-self:stretch;background:#202c33;border-radius:12px;padding:12px;color:#e9edef;font-size:16px');
w.appendChild(el('div','font-weight:700;font-size:18px;padding-right:34px','Weka ujumbe wa muamala'));var xb=el('div','position:absolute;top:6px;right:8px;width:30px;height:30px;line-height:30px;text-align:center;font-size:22px;color:#8696a0;cursor:pointer','\u2715');xb.onclick=function(){try{if(mm){var l=dlist();l.push(dkey({f:'px',ts:mm.ts,t:mm.t}));set('uwfwn_del',JSON.stringify(l))}}catch(e){}w.remove()};w.appendChild(xb);
var ta=el('textarea','width:100%;margin:8px 0;padding:10px;border-radius:10px;border:1px solid #666;background:#111b21;color:#e9edef;font:inherit;font-size:16px;box-sizing:border-box');ta.rows=5;ta.placeholder='Bandika (paste) ujumbe wa muamala uliopokea baada ya kulipa. Au andika jina la alietuma hela au jina la wakala, hakikisha haukosei';w.appendChild(ta);
var lb=el('label','display:block;margin:0 0 8px;padding:10px;border:1px dashed #666;border-radius:10px;text-align:center;cursor:pointer','\uD83D\uDCF7 Pakia screenshot ya muamala');
var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.style.display='none';lb.appendChild(fi);w.appendChild(lb);
var st=el('div','font-size:13px;opacity:.8;margin-bottom:8px');w.appendChild(st);
var bt=el('button','width:100%;padding:14px;border-radius:12px;border:1px solid #c9a24b;background:transparent;color:#e9edef;font:inherit;font-size:17px;text-align:left','Hakiki malipo');w.appendChild(bt);
var rs=el('div','margin-top:10px');w.appendChild(rs);
function ld(cb){if(window.Tesseract)return cb();var q=document.createElement('script');q.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';q.onload=function(){cb()};q.onerror=function(){cb(new Error('x'))};document.head.appendChild(q)}
fi.onchange=function(){var f=fi.files[0];if(!f)return;st.textContent='Inapakia kisomaji...';ld(function(er){if(er||!window.Tesseract){st.textContent='Imeshindwa kupakia kisomaji. Bandika ujumbe mwenyewe.';return}st.textContent='Inasoma picha...';Tesseract.recognize(f,'eng').then(function(r){var t=String((r.data&&r.data.text)||'').replace(/\s+/g,' ').trim();if(t.length<3){st.textContent='Sijaona maandishi kwenye picha. Jaribu picha iliyo wazi zaidi.';return}ta.value=t;st.textContent='Imesomwa. Hakikisha namba ya muamala ni sahihi, kisha bonyeza Hakiki malipo.'}).catch(function(){st.textContent='Imeshindwa kusoma picha. Bandika ujumbe mwenyewe.'});fi.value=''})};
bt.onclick=function(){var t=ta.value.trim();if(t.length<3){rs.textContent='Bandika ujumbe wote wa muamala';return}bt.disabled=true;rs.textContent='Inahakiki...';fetch('/api/pay/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t,cid:cid,price:p.pr||0,svc:p.t})}).then(function(x){return x.json()}).then(function(r){rs.textContent='';if(r.ok){rs.appendChild(el('div','color:#22c55e;font-weight:700;font-size:20px','\u2705 Malipo yamepokelewa'));var a=el('a','display:block;margin-top:10px;padding:14px;border-radius:12px;background:#25d366;color:#fff;text-align:center;font-weight:700;text-decoration:none','Gusa hapa kuchati nami WhatsApp');a.href='https://wa.me/'+p.w+'?text='+encodeURIComponent('Tayari nimelipa. Muamala '+r.id+'. Naomba huduma: '+p.t);a.target='_blank';a.rel='noopener';rs.appendChild(a);ta.disabled=true;bt.style.display='none';lb.style.display='none'}else{rs.appendChild(el('div','color:#ef4444','\u274C '+(r.error||'Haikuthibitishwa')));bt.disabled=false}}).catch(function(){rs.textContent='Hitilafu ya mtandao. Jaribu tena.';bt.disabled=false})};
return w}
function dkey(m){return m.f+'|'+m.ts+'|'+String(m.t).slice(0,40)}function dlist(){try{return JSON.parse(get('uwfwn_del')||'[]')}catch(e){return[]}}function isDel(m){return dlist().indexOf(dkey(m))>-1}function attachDel(d,m){var t,busy=false;function ask(){if(busy)return;busy=true;setTimeout(function(){busy=false},800);if(confirm('Futa meseji hii?')){var l=dlist();l.push(dkey(m));if(l.length>500)l=l.slice(-500);set('uwfwn_del',JSON.stringify(l));d.remove()}}d.style.webkitTouchCallout='none';d.setAttribute('data-m','1');d.addEventListener('touchstart',function(){t=setTimeout(ask,600)},{passive:true});['touchend','touchmove','touchcancel'].forEach(function(n){d.addEventListener(n,function(){clearTimeout(t)},{passive:true})});d.addEventListener('contextmenu',function(e){e.preventDefault();clearTimeout(t);ask()})}function clearAll(){if(confirm('Futa meseji zote kwenye chat yako?')){var l=dlist().concat(window._mk||[]);if(l.length>1000)l=l.slice(-1000);set('uwfwn_del',JSON.stringify(l));window._mk=[];Array.prototype.slice.call(list.querySelectorAll('[data-m]')).forEach(function(x){x.remove()})}}function add(m,hist){if(isDel(m))return;(window._mk=window._mk||[]).push(dkey(m));
var d;
if(m.f==='s'){d=el('div','align-self:center;max-width:92%;font-size:12px;color:#e9edef;opacity:.85;white-space:pre-wrap;word-break:break-word;background:#182229;border-radius:8px;padding:8px 10px','\uD83D\uDCCB Taarifa za oda\n'+m.t)}
else{var me=m.f==='c';
d=el('div','max-width:80%;padding:7px 10px 4px;border-radius:9px;color:#e9edef;font-size:17px;white-space:pre-wrap;word-break:break-word;align-self:'+(me?'flex-end':'flex-start')+';background:'+(me?'#005c4b':'#202c33'),m.t);
var tmx=el('div','font-size:11px;color:#8696a0;margin-top:2px;text-align:right',new Date(m.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
if(me){var tk=el('span','margin-left:4px;font-size:13px;color:#8696a0','\u2713');tmx.appendChild(tk);if(hist){tk.textContent='\u2713\u2713';tk.style.color='#53bdeb'}else setTimeout(function(){tk.textContent='\u2713\u2713';tk.style.color='#53bdeb'},3000)}
d.appendChild(tmx)}
if(m.f==='b'&&d.firstChild&&d.firstChild.nodeType===3){var fr=document.createDocumentFragment();String(m.t).split(/(https?:\/\/[^\s]+)/g).forEach(function(p){if(/^https?:\/\//.test(p)){var a=document.createElement('a');a.href=p;a.target='_blank';a.rel='noopener';a.style.cssText='color:#53bdeb;text-decoration:underline;word-break:break-all';a.textContent=p;fr.appendChild(a)}else if(p)fr.appendChild(document.createTextNode(p))});d.replaceChild(fr,d.firstChild)}attachDel(d,m);list.appendChild(d);if(m.pay&&m.f==='b'&&!isDel({f:'px',ts:m.ts,t:m.t}))list.appendChild(payBox(m.pay,m))}
var typEl=null,typT1=null,typT2=null,typFP=null;
function typBuild(){if(typEl)return typEl;if(!document.getElementById('uwfwn-typ-css')){var st=document.createElement('style');st.id='uwfwn-typ-css';st.textContent='@keyframes uwfwnDot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}';document.head.appendChild(st)}typEl=el('div','align-self:flex-start;background:#202c33;border-radius:9px;padding:11px 14px;display:flex;gap:5px;align-items:center');for(var i=0;i<3;i++){typEl.appendChild(el('span','width:8px;height:8px;border-radius:50%;background:#8696a0;display:inline-block;animation:uwfwnDot 1.2s infinite ease-in-out;animation-delay:'+(i*0.2)+'s'))}return typEl}
function hideTyp(){clearTimeout(typT1);clearTimeout(typT2);clearInterval(typFP);typT1=typT2=typFP=null;if(typEl&&typEl.parentNode)typEl.parentNode.removeChild(typEl)}
function startTyp(){hideTyp();typT1=setTimeout(function(){if(!open)return;list.appendChild(typBuild());list.scrollTop=list.scrollHeight},3000);typFP=setInterval(tick,1000);typT2=setTimeout(hideTyp,16000)}
function showAv(){if(window._avO&&window._avO.parentNode)return;var u=window._avUrl||'';var o=el('div','position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483600;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity .2s');window._avO=o;var nm=el('div','position:absolute;top:0;left:0;right:0;padding:18px 20px;font-size:19px;font-weight:500;color:#e9edef;background:linear-gradient(rgba(0,0,0,.6),rgba(0,0,0,0))','+255 747 199 685');var c=el('div','width:min(80vw,420px);height:min(80vw,420px);border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#4a1a2e;transform:scale(.6);transition:transform .22s ease-out;box-shadow:0 6px 30px rgba(0,0,0,.6)');if(u){c.style.background='#4a1a2e url('+u+') center/cover no-repeat'}else{c.innerHTML=IC.user;var sv=c.firstChild;if(sv&&sv.setAttribute){sv.setAttribute('width','60%');sv.setAttribute('height','60%')}}o.appendChild(nm);o.appendChild(c);o.onclick=function(){if(o.parentNode)o.parentNode.removeChild(o)};document.body.appendChild(o);setTimeout(function(){o.style.opacity='1';c.style.transform='scale(1)'},10)}
function tick(){
if(!tid||polling||document.hidden)return;polling=true;
post('poll',{after:open?shown:1e9}).then(function(r){
if(!r||!r.ok)return;
if(open){var h0=!loaded;loaded=true;if(r.msgs.length){r.msgs.forEach(function(m){if(!h0&&(m.f==='b'||m.f==='a'))hideTyp();add(m,h0)});if(typEl&&typEl.parentNode)list.appendChild(typEl);shown=r.n;list.scrollTop=list.scrollHeight}set('uwfwn_seen',String(r.n))}
else if(badge){var u=r.n-(parseInt(get('uwfwn_seen'))||0);if(u>0)fab.style.display='block';badge.style.display=u>0?'block':'none';badge.textContent=u>9?'9+':String(u)}
}).catch(function(){}).then(function(){polling=false})}
function send(text,ctx){
if(!text)return;
err.textContent='';sb.disabled=true;
post('send',{text:text,ctx:ctx||''}).then(function(r){
if(r&&r.ok){if(!ctx){box.value='';box.style.height='auto';sb.innerHTML=IC.mic}else set('uwfwn_ctx',ctx);if(r.bot)startTyp();tick()}
else err.textContent=(r&&r.error)||'Imeshindwa kutuma. Jaribu tena.'
}).catch(function(){err.textContent='Hitilafu ya mtandao. Jaribu tena.'}).then(function(){sb.disabled=false})}
function loadBg(){post('bg',{}).then(function(r){if(!r||!r.ok||!list)return;window._avUrl=r.av||'';if(avEl){if(r.av){avEl.style.background='#4a1a2e url('+r.av+') center/cover no-repeat';avEl.innerHTML=''}else{avEl.style.background='#4a1a2e';avEl.innerHTML=IC.user}}list.style.background=r.img?'#0b141a url('+r.img+') center/cover no-repeat':'#0b141a'}).catch(function(){})}
function openChat(withCtx){
if(!tid){tid=rid();set('uwfwn_tid',tid)}
build();buildFab();
ov.style.display='flex';fab.style.display='none';open=true;try{history.pushState({chat:1},'')}catch(e){}
try{document.body.style.overflow='hidden'}catch(e){}
if(withCtx){var ctx=(typeof W!=='undefined'&&W&&W.msg)?String(W.msg):'';
if(ctx&&ctx!==get('uwfwn_ctx'))send(ctx.split('\n')[0].slice(0,200)||'Habari',ctx)}
loadBg();tick();setTimeout(function(){box.focus()},50)}
function hide(){ov.style.display='none';fab.style.display='block';open=false;document.body.style.overflow='';badge.style.display='none'}function close(){if(open&&history.state&&history.state.chat){history.back();return}hide()}window.addEventListener('popstate',function(){if(window._avO&&window._avO.parentNode){window._avO.parentNode.removeChild(window._avO);try{history.pushState({chat:1},'')}catch(e){}return}if(open)hide()});if(location.hash==='#chat')setTimeout(function(){openChat(false)},400);
window.sendWa=function(){try{hit('wa')}catch(e){}openChat(true)};
window.openLive=function(){try{hit('wa')}catch(e){}if(typeof wait==='function')wait(function(){openChat(false)});else openChat(false)};
if(tid){buildFab();if(parseInt(get('uwfwn_seen'))>0)fab.style.display='block'}
var c=0;setInterval(function(){c++;if(open||c%5===0)tick()},3000);
})();
