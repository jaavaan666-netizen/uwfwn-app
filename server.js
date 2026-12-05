const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||8080,ROOT=__dirname,PUB=path.join(ROOT,'public'),DATA=path.join(ROOT,'data');
const SITE=path.join(DATA,'site.json'),AUTH=path.join(DATA,'auth.json');
const tokens=new Set();
const DEF_LOC='Habari, nahitaji mfanyakazi wa ndani.\nEneo: {eneo}\nMkoa: {mkoa}\nWilaya: {wilaya}\nKata: {kata}',DEF_SVC='Habari, nahitaji huduma: {huduma} - {submenu}';
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
function setPass(p){const s=crypto.randomBytes(16).toString('hex');fs.writeFileSync(AUTH,JSON.stringify({s,h:hash(p,s)}))}
if(!fs.existsSync(AUTH))setPass('admin123');
const checkPass=p=>{const a=JSON.parse(fs.readFileSync(AUTH));const x=Buffer.from(hash(String(p),a.s),'hex'),y=Buffer.from(a.h,'hex');return crypto.timingSafeEqual(x,y)};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
function body(req){return new Promise((ok,no)=>{let d='',n=0;req.on('data',c=>{n+=c.length;if(n>15e6){no(new Error('big'));req.destroy()}else d+=c});req.on('end',()=>{try{ok(JSON.parse(d||'{}'))}catch(e){no(e)}});req.on('error',no)})}
const STATS=path.join(DATA,'stats.json');
let ST={days:{},total:{v:0,w:0}},seen={},dirty=false;
try{ST=JSON.parse(fs.readFileSync(STATS))}catch(e){}
ST.days=ST.days||{};ST.total=ST.total||{v:0,w:0};ST.salt=ST.salt||crypto.randomBytes(8).toString('hex');
const dayKey=(t=Date.now())=>new Date(t+3*36e5).toISOString().slice(0,10);
setInterval(()=>{const n=Date.now();for(const i in seen)if(n-seen[i]>6e5)delete seen[i];if(dirty){dirty=false;try{fs.writeFileSync(STATS+'.tmp',JSON.stringify(ST));fs.renameSync(STATS+'.tmp',STATS)}catch(e){}}},30000);
function hit(req,t){
 const ua=String(req.headers['user-agent']||'');
 if(/bot|crawl|spider|preview|facebookexternalhit|whatsapp|curl|wget|monitor/i.test(ua))return;
 const ip=String(req.headers['cf-connecting-ip']||req.socket.remoteAddress||'');
 const id=crypto.createHash('sha256').update(ST.salt+ip+ua).digest('hex').slice(0,12);
 seen[id]=Date.now();
 if(t==='ping')return;
 const k=dayKey(),d=ST.days[k]||(ST.days[k]={v:0,w:0,u:[]});
 if(t==='wa'){d.w++;ST.total.w++}else{d.v++;ST.total.v++;if(!d.u.includes(id))d.u.push(id)}
 const ks=Object.keys(ST.days).sort();while(ks.length>90)delete ST.days[ks.shift()];
 dirty=true}
function statsOut(){
 const now=Date.now(),days=[];
 for(let i=0;i<30;i++){const k=dayKey(now-i*864e5),x=ST.days[k]||{v:0,w:0,u:[]};days.push({d:k,v:x.v,w:x.w,u:x.u.length,ids:x.u})}
 const agg=n=>{const s=new Set();let v=0,w=0;days.slice(0,n).forEach(x=>{v+=x.v;w+=x.w;x.ids.forEach(i=>s.add(i))});return{v,w,u:s.size}};
 const online=Object.values(seen).filter(t=>now-t<18e4).length;
 return{online,today:agg(1),yesterday:{v:days[1].v,w:days[1].w,u:days[1].u},d7:agg(7),d30:agg(30),total:ST.total,days:days.slice(0,14).map(x=>({d:x.d,v:x.v,u:x.u,w:x.w}))}}
const PHD=path.join(DATA,'photos'),PHJ=path.join(DATA,'photos.json');
fs.mkdirSync(PHD,{recursive:true});
let PH={next:1,items:[]};try{PH=JSON.parse(fs.readFileSync(PHJ))}catch(e){}
const phSave=()=>{fs.writeFileSync(PHJ+'.tmp',JSON.stringify(PH));fs.renameSync(PHJ+'.tmp',PHJ)};
const phList=m=>PH.items.filter(p=>p.menu===m).map(p=>({id:p.id,no:p.no}));
function jpg(s){const m=/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(String(s||''));if(!m)return null;const b=Buffer.from(m[1],'base64');return b.length>8&&b.length<9e5&&b[0]===0xff&&b[1]===0xd8?b:null}
function phUp(res,b){const m=parseInt(b.menu),f=jpg(b.full),t=jpg(b.thumb);if(!(m>=0&&m<20)||!f||!t)return send(res,400,{error:'invalid'});
 const id=crypto.randomBytes(6).toString('hex'),no=PH.next++;fs.writeFileSync(path.join(PHD,id+'.jpg'),f);fs.writeFileSync(path.join(PHD,id+'_t.jpg'),t);PH.items.push({id,no,menu:m});phSave();return send(res,200,{ok:true,id,no})}
function phDel(res,b){const id=String(b.id||'');if(!/^[a-f0-9]{12}$/.test(id))return send(res,400,{error:'invalid'});const i=PH.items.findIndex(p=>p.id===id);if(i<0)return send(res,404,{error:'nf'});PH.items.splice(i,1);phSave();for(const s of ['','_t'])try{fs.unlinkSync(path.join(PHD,id+s+'.jpg'))}catch(e){}return send(res,200,{ok:true})}
const hs=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0};
function photosFor(m,k){let s={};try{s=JSON.parse(fs.readFileSync(SITE)).settings||{}}catch(e){}
 const cnt=Math.min(100,Math.max(1,parseInt(s.photoCount)||30)),secs=Math.min(86400,Math.max(1,parseInt(s.photoSecs)||(parseInt(s.photoMins)||1)*60));
 const all=phList(m);let a=(Math.imul(Math.floor(Date.now()/(secs*1000)),2654435761)+m*97+hs(k))>>>0;
 const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 for(let i=all.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 return{items:all.slice(0,cnt)}}
function serveW(req,res,id){const p=PH.items.find(x=>x.id===id);if(!/^[a-f0-9]{12}$/.test(id)||!p){res.writeHead(404);return res.end('nf')}
 let st={};try{st=JSON.parse(fs.readFileSync(SITE)).settings||{}}catch(e){}
 const q=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const hh=String(req.headers.host||''),h=/^[a-z0-9.:-]+$/i.test(hh)?hh:'localhost',o=(/^(localhost|127\.|192\.168\.)/.test(h)?'http://':'https://')+h,no=String(p.no).padStart(3,'0'),img=o+'/p/'+id+'.jpg',ti=q(String(st.photoWord||'Mfanyakazi namba')+' '+no),ds=q(st.photoDesc||'Bonyeza kuona picha');
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
 res.end('<!doctype html><html lang="sw"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+ti+'</title><meta property="og:type" content="website"><meta property="og:title" content="'+ti+'"><meta property="og:description" content="'+ds+'"><meta property="og:image" content="'+img+'"><meta property="og:image:type" content="image/jpeg"><meta property="og:url" content="'+q(o+req.url)+'"><meta name="twitter:card" content="summary_large_image"><style>body{margin:0;background:#0b0b0b;color:#fff;font-family:system-ui,sans-serif;text-align:center}img{max-width:100%;max-height:85vh}</style></head><body><h2>'+ti+'</h2><img src="/p/'+id+'.jpg" alt=""></body></html>')}
function servePhoto(res,f){if(!/^[a-f0-9]{12}(_t)?\.jpg$/.test(f)){res.writeHead(404);return res.end('nf')}const p=path.join(PHD,f);if(!fs.existsSync(p)){res.writeHead(404);return res.end('nf')}res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=86400'});fs.createReadStream(p).pipe(res)}
let fails={};
const CHAT=require('./chatserver.js')({DATA,tokens});
const PAY=require('./payserver.js')({DATA,SITE,tokens,PROXY:typeof PROXY!=='undefined'&&PROXY});
http.createServer(async(req,res)=>{
 try{
  const url=req.url.split('?')[0];
  if(PAY(req,res,url)||CHAT(req,res,url))return;
  if(url==='/api/site'&&req.method==='GET'){const d=JSON.parse(fs.readFileSync(SITE));d.settings=Object.assign({waIntro:'Habari, nahitaji mfanyakazi wa ndani.',waSvcIntro:'Habari, nahitaji huduma.',photoLabel:'Picha za wafanyakazi',photoTitle:'Chagua mfanyakazi',photoCount:'30',photoSecs:'60',photoPicked:'Umechagua mfanyakazi'},d.settings);return send(res,200,d)}
  if(url==='/api/photos'&&req.method==='GET'){res.setHeader('Cache-Control','no-store');return send(res,200,photosFor(parseInt(new URL(req.url,'http://x').searchParams.get('m'))||0,new URL(req.url,'http://x').searchParams.get('k')||''))}
  if(url.startsWith('/w/')&&req.method==='GET')return serveW(req,res,url.slice(3));
  if(url.startsWith('/p/')&&req.method==='GET')return servePhoto(res,url.slice(3));
  if(url.startsWith('/api/')&&req.method==='POST'){
   const b=await body(req),ip=req.socket.remoteAddress;
   if(url==='/api/login'){
    if((fails[ip]||0)>=10)return send(res,429,{error:'Jaribio nyingi, subiri kidogo'});
    if(checkPass(b.p)){fails[ip]=0;const t=crypto.randomBytes(24).toString('hex');tokens.add(t);return send(res,200,{t})}
    fails[ip]=(fails[ip]||0)+1;setTimeout(()=>fails[ip]=0,6e5);return send(res,401,{error:'bad'});
   }
   if(url==='/api/hit'){hit(req,b.t==='ping'||b.t==='wa'?b.t:'view');return send(res,200,{ok:1})}
   if(!tokens.has(req.headers['x-t']))return send(res,401,{error:'auth'});
   if(url==='/api/stats')return send(res,200,statsOut());
   if(url==='/api/stats/clear'){for(const k of Object.keys(ST)){const v=ST[k];if(k==='salt')ST[k]=require('crypto').randomBytes(8).toString('hex');else if(Array.isArray(v))ST[k]=[];else if(v&&typeof v==='object'){if(k==='total'){for(const q in v)v[q]=0}else ST[k]={}}else if(typeof v==='number')ST[k]=0}for(const i in seen)delete seen[i];dirty=true;try{fs.writeFileSync(STATS,JSON.stringify(ST))}catch(e){}return send(res,200,{ok:true})}
   if(url==='/api/photos-admin')return send(res,200,{items:phList(parseInt(b.menu)||0)});
   if(url==='/api/photo-up')return phUp(res,b);
   if(url==='/api/photo-del')return phDel(res,b);
   if(url==='/api/save'){
    if(!b.settings||!Array.isArray(b.menus)||!b.locations)return send(res,400,{error:'invalid'});
    fs.writeFileSync(SITE+'.tmp',JSON.stringify(b));fs.renameSync(SITE+'.tmp',SITE);return send(res,200,{ok:true});
   }
   if(url==='/api/pass'){
    if(typeof b.p!=='string'||b.p.length<6)return send(res,400,{ok:false});
    setPass(b.p);return send(res,200,{ok:true});
   }
   return send(res,404,{error:'nf'});
  }
  let f=url==='/'?'/index.html':url==='/admin'?'/admin.html':url;
  const full=path.normalize(path.join(PUB,f));
  if(!full.startsWith(PUB)||!fs.existsSync(full)||fs.statSync(full).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':types[path.extname(full)]||'application/octet-stream'});fs.createReadStream(full).pipe(res);
 }catch(e){send(res,500,{error:'server'})}
}).listen(PORT,'0.0.0.0',()=>console.log('UWFWN iko hewani: http://localhost:'+PORT+'  |  Admin: http://localhost:'+PORT+'/admin'));
