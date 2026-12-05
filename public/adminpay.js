(function(){
function tok(){try{return sessionStorage.getItem('t')||''}catch(e){return ''}}
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function tm(ts){var d=new Date(ts);return d.toLocaleDateString([],{day:'2-digit',month:'short'})+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
var open=false;
var fab=el('button','position:fixed;right:16px;bottom:84px;z-index:2147482000;width:58px;height:58px;border-radius:50%;border:1px solid #c9a24d;background:#1b1b1b;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4);display:none','💳');
var ov=el('div','position:fixed;left:0;right:0;top:0;height:100%;z-index:2147483000;display:none;flex-direction:column;background:#1b1b1b;color:#fff;font:15px/1.4 sans-serif');
var hd=el('div','display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(128,128,128,.4)');
var ttl=el('b','flex:1;font-size:17px','💳 Miamala');
var rf=el('button','background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:4px 8px','⟳');
var cl=el('button','background:none;border:0;color:#fff;font-size:22px;cursor:pointer;padding:4px 8px','✕');
var dl=el('button','background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:4px 8px','🗑');hd.appendChild(ttl);hd.appendChild(dl);hd.appendChild(rf);hd.appendChild(cl);
var sm=el('div','padding:8px 14px;font-size:13px;opacity:.85;border-bottom:1px solid rgba(128,128,128,.25)');
var lst=el('div','flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px');
var sr=el('div','display:none;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid rgba(128,128,128,.25)');var sb2=el('button','flex:1;text-align:left;padding:8px 12px;border-radius:10px;border:1px solid #c9a24d;background:transparent;color:#fff;font:inherit;cursor:pointer','🔔 Sauti');var tb=el('button','padding:8px 12px;border-radius:10px;border:1px solid rgba(128,128,128,.6);background:transparent;color:#fff;font:inherit;cursor:pointer','▶');sb2.onclick=function(){try{Android.pickSound()}catch(e){}};tb.onclick=function(){try{Android.testSound()}catch(e){}};sr.appendChild(sb2);sr.appendChild(tb);if(window.Android){sr.style.display='flex';setInterval(function(){try{sb2.textContent='🔔 Sauti: '+Android.soundName()}catch(e){}},1000)}ov.appendChild(hd);ov.appendChild(sr);ov.appendChild(sm);ov.appendChild(lst);
document.body.appendChild(fab);document.body.appendChild(ov);
function msg(t){lst.replaceChildren();lst.appendChild(el('div','opacity:.7;text-align:center;margin-top:30px',t))}
function render(items){
var tot=0,dn=0;items.forEach(function(x){tot+=x.amt||0;if(x.done)dn++});
sm.textContent='Miamala: '+items.length+' · Jumla: TSh '+tot+' · Zilizokamilika: '+dn;
if(!items.length){msg('Hakuna miamala bado.');return}
lst.replaceChildren();
items.forEach(function(x){
var r=el('div','padding:10px 12px;border-radius:12px;border:1px solid rgba(128,128,128,.5);background:'+(x.done?'rgba(34,197,94,.12)':'rgba(201,162,77,.14)'));
var top=el('div','display:flex;justify-content:space-between;gap:8px;font-size:12px;opacity:.8');
top.appendChild(el('span','',x.t?tm(x.t):''));
top.appendChild(el('span','',x.done?'✅ Imekamilika':'⏳ Bado deni'));
r.appendChild(top);
r.appendChild(el('div','margin-top:4px;font-weight:bold','TSh '+(x.amt||0)+' · '+(x.svc||'-')));
r.appendChild(el('div','margin-top:2px;font-size:12px;opacity:.75;word-break:break-all','Muamala: '+x.id+' · Mteja: '+(x.cid||'-')));
lst.appendChild(r)})}
function load(){msg('Inapakia...');
fetch('/api/chat/paylist',{method:'POST',headers:{'Content-Type':'application/json','x-t':tok()},body:'{}'}).then(function(r){if(r.status===401)throw new Error('auth');return r.json()}).then(function(d){render(d.items||[])}).catch(function(e){msg(e.message==='auth'?'Ingia upya kwenye admin.':'Hitilafu ya kupakia.')})}
function so(o){open=o;ov.style.display=o?'flex':'none';document.body.style.overflow=o?'hidden':'';if(o)load()}
dl.onclick=function(){if(!confirm('Futa miamala YOTE? Haitarudi.'))return;fetch('/api/pay/clear',{method:'POST',headers:{'Content-Type':'application/json','x-t':tok()},body:'{}'}).then(function(r){if(r.status===401)throw new Error('auth');return r.json()}).then(load).catch(function(){msg('Imeshindwa kufuta.')})};fab.onclick=function(){so(true)};cl.onclick=function(){so(false)};rf.onclick=load;
setInterval(function(){fab.style.display=(!open&&tok())?'block':'none'},1500);
})();
