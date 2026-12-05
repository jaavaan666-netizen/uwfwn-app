const fs=require('fs'),path=require('path'),cp=require('child_process');
module.exports=function(c){
const PF=path.join(c.DATA,'paid.json');let paid={};try{paid=JSON.parse(fs.readFileSync(PF))}catch{}
const save=()=>fs.writeFile(PF,JSON.stringify(paid),()=>{});
const cfg=()=>{let s={};try{s=JSON.parse(fs.readFileSync(c.SITE)).settings||{}}catch{}return{min:parseFloat(String(s.payMin||'').replace(/,/g,''))||0,hrs:parseFloat(s.payHours)||72}};
const js=(res,o)=>{res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
const RECV=/umepokea|umepokelewa|imepokelewa|imeingia|umetumiwa|received|credited|deposit/i,SENT=/umetuma\s|umelipa|umetoa|imetumwa kwa|sent to|withdraw|paid to/i;
const amt=t=>{const m=String(t).match(/\b(?:tsh|tzs)\.?\s*([\d][\d,]*(?:\.\d+)?)/i)||String(t).match(/([\d][\d,]*(?:\.\d+)?)\s*(?:tsh|tzs)\b/i);return m?parseFloat(m[1].replace(/,/g,'')):0};
const ids=t=>{const r=new Set();(String(t).toUpperCase().match(/[A-Z0-9][A-Z0-9.]{7,}[A-Z0-9]/g)||[]).forEach(x=>{if(!/\d/.test(x)||/^[\d.]+$/.test(x)&&x.includes('.')||/^(255|0)\d{8,10}$/.test(x))return;r.add(x)});return[...r]};
const nm=s=>String(s).toUpperCase().replace(/[^A-Z ]/g,' ').split(/\s+/).filter(x=>x.length>1);
const nameOf=b=>{b=String(b);let m=b.match(/kutoka\s+kwa\s+wakala\s*[-:]?\s*([A-Za-z][A-Za-z .'\-_]{2,60}?)\s*_?\s*(?:[,.;]|$)/i);if(!m)m=b.match(/(?:\+?255|\b0)\d{8,9}\s*[-:,]?\s*([A-Za-z][A-Za-z .'\-]{2,60}?)\s*(?:[,.;]|\s{2,}|\s(?:kumbukumbu|ref|tarehe|salio)\b|$)/i);return m?m[1].replace(/_/g,' ').trim():''};
let cache={t:0,v:[]};
const sms=cb=>{if(Date.now()-cache.t<8000)return cb(null,cache.v);cp.execFile('termux-sms-list',['-l','200','-t','inbox'],{timeout:20000,maxBuffer:8e6},(e,o)=>{if(e)return cb(e);try{const v=JSON.parse(o);cache={t:Date.now(),v};cb(null,v)}catch(x){cb(x)}})};
const hits={};const lim=ip=>{const n=Date.now(),a=(hits[ip]||[]).filter(t=>n-t<6e5);a.push(n);hits[ip]=a;return a.length>10};
return function(req,res,url){
if(url==='/api/pay/clear'&&req.method==='POST'){if(!c.tokens||!c.tokens.has(req.headers['x-t'])){res.writeHead(401,{'Content-Type':'application/json'});res.end('{"error":"auth"}');return true}Object.keys(paid).forEach(k=>delete paid[k]);save();js(res,{ok:true});return true}
if(url!=='/api/pay/check'||req.method!=='POST')return false;
let b='';req.on('data',d=>{b+=d;if(b.length>5e3)req.destroy()});
req.on('end',()=>{let j={};try{j=JSON.parse(b)}catch{}
const ip=(c.PROXY&&String(req.headers['x-forwarded-for']||'').split(',')[0].trim())||req.socket.remoteAddress;
if(lim(ip))return js(res,{ok:false,error:'Majaribio mengi. Subiri dakika chache kisha jaribu tena.'});
const cand=ids(j.text||''),tt=nm(j.text||''),byName=!cand.length&&/^[A-Za-z .'\-]{3,60}$/.test(String(j.text||'').trim())&&tt.length>=1;
if(!cand.length&&!byName)return js(res,{ok:false,error:'Sijaona namba ya muamala. Bandika ujumbe wote kama ulivyoupokea, au andika jina la aliyetuma.'});
sms((e,list)=>{if(e)return js(res,{ok:false,error:'Mfumo wa kuhakiki haupatikani sasa. Jaribu tena baadaye.'});
const k=cfg(),now=Date.now(),pa=amt(j.text);let low=false,old=false,used=false;if(byName&&tt.length===1){const n=list.filter(m=>{const bd=String(m.body||''),t=Date.parse(String(m.received||'').replace(' ','T')),id=ids(bd)[0]||('SMS'+(m._id||m.received));return nm(nameOf(bd)).includes(tt[0])&&RECV.test(bd)&&!SENT.test(bd)&&!(t&&now-t>k.hrs*36e5)&&!(paid[id]&&paid[id].cid!==j.cid)}).length;if(n>1)return js(res,{ok:false,error:'Jina hili linafanana na malipo zaidi ya moja. Andika jina kamili la aliyetuma.'})}
for(const m of list){const body=String(m.body||''),up=body.toUpperCase();let id;
if(byName){const N=nm(nameOf(body));if(!(N.length&&tt.every(x=>N.includes(x))))continue;id=ids(body)[0]||('SMS'+(m._id||m.received))}
else id=cand.find(x=>up.includes(x));
if(!id||!RECV.test(body)||SENT.test(body))continue;
const a=amt(body),t=Date.parse(String(m.received||'').replace(' ','T'));
if(t&&now-t>k.hrs*36e5){old=true;continue}
if(pa&&a&&pa!==a)continue;
if(k.min&&a<k.min){low=true;continue}
const P=parseFloat(j.price)||0,sv=String(j.svc||''),cd=j.cid||'',u=paid[id];
if(u&&!(P&&u.cid===cd&&u.svc===sv&&!u.done)){used=true;continue}
if(!u){paid[id]={t:now,cid:cd,amt:a,svc:sv};save()}
if(!P)return js(res,{ok:true,id,amount:a});
let tot=0;const mine=Object.keys(paid).filter(x=>paid[x].cid===cd&&paid[x].svc===sv&&!paid[x].done);mine.forEach(x=>tot+=paid[x].amt||0);
if(tot>=P){mine.forEach(x=>paid[x].done=true);save();return js(res,{ok:true,id,amount:tot})}
return js(res,{ok:false,partial:true,owed:P-tot,error:'Bado unadaiwa TSh '+(P-tot)+' (umelipa TSh '+tot+' kati ya '+P+'). Tuma muamala mwingine kisha hakiki tena.'})}
js(res,{ok:false,error:used?'Muamala huu umeshatumika.':low?'Kiasi kilicholipwa ni kidogo kuliko kinachotakiwa.':old?'Muamala huu ni wa zamani sana.':'Muamala haujapatikana bado. Subiri dakika 1 hadi 2 kisha jaribu tena.'})})});
return true}};
