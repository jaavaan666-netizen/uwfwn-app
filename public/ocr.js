(function(){
var T='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
function load(cb){if(window.Tesseract)return cb();var s=document.createElement('script');s.src=T;s.onload=function(){cb()};s.onerror=function(){cb(new Error('x'))};document.head.appendChild(s)}
var iv=setInterval(function(){
var pt=document.getElementById('pt');if(!pt)return;clearInterval(iv);
pt.insertAdjacentHTML('afterend','<label style="display:block;margin:0 0 8px;padding:10px;border:1px dashed #666;border-radius:10px;text-align:center;cursor:pointer">📷 Pakia screenshot ya muamala<input id="ocrf" type="file" accept="image/*" style="display:none"></label><div id="ocrs" style="font-size:13px;opacity:.8;margin-bottom:8px"></div>');
var f=document.getElementById('ocrf'),st=document.getElementById('ocrs');
f.onchange=function(){var file=f.files[0];if(!file)return;
st.textContent='Inapakia kisomaji...';
load(function(err){
if(err||!window.Tesseract){st.textContent='Imeshindwa kupakia kisomaji. Bandika ujumbe mwenyewe.';return}
st.textContent='Inasoma picha...';
Tesseract.recognize(file,'eng').then(function(r){
var t=String((r.data&&r.data.text)||'').replace(/\s+/g,' ').trim();
if(t.length<3){st.textContent='Sijaona maandishi kwenye picha. Jaribu picha iliyo wazi zaidi.';return}
pt.value=t;
st.textContent='Imesomwa. Hakikisha namba ya muamala ni sahihi, kisha bonyeza Hakiki malipo.';
}).catch(function(){st.textContent='Imeshindwa kusoma picha. Bandika ujumbe mwenyewe.'});
f.value='';
});
};
},300);
})();
