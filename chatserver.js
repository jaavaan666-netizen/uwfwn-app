const fs=require('fs'),path=require('path');
module.exports=function(c){
const CF=path.join(c.DATA,'chat.json');let db={threads:{}};
try{db=JSON.parse(fs.readFileSync(CF));if(!db.threads)db.threads={}}catch{}
const save=()=>{const old=Date.now()-30*864e5;for(const k of Object.keys(db.threads))if(db.threads[k].last<old)delete db.threads[k];try{fs.writeFileSync(CF+'.tmp',JSON.stringify(db));fs.renameSync(CF+'.tmp',CF)}catch{}};
const js=(res,o,code)=>{res.writeHead(code||200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
const ID=/^[A-Za-z0-9]{16,64}$/;const DEFM=['# Karibu! Chagua huduma kwa kutuma namba tu:','1. Huduma ya kwanza | Maelezo ya huduma ya kwanza yaandikwe hapa.','2. Huduma ya pili','  1. Chaguo 2.1 | Maelezo ya chaguo 2.1.','  2. Chaguo 2.2 | Maelezo ya chaguo 2.2.','3. Ongea na admin | Subiri kidogo, admin atakujibu hapa hapa.'].join('\n');
const readMenu=()=>{try{return fs.readFileSync(path.join(c.DATA,'chatmenu.txt'),'utf8')||DEFM}catch{return DEFM}};
function parseMenu(txt){var gap=0,last=null,intro='',sub='',hd=[],root=[],st=[{ch:root,d:-1}];
String(txt).split('\n').forEach(function(l){if(!l.trim()){gap=1;return}
var m=/^(\s*)(?:#\s*(.*)|\d+[.)]\s*(.*))$/.exec(l.replace(/\t/g,'  '));if(!m){if(!root.length)hd.push(l.trim());else if(last){last.b=(last.b?last.b+(gap?'\n\n':'\n'):'')+l.trim();gap=0}return}
if(m[2]!==undefined){var q=m[2].trim();if(!root.length)hd.push(q.replace(/^#+\s*/,''));if(q.charAt(0)==='#'){if(!sub)sub=q.replace(/^#+\s*/,'')}else if(!intro)intro=q;return}
var d=Math.floor(m[1].length/2),pp=m[3].split('|'),w='';if(pp.length>1&&/^\s*\d{11,13}\s*$/.test(pp[pp.length-1]))w=pp.pop().trim();var n={t:pp[0].trim(),b:pp.slice(1).join('|').trim(),ch:[],w:w};
while(st.length>1&&st[st.length-1].d>=d)st.pop();
st[st.length-1].ch.push(n);st.push({ch:n.ch,d:d});last=n;gap=0});
return {intro:intro||'Karibu! Chagua huduma kwa kutuma namba tu:',sub:sub,hd:hd,root:root}}
const listTxt=ch=>ch.map((n,i)=>(i+1)+'. '+n.t).join('\n');
const mainTxt=M=>(M.hd&&M.hd.length?M.hd.join('\n'):M.intro)+'\n\n'+listTxt(M.root);
const bsend=(th,t,x)=>{th.msgs.push(Object.assign({f:'b',t,ts:Date.now()},x||{}));th.last=Date.now();save()};
const hasA=th=>th.msgs.some(m=>m.f==='a');
function defWA(){try{var st=JSON.parse(fs.readFileSync(path.join(c.DATA,'site.json'))).settings||{};return String(st.waTZ||'').replace(/\D/g,'')}catch(e){return''}}
function botReply(th,txt){var M=parseMenu(readMenu()),b=th.bot,cur={ch:M.root,t:'',b:''},i,k;
for(i=0;i<b.p.length;i++){k=cur.ch[b.p[i]];if(!k){b.p=[];cur={ch:M.root,t:'',b:''};break}cur=k}
var s=String(txt).trim();b.pay=null;
var here=function(){return b.p.length?cur.t+'\n\n'+listTxt(cur.ch)+'\n\n0. Rudi menyu kuu':mainTxt(M)};
if(s==='0'){b.p=[];cur={ch:M.root,t:'',b:''};return here()}
if(!/^\d{1,2}$/.test(s))return 'Tafadhali jibu kwa NAMBA tu, mfano 1.\n\n'+here();
var n=cur.ch[parseInt(s,10)-1];
if(!n)return 'Namba hiyo haipo. Chagua namba iliyopo kwenye orodha.\n\n'+here();
if(n.ch.length){b.p.push(parseInt(s,10)-1);return n.t+(n.b?'\n'+n.b:'')+'\n\n'+listTxt(n.ch)+'\n\n0. Rudi menyu kuu'}
if(n.w||defWA()){b.pay={w:n.w||defWA(),t:n.t,pr:priceOf(n.b||n.t)};return (n.b||n.t)+'\n\n💳 Lipia, kisha hakiki malipo kwa fomu hapa chini.\n\nTuma 0 kurudi menyu kuu.'}
return (n.b||n.t)+'\n\nTuma 0 kurudi menyu kuu.'}
function priceOf(t){var m=String(t||'').match(/(?:garama|bei)\s*(?:ni)?\s*:?\s*(?:tsh|tzs)?\.?\s*(\d[\d,]*)/i)||String(t||'').match(/(?:tsh|tzs)\.?\s*(\d[\d,]*)/i);return m?parseFloat(m[1].replace(/,/g,''))||0:0}
function payCheck(th,t,bp){var body=JSON.stringify({text:t,cid:th.id,price:bp.pr||0,svc:bp.t});console.log('PAYDBG price='+bp.pr+' svc='+bp.t);var rq=require('http').request({host:'127.0.0.1',port:8080,path:'/api/pay/check',method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},function(rs){var d='';rs.on('data',function(x){d+=x});rs.on('end',function(){var r={};try{r=JSON.parse(d)}catch(e){}
if(r.ok){th.bot.pay=null;bsend(th,'✅ Malipo yamepokelewa'+(r.amount?' (TSh '+r.amount+')':'')+'\nMuamala: '+r.id+'\n\nGusa hapa kuchati nami WhatsApp ('+bp.t+'):\nhttps://wa.me/'+bp.w+'?text='+encodeURIComponent('Tayari nimelipa. Muamala '+r.id+'. Naomba huduma: '+bp.t))}
else if(r.partial)bsend(th,'❌ '+r.error+'\n\nAu jibu 0 kurudi menyu kuu.');
else bsend(th,'Tafadhali lipia bei husika hapo juu\nIli niweze kukuhudumia\nAhsante..\n\nAu jibu 0 kurudi menyu kuu.')})});rq.on('error',function(){bsend(th,'Hitilafu ya mfumo wa kuhakiki. Jaribu tena baadaye.')});rq.end(body)}
function botHook(th,t){if(hasA(th))return;
if(!th.bot||(!th.bot.on&&Date.now()-(th.bot.at||0)>8000)){th.bot={p:[],on:0,at:Date.now()};setTimeout(function(){if(hasA(th))return;var M=parseMenu(readMenu());th.bot.on=1;bsend(th,mainTxt(M))},8000);return 1}
if(th.bot.on)setTimeout(function(){if(hasA(th))return;var bp=th.bot.pay;if(bp&&!/^\s*\d{1,2}\s*$/.test(t)){payCheck(th,t,bp);return}var rp=botReply(th,t);bsend(th,rp,th.bot.pay?{pay:th.bot.pay}:null)},8000);return 1}
let AV='';try{AV=fs.readFileSync(path.join(c.DATA,'chatav.txt'),'utf8')}catch{}let BG='';try{BG=fs.readFileSync(path.join(c.DATA,'chatbg.txt'),'utf8')}catch{}
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,n);
const hits={};const lim=ip=>{const n=Date.now(),a=(hits[ip]||[]).filter(t=>n-t<6e5);a.push(n);hits[ip]=a;return a.length>30};
return function(req,res,url){
if(!url.startsWith('/api/chat/')||req.method!=='POST')return false;
let b='';req.on('data',d=>{b+=d;if(b.length>(url==='/api/chat/bgset'?2e6:url==='/api/chat/avset'?4e5:url==='/api/chat/menuset'?2e5:8e3))req.destroy()});
req.on('end',()=>{let j={};try{j=JSON.parse(b)}catch{}
const act=url.slice(10),id=String(j.id||''),ip=String(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress;
if(act==='send'){
if(lim(ip))return js(res,{ok:false,error:'Umetuma ujumbe mwingi. Subiri dakika chache.'},429);
const t=clean(j.text,1000),cx=clean(j.ctx,1500);
if(!ID.test(id)||!t)return js(res,{ok:false,error:'bad'},400);
let th=db.threads[id];
if(!th){if(Object.keys(db.threads).length>=1000)return js(res,{ok:false,error:'Mfumo umejaa. Jaribu tena baadaye.'},503);th=db.threads[id]={id,created:Date.now(),last:0,ua:0,ctx:'',msgs:[]}}
if(th.msgs.length>=300)return js(res,{ok:false,error:'Mazungumzo yamefika kikomo.'},400);
if(cx&&cx!==th.ctx){th.ctx=cx;th.msgs.push({f:'s',t:cx,ts:Date.now()})}
th.msgs.push({f:'c',t,ts:Date.now()});th.last=Date.now();th.ua++;save();var bk=botHook(th,t);return js(res,{ok:true,n:th.msgs.length,bot:bk?1:0})}
if(act==='bg')return js(res,{ok:true,img:BG,av:AV});if(act==='poll'){
const th=db.threads[id],a=Math.max(0,parseInt(j.after)||0);
if(!th)return js(res,{ok:true,n:0,msgs:[]});
return js(res,{ok:true,n:th.msgs.length,msgs:th.msgs.slice(a)})}
if(!c.tokens.has(req.headers['x-t']))return js(res,{error:'auth'},401);if(act==='menuget')return js(res,{ok:true,txt:readMenu()});if(act==='menuset'){try{fs.writeFileSync(path.join(c.DATA,'chatmenu.txt'),String(j.txt||'').slice(0,60000))}catch{return js(res,{ok:false},500)}return js(res,{ok:true})}if(act==='avset'){const im=String(j.img||'');if(im&&(im.length>3e5||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(im)))return js(res,{ok:false,error:'bad'},400);AV=im;try{fs.writeFileSync(path.join(c.DATA,'chatav.txt'),AV)}catch{}return js(res,{ok:true})}if(act==='bgset'){const im=String(j.img||'');if(im&&(im.length>1.5e6||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(im)))return js(res,{ok:false,error:'bad'},400);BG=im;try{fs.writeFileSync(path.join(c.DATA,'chatbg.txt'),BG)}catch{}return js(res,{ok:true})}
if(act==='paylist'){let p={};try{p=JSON.parse(fs.readFileSync(path.join(c.DATA,'paid.json')))}catch{}const a=Object.keys(p).map(k=>({id:k,t:p[k].t,amt:p[k].amt,svc:p[k].svc,cid:String(p[k].cid||'').slice(0,6),done:!!p[k].done})).sort((x,y)=>y.t-x.t).slice(0,300);return js(res,{ok:true,items:a})}
if(act==='list'){
const a=Object.values(db.threads).sort((x,y)=>y.last-x.last).slice(0,200).map(t=>{const l=t.msgs[t.msgs.length-1]||{};return{id:t.id,last:t.last,unread:t.ua,n:t.msgs.length,ctx:t.ctx.slice(0,200),snip:String(l.t||'').slice(0,80),from:l.f}});
return js(res,{ok:true,items:a,unread:a.reduce((s,x)=>s+x.unread,0)})}
if(act==='get'){
const th=db.threads[id];if(!th)return js(res,{ok:false},404);
if(th.ua){th.ua=0;save()}
return js(res,{ok:true,ctx:th.ctx,n:th.msgs.length,msgs:th.msgs.slice(Math.max(0,parseInt(j.after)||0))})}
if(act==='reply'){
const th=db.threads[id],t=clean(j.text,1000);
if(!th||!t)return js(res,{ok:false},400);
th.msgs.push({f:'a',t,ts:Date.now()});th.last=Date.now();save();
return js(res,{ok:true,n:th.msgs.length})}
if(act==='delall'){db.threads={};save();return js(res,{ok:true})}if(act==='del'){delete db.threads[id];save();return js(res,{ok:true})}
return js(res,{error:'nf'},404)});
return true}};
