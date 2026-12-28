const $=i=>document.getElementById(i),N=44,TW=32,TH=16,TEAM=['#2c66c9','#c8372a'];
/* ---------- données du jeu (équilibrage) ---------- */
const AGES=['Âge des Clans','Âge des Fiefs','Âge des Couronnes'];
const D={
 vill:{n:'Villageois',hp:40,atk:3,cd:1.4,sp:1.6,c:{f:50},t:9,u:1},
 lance:{n:'Lancier',hp:62,atk:6,cd:1.3,sp:1.55,c:{f:50,w:25},t:10,u:1,m:1,vs:{cav:2.6}},
 epee:{n:'Épéiste',hp:88,atk:9,cd:1.3,sp:1.5,c:{f:60,g:25},t:12,u:1,m:1,age:1,vs:{lance:1.25}},
 arc:{n:'Archer',hp:42,atk:6,cd:1.6,sp:1.6,r:4.6,c:{w:40,g:25},t:12,u:1,m:1,age:1,vs:{lance:1.6}},
 cav:{n:'Cavalier',hp:115,atk:11,cd:1.4,sp:2.6,c:{f:75,g:45},t:15,u:1,m:1,age:1,vs:{arc:1.5,vill:1.3}},
 bel:{n:'Bélier',hp:230,atk:4,cd:2.4,sp:.95,c:{w:150,g:75},t:20,u:1,m:1,age:2,siege:55},
 forum:{n:'Forum',hp:1500,s:3,r:6,atk:9,cd:1.4,pop:8,drop:1,mk:['vill'],c:{},t:1},
 maison:{n:'Maison',hp:300,s:2,pop:6,c:{w:50},t:12,d:'+6 habitants'},
 ferme:{n:'Ferme',hp:120,s:2,c:{w:60},t:9,d:'nourriture sans fin'},
 camp:{n:'Dépôt',hp:260,s:2,drop:1,c:{w:80},t:11,d:'raccourcit les trajets'},
 caserne:{n:'Caserne',hp:650,s:3,mk:['lance','epee','bel'],c:{w:130},t:20,d:'infanterie, béliers'},
 archerie:{n:'Archerie',hp:550,s:3,age:1,mk:['arc'],c:{w:140},t:20,d:'archers'},
 ecurie:{n:'Écurie',hp:600,s:3,age:1,mk:['cav'],c:{w:150},t:20,d:'cavaliers'},
 forge:{n:'Forge',hp:500,s:2,age:1,c:{w:120},t:18,d:'améliorations'},
 tour:{n:'Tour',hp:600,s:1,age:1,r:6.5,atk:11,cd:1.3,c:{w:90,g:60},t:20,d:'défense'},
 tree:{s:1,res:'w',amt:110},gold:{s:1,res:'g',amt:700},berry:{s:1,res:'f',amt:260}};
const BUILD=['maison','ferme','camp','caserne','archerie','ecurie','forge','tour'];
const UP={outils:{n:'Outils',d:'récolte +20 %',c:{f:120,w:120},t:22,at:'forum'},lames:{n:'Lames',d:'mêlée +2',c:{f:120,g:80},t:22,at:'forge'},fleches:{n:'Flèches',d:'tir +2',c:{w:120,g:80},t:22,at:'forge'},cuir:{n:'Armures',d:'dégâts reçus −1',c:{f:120,g:100},t:24,at:'forge'}};
const AGEC=[{f:350,g:80},{f:650,g:350}],AGET=[25,35];
const DIF=[{n:'Facile',rate:.75,vill:13,wave:400,size:5,every:130},{n:'Normal',rate:1,vill:19,wave:300,size:6,every:105},{n:'Difficile',rate:1.3,vill:25,wave:215,size:7,every:85}];
const RN={f:'nourriture',w:'bois',g:'or'},RC={f:'#d8412e',w:'#9a5a2c',g:'#d99a14'};
/* ---------- état : S est du JSON pur, donc sauvegardable tel quel ---------- */
let S=null,ids=new Map(),occ=new Int32Array(N*N),units=[],blds=[],demo=true,paused=true,speed=1,dif=1,fx=[],sel=[],place=null,lasso=null,lassoOn=false,ping=null,sound=true;
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,ti=(x,y)=>(y|0)*N+(x|0),inm=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const get=i=>ids.get(i),sz=e=>D[e.k]?.s||0;
function add(k,o,x,y,done=1){const d=D[k],s=d.s||0,e={id:S.nid++,k,o,x:s?x+s/2:x,y:s?y+s/2:y};
 if(d.res)e.amt=d.amt,e.v=R()*4|0;else{e.hp=d.hp;e.cd=0}
 if(d.u)Object.assign(e,{od:{t:'idle'},path:null,ca:0,ck:'f',dir:1,an:R()*4,ac:0,fail:0,tm:R()*.4});else if(!d.res){e.pr=done;if(!done)e.hp=d.hp*.1;e.q=[]}
 S.e.push(e);reg(e);return e}
function reg(e){ids.set(e.id,e);const d=D[e.k];if(d.u)units.push(e);else{if(!d.res)blds.push(e);foot(e,e.id)}}
function foot(e,v){const s=sz(e),a=Math.round(e.x-s/2),b=Math.round(e.y-s/2);for(let j=0;j<s;j++)for(let i=0;i<s;i++)occ[(b+j)*N+a+i]=v}
function kill(e){if(!ids.has(e.id))return;ids.delete(e.id);S.e.splice(S.e.indexOf(e),1);if(D[e.k].u)units.splice(units.indexOf(e),1);else{foot(e,0);const i=blds.indexOf(e);if(i>=0)blds.splice(i,1)}sel=sel.filter(i=>i!==e.id)}
function load(s){S=s;ids.clear();occ.fill(0);units=[];blds=[];fx=[];sel=[];place=null;S.e.forEach(reg)}
const blk=(x,y)=>{if(!inm(x,y))return true;const i=ti(x,y);if(S.map[i]===1)return true;const o=occ[i];return o?get(o)?.k!=='ferme':false};
const rd=(x,y,e)=>{const h=sz(e)/2;return hyp(Math.max(Math.abs(x-e.x)-h,0),Math.max(Math.abs(y-e.y)-h,0))};
/* ---------- création de l'île ---------- */
function hash(x,y,s){let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function noise(x,y,s){const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(a,b,s)*(1-u)+hash(a+1,b,s)*u)*(1-v)+(hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u)*v}
function newGame(d){load({v:1,seed:R()*1e6|0,nid:1,t:0,dif:d,map:new Array(N*N).fill(0),e:[],pj:[],p:[0,1].map(()=>({f:200,w:200,g:100,age:0,up:{},got:0,kills:0,lost:0})),ai:{next:DIF[d].wave,wave:0,t:0},step:0,over:0});
 const M=N-1,sd=S.seed,mir=(k,x,y)=>{for(const[a,b]of[[x,y],[M-x,M-y]])if(inm(a,b)&&!S.map[b*N+a]&&!occ[b*N+a]&&hyp(a-34,b-34)>4.3&&hyp(a-9,b-9)>4.3)add(k,-1,a,b)};
 for(let y=0;y<N;y++)for(let x=0;x<=M;x++){const c=hyp(x-M/2,y-M/2)/(N/2),e=Math.max(Math.abs(x-M/2),Math.abs(y-M/2))/(N/2),q=(noise(x/5,y/5,sd)+noise((M-x)/5,(M-y)/5,sd))/2;if(e*.62+c*.38+q*.2>1.04||e>.93)S.map[y*N+x]=1}
 for(const[a,b,r]of[[31,12,3.1],[12,31,3.1]])for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(hyp(x-a,y-b)<r+noise(x/2,y/2,9)*.8-.4)S.map[y*N+x]=1;
 add('forum',0,33,33);add('forum',1,8,8);
 for(const[x,y]of[[28,33],[28,34],[29,33],[29,35],[28,35]])mir('berry',x,y);
 for(const[x,y]of[[35,28],[36,28],[36,29],[37,29]])mir('gold',x,y);
 for(const[x,y]of[[21,20],[21,21],[24,16],[25,16],[25,17]])mir('gold',x,y);
 for(const[x,y]of[[33,22],[34,22],[34,23]])mir('berry',x,y);
 const cl2=[[33,39.5,2],[39.5,34,2],[27,29,1.8],[30,26,2.2],[26,38,2.4],[38,24,2.4],[20,27,2.4],[36,17,2],[16,20,1.8],[24,25,1.3]];
 for(const[a,b,r]of cl2)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(hyp(x-a,y-b)<r+hash(x,y,sd)*1.3-.6)mir('tree',x,y);
 for(let i=0;i<26;i++)mir('tree',3+R()*38|0,3+R()*38|0);
 for(const o of[0,1]){const s=o?-1:1,c=o?9.5:34.5;for(let i=0;i<4;i++){const u=add('vill',o,c-s*(2.3+i%2*.6),c-s*(1.6-(i>>1)*1.3));if(i<2)gather(u,near(u,e=>e.k==='berry'))}add('lance',o,c-s*2.4,c-s*2.6)}
 paintLand();cam.x=0;cam.y=(33+33)*TH;cam.z=innerWidth<500?1.05:1.3}
/* ---------- chemins (A*) ---------- */
const gs=new Float32Array(N*N),from=new Int32Array(N*N),st=new Int32Array(N*N),cls=new Int32Array(N*N);let stamp=0,hN=0;const hI=new Int32Array(N*N*8),hF=new Float32Array(N*N*8);
function hPush(i,f){let c=hN++;while(c){const p=c-1>>1;if(hF[p]<=f)break;hI[c]=hI[p];hF[c]=hF[p];c=p}hI[c]=i;hF[c]=f}
function hPop(){const r=hI[0],i=hI[--hN],f=hF[hN];let c=0;for(;;){let k=c*2+1;if(k>=hN)break;if(k+1<hN&&hF[k+1]<hF[k])k++;if(hF[k]>=f)break;hI[c]=hI[k];hF[c]=hF[k];c=k}hI[c]=i;hF[c]=f;return r}
function los(x0,y0,x1,y1){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d*5),px=-(y1-y0)/(d||1)*.22,py=(x1-x0)/(d||1)*.22;for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(blk(x+px,y+py)||blk(x-px,y-py))return false}return true}
function findPath(u,t,r){const s=ti(cl(u.x,0,N-.01),cl(u.y,0,N-.01));stamp++;hN=0;gs[s]=0;from[s]=-1;st[s]=stamp;let best=s,bd=1e9;const h=i=>rd(i%N+.5,(i/N|0)+.5,t);hPush(s,h(s));
 while(hN){const c=hPop();if(cls[c]===stamp)continue;cls[c]=stamp;const d=h(c);if(d<bd)bd=d,best=c;if(d<=r)break;const cx=c%N,cy=c/N|0;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const x=cx+i,y=cy+j;if(blk(x,y)||i&&j&&(blk(cx+i,cy)||blk(cx,cy+j)))continue;const n=y*N+x,g=gs[c]+(i&&j?1.414:1);if(st[n]!==stamp||g<gs[n]-.001){st[n]=stamp;gs[n]=g;from[n]=c;hPush(n,g+h(n))}}}
 let p=[];for(let c=best;c>=0&&c!==s;c=from[c])p.push([c%N+.5,(c/N|0)+.5]);p.reverse();
 if(!sz(t)&&r<.8&&bd<.8&&!blk(t.x,t.y)){if(p.length)p.pop();p.push([t.x,t.y])}
 const o=[];let x=u.x,y=u.y,i=0;while(i<p.length){let j=i;while(j+1<p.length&&j-i<14&&los(x,y,p[j+1][0],p[j+1][1]))j++;o.push(p[j]);[x,y]=p[j];i=j+1}return o}
/* ---------- règles ---------- */
const own=(o,f)=>blds.filter(b=>b.o===o&&(!f||b.k===f)),done=(o,f)=>blds.some(b=>b.o===o&&b.k===f&&b.pr>=1);
const pop=o=>{let n=0;for(const u of units)if(u.o===o)n++;return n},que=o=>{let n=0;for(const b of blds)if(b.o===o)for(const q of b.q)if(D[q.k]?.u)n++;return n},cap=o=>{let n=0;for(const b of blds)if(b.o===o&&b.pr>=1)n+=D[b.k].pop||0;return Math.min(n,60)};
const can=(o,c)=>Object.keys(c).every(k=>S.p[o][k]>=c[k]),pay=(o,c,s=1)=>{for(const k in c)S.p[o][k]-=c[k]*s};
const upC=(o,k)=>{const l=S.p[o].up[k]||0,c={};for(const r in UP[k].c)c[r]=UP[k].c[r]*(l+1);return c};
function near(u,f,max=99){let b=null,bd=max;for(const e of S.e){if(!f(e))continue;const d=rd(u.x,u.y,e);if(d<bd)bd=d,b=e}return b}
const resOf=e=>e.k==='ferme'?'f':D[e.k].res;
const farmFree=(f,u)=>{const w=f.w&&get(f.w);return !w||w===u||!(w.od.t==='gat'&&w.od.tg===f.id||w.od.t==='drop'&&w.od.bk===f.id)};
const findRes=(u,r,max,no)=>near(u,e=>e.id!==no&&(D[e.k].res===r||r==='f'&&e.k==='ferme'&&e.o===u.o&&e.pr>=1&&farmFree(e,u)),max);
function ord(u,o){u.od=o;u.path=null;u.fail=0;u.ac=0;u.rt=0}
function gather(u,e){if(!e)return;const r=resOf(e);if(e.k==='ferme'){if(!farmFree(e,u)){const f=findRes(u,'f',12);if(!f)return ord(u,{t:'idle'});e=f}if(e.k==='ferme')e.w=u.id}if(u.ck!==r)u.ca=0,u.ck=r;ord(u,{t:'gat',tg:e.id,r})}
function drop(u,bk){ord(u,{t:'drop',bk,r:u.ck})}
function enq(b,k){const o=b.o,P=S.p[o];let c,t;if(k==='age'){if(P.age>1||own(o).some(x=>x.q.some(q=>q.k==='age')))return'';c=AGEC[P.age];t=AGET[P.age]}else if(UP[k]){c=upC(o,k);t=UP[k].t;if((P.up[k]||0)>=2||own(o).some(x=>x.q.some(q=>q.k===k)))return''}else{c=D[k].c;t=D[k].t;if(pop(o)+que(o)>=cap(o))return cap(o)>=60?'Population maximale atteinte':'Construisez une maison pour loger vos troupes'}
 if(b.q.length>=5)return'File d’attente pleine';if(!can(o,c))return'Il manque : '+Object.keys(c).filter(r=>P[r]<c[r]).map(r=>RN[r]).join(', ');pay(o,c);b.q.push({k,t,T:t,c});return 1}
function freeSpot(k,x,y,o){const s=D[k].s;for(let j=0;j<s;j++)for(let i=0;i<s;i++){const a=x+i,b=y+j;if(!inm(a,b)||S.map[b*N+a]||occ[b*N+a])return false;if(units.some(u=>u.o!==o&&(u.x|0)===a&&(u.y|0)===b))return false}return true}
function build(o,k,x,y,vs){const c=D[k].c;if(!can(o,c)||!freeSpot(k,x,y,o))return null;pay(o,c);const b=add(k,o,x,y,0);if(k!=='ferme')for(const u of units)if(rd(u.x,u.y,b)===0)eject(u);for(const u of units)if(u.path)u.path=null;vs.forEach(u=>ord(u,{t:'bld',tg:b.id}));return b}
function eject(u){for(let r=1;r<8;r++)for(let a=0;a<16;a++){const x=u.x+Math.cos(a*.3927)*r*.6,y=u.y+Math.sin(a*.3927)*r*.6;if(!blk(x,y)){u.x=x;u.y=y;u.path=null;return}}}
function move(us,x,y,am){let i=0,r=0,a=0;for(const u of us){let px=x,py=y,t=0;while(t++<80){px=x+Math.cos(a)*r;py=y+Math.sin(a)*r;if(!r)r=.75;else{a+=.78/r;if(a>6.28)a=0,r+=.7}if(!blk(px,py))break}ord(u,{t:'move',x:px,y:py,am})}}
const isM=u=>!!D[u.k].m;
function dmg(a,e,base){const d=D[a.k],P=S.p[a.o],b=!D[e.k].u;let v=base??d.atk;if(d.m&&a.k!=='bel')v+=(P.up[a.k==='arc'?'fleches':'lames']||0)*2;if(d.r&&b===false&&!d.u)v+=P.age*2;v*=d.vs?.[e.k]||1;if(b)v=d.siege||v*(d.r?.25:.45);else{if(isM(e))v-=(S.p[e.o].up.cuir||0);if(e.k==='bel')v=d.r?1:v*1.6}return Math.max(1,v)}
let lastAl=-99;
function hit(a,e,v){if(!ids.has(e.id)||S.over)return;e.hp-=v;e.hu=S.t;if(D[e.k].u&&fx.length<150)fx.push({t:'p',x:e.x,y:e.y,z:16,c:'#a81f14',l:.35,L:.35,vx:R()-.5,vy:R()-.5});
 if(e.o===0&&S.t-lastAl>14&&!demo){lastAl=S.t;ping={x:e.x,y:e.y,t:S.t};toast('On nous attaque !');snd(180,.3,'sawtooth')}
 if(e.hp<=0){S.p[a.o].kills++;S.p[e.o].lost++;if(D[e.k].u)fx.push({t:'d',k:e.k,o:e.o,x:e.x,y:e.y,dir:e.dir,l:5,L:5});else for(let i=0;i<26;i++)fx.push({t:'p',x:e.x+(R()-.5)*sz(e),y:e.y+(R()-.5)*sz(e),z:R()*30,c:i%2?'#8c7a66':'#5b4636',l:1.2,L:1.2,vx:(R()-.5)*2,vy:(R()-.5)*2,r:4});kill(e);if(e.k==='forum')finish(e.o===1);return}
 if(D[e.k].u&&isM(e)&&e.od.t==='idle'&&ids.has(a.id))ord(e,{t:'atk',tg:a.id,auto:1})}
function shoot(a,e,z){const d=hyp(e.x-a.x,e.y-a.y);S.pj.push({x:a.x,y:a.y,z,o:a.o,k:a.k,id:a.id,tg:e.id,tx:e.x,ty:e.y,t:0,T:Math.max(.15,d/9)})}
function foe(u,r){let b=null,bd=r;for(const e of units)if(e.o!==u.o){const d=hyp(e.x-u.x,e.y-u.y)+(isM(e)?0:1)+(u.k==='bel'?20:0);if(d<bd)bd=d,b=e}if(!b&&D[u.k].u)for(const e of blds)if(e.o!==u.o){const d=rd(u.x,u.y,e)+(e.k==='ferme'?2:0);if(d<bd)bd=d,b=e}return b}
/* renvoie true quand l'unité est à portée r de e */
function reach(u,e,r,dt){const d=rd(u.x,u.y,e);if(d<=(u.ac?r+.3:r)){u.path=null;return true}
 u.rt-=dt;if(!u.path||(!sz(e)&&u.rt<=0)){if(u.path===null&&u.rt>0&&u.fail)return false;u.path=findPath(u,e,r<.6?.01:Math.max(.72,r-.4));u.rt=.7;if(!u.path.length){u.fail++;u.path=null;return false}}
 if(step(u,dt)){u.path=null;if(rd(u.x,u.y,e)>r)u.fail++}return false}
function step(u,dt){if(!u.path||!u.path.length)return true;let m=D[u.k].sp*dt;u.mv=1;while(m>0&&u.path.length){const[a,b]=u.path[0],dx=a-u.x,dy=b-u.y,d=hyp(dx,dy);if(d<=m){u.x=a;u.y=b;m-=d;u.path.shift()}else{const x=u.x+dx/d*m,y=u.y+dy/d*m;if(blk(x,y)&&!blk(u.x,u.y)){u.path=null;u.fail++;return false}u.x=x;u.y=y;m=0}const s=dx-dy;if(Math.abs(s)>.02)u.dir=s>0?1:-1}return !u.path.length}
const face=(u,e)=>{const s=(e.x-e.y)-(u.x-u.y);if(Math.abs(s)>.05)u.dir=s>0?1:-1};
function tickU(u,dt){const d=D[u.k],o=u.od;u.mv=0;u.cd-=dt;u.tm-=dt;let look=false;if(u.tm<=0){u.tm=.4;look=true}
 const back=()=>o.bk2?ord(u,o.bk2):ord(u,{t:'idle'});
 switch(o.t){
 case'idle':if(d.m&&look){const e=foe(u,u.k==='bel'?3:6);if(e)ord(u,{t:'atk',tg:e.id,auto:1})}break;
 case'move':if(o.am&&look){const e=foe(u,5.5);if(e){ord(u,{t:'atk',tg:e.id,auto:1,bk2:{t:'move',x:o.x,y:o.y,am:1}});break}}
  if(!u.path){u.path=findPath(u,o,.72);if(u.fail>4)return ord(u,{t:'idle'})}if(step(u,dt))ord(u,{t:'idle'});break;
 case'atk':{const e=get(o.tg);if(!e||o.auto&&rd(u.x,u.y,e)>10||u.fail>3)return back();
  if(o.auto&&look&&!D[e.k].u&&u.k!=='bel'){const f=units.find(q=>q.o!==u.o&&hyp(q.x-u.x,q.y-u.y)<4.5);if(f){o.tg=f.id;u.path=null;return}}
  if(reach(u,e,d.r||(sz(e)?.95:.85),dt)){u.ac=1;face(u,e);if(u.cd<=0){u.cd=d.cd;u.sw=S.t;if(d.r)shoot(u,e,18);else{hit(u,e,dmg(u,e));if(vis(u))snd(d.siege?70:900+R()*400,.05,d.siege?'square':'triangle',.05)}}}else u.ac=0;break}
 case'gat':{const e=get(o.tg);if(u.ca>=10)return drop(u,o.tg);if(!e||u.fail>2||e.k==='ferme'&&e.w!==u.id){const n=findRes(u,o.r,14,u.fail>2?o.tg:0);if(n)gather(u,n);else if(u.ca)drop(u,0);else ord(u,{t:'idle'});return}
  if(reach(u,e,e.k==='ferme'?.05:.95,dt)){if(!u.ac&&e.k==='ferme'){u.x=cl(u.x,e.x-.7,e.x+.7);u.y=cl(u.y,e.y-.7,e.y+.7)}u.ac=1;if(e.k!=='ferme')face(u,e);
   const P=S.p[u.o],q=dt*(e.k==='ferme'?.78:.95)*(1+(P.up.outils||0)*.2)*(u.o?DIF[S.dif].rate:1);u.ca+=q;if(u.cd<=0){u.cd=.9;u.sw=S.t;if(vis(u)){fx.push({t:'p',x:e.k==='ferme'?u.x:e.x,y:e.k==='ferme'?u.y:e.y,z:9,c:RC[o.r],l:.4,L:.4,vx:R()-.5,vy:R()-.5});if(o.r!=='f')snd(o.r==='g'?1500:240,.04,'triangle',.02)}}
   if(e.amt!=null){e.amt-=q;if(e.amt<=0)kill(e)}}else u.ac=0;break}
 case'drop':{const b=near(u,e=>e.o===u.o&&D[e.k].drop&&e.pr>=1);if(!b||u.fail>4)return ord(u,{t:'idle'});if(reach(u,b,.95,dt)){const n=Math.round(u.ca),P=S.p[u.o];P[u.ck]+=n;P.got+=n;if(u.o===0&&n&&vis(u))fx.push({t:'t',s:'+'+n,c:RC[u.ck],x:u.x,y:u.y,l:1.1,L:1.1});u.ca=0;const e=get(o.bk);if(e&&resOf(e))gather(u,e);else if(o.bk!=null){const n2=findRes(u,u.ck,16);n2?gather(u,n2):ord(u,{t:'idle'})}else ord(u,{t:'idle'})}break}
 case'bld':{const e=get(o.tg);if(!e||u.fail>4)return ord(u,{t:'idle'});const M=D[e.k];
  if(e.pr>=1&&e.hp>=M.hp){let n=near(u,q=>q.o===u.o&&q.pr<1,8);if(n)return ord(u,{t:'bld',tg:n.id});if(e.k==='ferme')return gather(u,e);if(e.k==='camp'){n=near(u,q=>D[q.k].res&&q.k!=='berry',7)||near(u,q=>D[q.k].res,7);if(n)return gather(u,n)}const w=findRes(u,u.ck,9);return w&&u.o===0&&u.ca?gather(u,w):ord(u,{t:'idle'})}
  if(reach(u,e,e.k==='ferme'?.5:.95,dt)){u.ac=1;face(u,e);if(u.cd<=0){u.cd=.8;u.sw=S.t;if(vis(u))snd(420,.03,'square',.015)}if(e.pr<1){e.pr+=dt/M.t;e.hp=Math.min(M.hp,e.hp+M.hp*.9*dt/M.t);if(e.pr>=1){e.pr=1;if(e.o===0&&!demo){toast(M.n+' : construction terminée');snd(660,.15)}}}else e.hp=Math.min(M.hp,e.hp+dt*12)}else u.ac=0}}}
function tickB(b,dt){const d=D[b.k];if(b.pr<1)return;b.cd-=dt;if(d.r&&b.cd<=0){const e=foe(b,d.r+sz(b)/2);b.cd=e?d.cd:.4;if(e)shoot(b,e,b.k==='tour'?62:52)}
 const q=b.q[0];if(q){q.t-=dt;if(q.t<=0){b.q.shift();const P=S.p[b.o];if(q.k==='age'){P.age++;for(let i=0;i<30;i++)fx.push({t:'p',x:b.x+(R()-.5)*3,y:b.y+(R()-.5)*3,z:40*R(),c:'#ffd862',l:1.6,L:1.6,vx:R()-.5,vy:R()-.5,r:3});if(b.o===0){toast('Bienvenue dans l’'+AGES[P.age]);snd(523,.2);setTimeout(()=>snd(784,.35),180)}else toast('L’ennemi entre dans l’'+AGES[P.age])}
  else if(UP[q.k]){P.up[q.k]=(P.up[q.k]||0)+1;if(b.o===0)toast(UP[q.k].n+' : amélioration terminée')}
  else{let x=b.x+sz(b)/2+.4,y=b.y+sz(b)/2+.4;const u=add(q.k,b.o,x,y);if(blk(x,y))eject(u);if(b.o===0)snd(440,.08);const r=b.ra;if(r){const e=get(r.id);if(e&&q.k==='vill'&&resOf(e))gather(u,e);else if(r.r&&q.k==='vill'){const n=near(r,z=>D[z.k].res===r.r,12);n?gather(u,n):move([u],r.x,r.y)}else move([u],r.x+R()-.5,r.y+R()-.5)}else move([u],b.x+sz(b)/2+1+R(),b.y+sz(b)/2+.6+R()*.8)}}}}
function sep(dt){const g=new Map();for(const u of units){const k=ti(u.x,u.y);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(u)}
 for(const u of units)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=g.get(ti(u.x,u.y)+j*N+i);if(a)for(const v of a)if(v.id>u.id){let dx=u.x-v.x,dy=u.y-v.y,d=hyp(dx,dy);if(d<.5){if(d<.01)dx=R()-.5,dy=R()-.5,d=.5;const p=(.5-d)*2.6*dt/d;for(const[w,s]of[[u,p],[v,-p]]){if(w.mv&&w.od.t!=='atk')continue;const x=w.x+dx*s,y=w.y+dy*s;if(!blk(x,y))w.x=x,w.y=y}}}}}
/* ---------- adversaire ---------- */
function ai(){const A=S.ai,P=S.p[1],df=DIF[S.dif],base=own(1,'forum')[0];if(!base)return;const mine=units.filter(u=>u.o===1),vs=mine.filter(u=>u.k==='vill'),ar=mine.filter(isM),room=cap(1)-mine.length-que(1);
 const cnt={f:0,w:0,g:0};vs.forEach(u=>{const r=u.od.r;if(r)cnt[r]++});
 const want=P.age===0?{f:.55,w:.37,g:.08}:P.age===1?{f:.45,w:.27,g:.28}:{f:.4,w:.27,g:.33};
 const lack=()=>Object.keys(want).sort((a,b)=>(cnt[a]/want[a])-(cnt[b]/want[b]));
 for(const u of vs)if(u.od.t==='idle'){for(const r of lack()){const e=findRes(base,r,r==='f'?14:24);if(e){gather(u,near(u,q=>q.k===e.k&&q.k!=='ferme'&&rd(base.x,base.y,q)<rd(base.x,base.y,e)+4)||e);cnt[r]++;break}}}
 if(A.t%12===0&&vs.length>6){const l=lack(),hi=l[2],lo=l[0];if(cnt[hi]/want[hi]>cnt[lo]/want[lo]+4){const u=vs.find(v=>v.od.t==='gat'&&v.od.r===hi),e=u&&findRes(base,lo,24);if(e)gather(u,e)}}A.t++;
 const pend=own(1).filter(b=>b.pr<1);for(const b of pend)if(!vs.some(u=>u.od.t==='bld'&&u.od.tg===b.id)){const w=vs.filter(u=>u.od.t!=='bld').sort((p,q)=>rd(p.x,p.y,b)-rd(q.x,q.y,b))[0];if(w)ord(w,{t:'bld',tg:b.id})}
 const n=k=>own(1,k).length,put=(k,cx=base.x,cy=base.y,r0=3)=>{if(pend.length>2||!can(1,D[k].c)||(D[k].age||0)>P.age)return;const s=D[k].s;const g=k==='ferme'?0:1;let bx=-1,by=0,bd=16;for(let y=1;y<N-s;y++)for(let x=1;x<N-s;x++){const e=hyp(x+s/2-cx,y+s/2-cy);if(e<r0||e+R()*2>=bd)continue;let ok=true;for(let v=-g;v<s+g&&ok;v++)for(let h=-g;h<s+g;h++)if(S.map[(y+v)*N+x+h]||occ[(y+v)*N+x+h]){ok=false;break}if(ok)bd=e,bx=x,by=y}
  if(bx<0)return;const w=vs.filter(u=>u.od.t!=='bld').sort((p,q)=>hyp(p.x-bx,p.y-by)-hyp(q.x-bx,q.y-by)).slice(0,k==='caserne'?2:1);if(w.length&&build(1,k,bx,by,w))pend.push(1)};
 const farms=n('ferme'),berries=S.e.some(e=>e.k==='berry'&&rd(base.x,base.y,e)<12);
 if(room<3&&cap(1)<60&&!pend.some(b=>b.k==='maison'))put('maison');
 else if(!n('caserne')&&vs.length>=7)put('caserne',base.x+3,base.y+3,3);
 else if(n('camp')<1&&vs.length>=6){const t=findRes(base,'w',20);if(t)put('camp',t.x,t.y,1.5)}
 else if(n('camp')<2&&vs.length>=10){const t=findRes(base,'g',24);if(t)put('camp',t.x,t.y,1.5)}
 else if((!berries||vs.length>12)&&farms<Math.min(9,Math.ceil(vs.length*.45))&&(A.t%3||!P.age))put('ferme',base.x,base.y,2.6);
 else if(P.age>0){if(!n('archerie'))put('archerie');else if(!n('ecurie'))put('ecurie');else if(!n('forge'))put('forge');else if(n('tour')<1+S.dif)put('tour',base.x+4,base.y+4,1);else if(P.w>450&&n('caserne')<2)put('caserne')}
 const saving=P.age<2&&vs.length>=(P.age?14:10)*(S.dif?1:.85)&&ar.length>=(P.age?6:2);
 if(saving&&can(1,AGEC[P.age]))enq(base,'age');
 if(vs.length<df.vill&&base.q.length<1&&room>0)enq(base,'vill');
 if(room>0&&(!saving||ar.length<4+A.wave*2))for(const b of blds)if(b.o===1&&b.pr>=1&&b.q.length<1&&b!==base){const m=(D[b.k].mk||[]).filter(k=>(D[k].age||0)<=P.age);if(!m.length)continue;let k=m[R()*m.length|0];if(k==='bel'&&mine.filter(u=>u.k==='bel').length>2)k='epee';enq(b,k)}
 if(P.age&&vs.length>=12){const fo=own(1,'forge')[0];if(fo&&fo.pr>=1&&!fo.q.length&&P.g>250)enq(fo,['lames','fleches','cuir'][R()*3|0]);if(P.w>300&&P.f>300)enq(base,'outils')}
 const inv=units.find(u=>u.o===0&&blds.some(b=>b.o===1&&rd(u.x,u.y,b)<6));
 if(inv)ar.forEach(u=>{if(u.od.t==='idle'&&hyp(u.x-inv.x,u.y-inv.y)<22)move([u],inv.x,inv.y,1)});
 if(S.t>A.next&&ar.length>=df.size+A.wave*2){const t=near(base,e=>e.o===0&&D[e.k].s&&e.k!=='ferme')||own(0)[0];if(t){A.wave++;A.next=S.t+df.every;const go=A.wave>2?own(0,'forum')[0]||t:t;move(ar,go.x,go.y,1);toast('Une troupe rouge marche vers vous');snd(150,.5,'sawtooth')}}
 else if(A.wave&&!inv&&A.t%8===0&&S.t<A.next-20){const p0=own(0,'forum')[0];ar.forEach(u=>{if(u.od.t==='idle'&&p0&&rd(u.x,u.y,base)>14)move([u],p0.x,p0.y,1)})}}
/* ---------- objectifs guidés ---------- */
const nv=()=>units.filter(u=>u.o===0&&u.k==='vill').length;
const OBJ=[['Touchez un villageois, puis un arbre : il coupera du bois.',()=>units.some(u=>u.o===0&&u.od.r==='w')],['Touchez le forum et formez des villageois (7 au total).',()=>nv()>=7],['Touchez un villageois et bâtissez une maison.',()=>done(0,'maison')],['Bâtissez une caserne.',()=>done(0,'caserne')],['Formez 5 lanciers pour vous défendre.',()=>units.filter(u=>u.o===0&&u.k==='lance').length>=5||S.p[0].age],['Au forum, passez à l’Âge des Fiefs.',()=>S.p[0].age>0],['Bâtissez une archerie ou une écurie.',()=>done(0,'archerie')||done(0,'ecurie')],['Passez à l’Âge des Couronnes pour obtenir les béliers.',()=>S.p[0].age>1],['Détruisez le forum rouge, tout au nord.',()=>false]];
function tick(dt){S.t+=dt;for(const u of units.slice())if(ids.has(u.id)){tickU(u,dt);u.an+=u.mv?dt*7*Math.sqrt(D[u.k].sp/1.5):0}for(const b of blds.slice())if(ids.has(b.id))tickB(b,dt);sep(dt);
 for(const p of S.pj){p.t+=dt;const e=get(p.tg);if(e)p.tx=e.x,p.ty=e.y;if(p.t>=p.T&&e){const a=get(p.id)||{k:p.k,o:p.o,id:0,x:p.x,y:p.y};hit(a,e,dmg(a,e))}}S.pj=S.pj.filter(p=>p.t<p.T);
 if(!demo){S.ac=(S.ac||0)+dt;if(S.ac>=1){S.ac=0;ai();while(OBJ[S.step][1]()){S.step++;snd(880,.12)}}}
 for(const b of blds)if(b.pr>=1&&b.hp<D[b.k].hp*.5&&R()<dt*5)fx.push({t:'p',x:b.x+(R()-.5)*sz(b)*.6,y:b.y+(R()-.5)*sz(b)*.6,z:20+R()*20,c:R()<.5?'#ff9a2e':'#4a4541',l:1,L:1,vx:0,vy:0,up:22,r:4})}
