(function(){
var K='uwfwn_path',saved=[],path=[],ready=false,replaying=false,last='';
try{saved=JSON.parse(sessionStorage.getItem(K)||'[]');if(!Array.isArray(saved))saved=[]}catch(e){saved=[]}
function norm(s){return String(s||'').replace(/\s+/g,' ').trim()}
function save(){if(!ready)return;try{sessionStorage.setItem(K,JSON.stringify(path))}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#v button');if(b)last=norm(b.textContent)},true);
var og=window.go;
window.go=function(f){var l=last;og(function(){path.length=st.length-1;path[st.length-1]=l;f()})};
var os=window.show;
window.show=function(h){os(h);if(path.length>st.length)path.length=st.length;save()};
var ow=window.wait;
window.wait=function(f){if(replaying)f();else ow(f)};
function find(l){var bs=document.querySelectorAll('#v button');for(var i=0;i<bs.length;i++){if(bs[i].closest('.n'))continue;if(norm(bs[i].textContent)===l)return bs[i]}return null}
function done(){replaying=false;ready=true;save()}
function run(i,t){
if(i>=saved.length)return done();
var b=find(saved[i]);
if(b){b.click();setTimeout(function(){run(i+1,0)},80);return}
if(t>50)return done();
setTimeout(function(){run(i,t+1)},120)}
function start(n){
if(!saved.length){ready=true;return}
if(st.length===0&&document.querySelector('#v button.b')){replaying=true;run(0,0);return}
if(n>100){ready=true;return}
setTimeout(function(){start(n+1)},150)}
start(0);
})();
