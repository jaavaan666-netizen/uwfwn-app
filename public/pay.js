(function(){
const f0=fin;
const cid=()=>{try{let c=localStorage.cid;if(!c){c=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.cid=c}return c}catch(e){return'x'}};
fin=function(txt,key,msg){
f0(txt,key,msg);
if(String(S.payRequired)==='0')return;
const lb=document.querySelector('label.ck'),wb=document.getElementById('wb');
if(!lb||!wb)return;
lb.style.display='none';wb.style.display='none';
const box=document.createElement('div');box.className='p';
box.innerHTML='<b>Weka ujumbe wa muamala</b><textarea id="pt" rows="5" placeholder="Bandika (paste) ujumbe wa muamala uliopokea baada ya kulipa. Au andika jina la alietuma hela au jina la wakala, hakikisha haukosei" style="width:100%;margin:8px 0;padding:10px;border-radius:10px;border:1px solid #666;background:var(--c);color:var(--t);font:inherit;box-sizing:border-box"></textarea><button id="pk" class="b">Hakiki malipo</button><div id="pr" style="margin-top:10px"></div>';
lb.parentNode.insertBefore(box,lb);
const pk=document.getElementById('pk'),pr=document.getElementById('pr'),pt=document.getElementById('pt');
pk.onclick=async()=>{const t=pt.value.trim();if(t.length<3){pr.textContent='Bandika ujumbe wote wa muamala';return}
pk.disabled=true;pr.textContent='Inahakiki...';
try{const r=await(await fetch('/api/pay/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t,cid:cid()})})).json();
if(r.ok){pr.innerHTML='<div style="color:#22c55e;font-weight:700;font-size:20px">✅ Malipo yamepokelewa</div>';W.msg+='\n\nMuamala: '+r.id+(r.amount?' (TSh '+r.amount+')':'');pt.disabled=true;pk.style.display='none';wb.style.display='flex';if(!wb.dataset.cl){wb.dataset.cl=1;var rm=function(){box.remove()};wb.addEventListener('click',rm);document.addEventListener('visibilitychange',function(){if(document.hidden)rm()});window.addEventListener('pagehide',rm)}}
else{pr.textContent='';const d=document.createElement('div');d.style.color='#ef4444';d.textContent='❌ '+(r.error||'Haikuthibitishwa');pr.append(d);pk.disabled=false}
}catch(e){pr.textContent='Hitilafu ya mtandao. Jaribu tena.';pk.disabled=false}}
};
})();
