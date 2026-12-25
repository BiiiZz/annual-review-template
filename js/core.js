/* 整站只有几样东西在动：365 根刻度、一个终端框、照片，和从乱字里长出来的原话。光标只待在输入框里 */
gsap.registerPlugin(ScrambleTextPlugin,ScrollToPlugin,CustomEase);gsap.config({nullTargetWarn:false});
CustomEase.create('panel','.62,0,.06,1');      // 框变形
CustomEase.create('smooth','.22,1,.36,1');     // transitions-ds 的 --motion-ease
CustomEase.create('pop','.34,1.36,.64,1');     // transitions-ds 的 --motion-ease-pop，只用在出现
/* 小图 1 做缩略图；中图 2 给横滑用；不写就是点开看的大图。demo 是还没放照片时的占位色块 */
const pic=(k,s)=>Y.demo[k]||`img/${['','s/','m/'][s||0]}${k}.jpg`;
const W=1440,H=900,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.getElementById(s),stage=$('stage');
const pad=n=>String(n).padStart(2,'0'),fmt=n=>Math.round(n).toLocaleString('en'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,p)=>a+(b-a)*p;
const hash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const md=s=>s.replace(/^>+ ?/,'').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*/g,'');
const NOISE=[...'abcdefghjkmnpqrstuvwxyz0123456789#$%&*+=?<>/'];
const DM=Y.DM,month=n=>Y.months[n-1];
let S=1;
const ink=$('ink'),cx=ink.getContext('2d');
function fit(){S=Math.min(innerWidth/W,innerHeight/H);stage.style.transform=`translate(${Math.round((innerWidth-W*S)/2)}px,${Math.round((innerHeight-H*S)/2)}px) scale(${S})`;const k=Math.min(3,(devicePixelRatio||1)*S);ink.width=Math.round(W*k);ink.height=Math.round(H*k);ink._k=ink.width/W;Lines.dirty=true}
/* 舞台坐标里的位置 */
const R=e=>{const a=e.getBoundingClientRect(),b=stage.getBoundingClientRect();return{x:(a.left-b.left)/S,y:(a.top-b.top)/S,w:a.width/S,h:a.height/S}};

/* ───── 365 根刻度 ───── */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const C={ink:rgb('#23201C'),mocha:rgb('#535150'),oat:rgb('#8C8A84'),strong:rgb('#CFCEC9'),border:rgb('#E5E4E1'),pomelo:rgb('#F36640')};
const DAY=[];DM.forEach((n,mi)=>{let k=0;const m=Y.months[mi],p=m.pal.map(rgb);for(let d=1;d<=n;d++){const hit=!!m.days[d];DAY.push({i:DAY.length,m:mi+1,d,hit,c:hit?(p.length?p[k++%p.length]:C.oat):C.strong})}});
const ND=DAY.length,idx=(m,d)=>DAY.findIndex(o=>o.m===m&&o.d===d);
const Lines={dirty:true,cur:DAY.map(()=>({x:W/2,y:H/2,l:0,w:2,r:0,a:0,s:0,c:C.border})),wind:0,active:null,fx:new Set(),lift:null,tint:false,
 /* layout：每天一个目标。每根有自己的出发时间，所以看上去是一阵一阵过去的 */
 to(layout,{dur=.9,spread=.45,ease='panel',order=(o,i)=>i/ND,arc=0}={}){const p={p:0},E=gsap.parseEase(ease),T=dur+spread;let A,B,me={};
  return gsap.to(p,{p:1,duration:T,ease:'none',onStart(){gsap.killTweensOf(Lines.cur);Lines.active=me;A=Lines.cur.map(o=>({...o}));B=typeof layout==='function'?layout():layout},onUpdate(){if(Lines.active!==me)return;const t=p.p*T;for(let i=0;i<ND;i++){const q=E(clamp((t-order(DAY[i],i)*spread)/dur)),a=A[i],b=B[i],o=Lines.cur[i],z=arc?Math.sin(Math.PI*clamp((t-order(DAY[i],i)*spread)/dur))*arc*(hash(i,3)-.35):0;
   o.x=mix(a.x,b.x,q);o.y=mix(a.y,b.y,q)-z;o.l=mix(a.l,b.l,q);o.w=mix(a.w,b.w,q);o.r=mix(a.r,b.r,q);o.a=mix(a.a,b.a,q);o.s=mix(a.s,b.s,q);o.c=q>=1?b.c:[mix(a.c[0],b.c[0],q),mix(a.c[1],b.c[1],q),mix(a.c[2],b.c[2],q)]}Lines.dirty=true}})},
 set(layout){gsap.killTweensOf(Lines.cur);Lines.active=null;layout.forEach((b,i)=>Object.assign(Lines.cur[i],b));Lines.dirty=true},
 draw(t){const sway=Lines.cur.some(o=>o.s>.001);if(!Lines.dirty&&!sway&&!Lines.fx.size&&!Lines.lift)return;Lines.dirty=false;const k=ink._k;cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,W,H);
  for(let i=0;i<ND;i++){const o=Lines.cur[i];if(o.a<.01||o.l<.05)continue;let l=o.l,y=o.y;cx.globalAlpha=o.a;const c=`rgb(${o.c[0]|0},${o.c[1]|0},${o.c[2]|0})`;
   if(Lines.lift&&Math.abs(o.r)<.01){const u=Lines.lift(DAY[i],o,t);if(u){y-=u/2;l+=u;if(Lines.tint){const z=clamp(u/20),d=DAY[i].c;cx.fillStyle=c;o._c=z>.04?`rgb(${mix(o.c[0],d[0],z)|0},${mix(o.c[1],d[1],z)|0},${mix(o.c[2],d[2],z)|0})`:null}}else o._c=null}
   if(o.s>.001){const g=wind(o.x,t)*o.s,bx=o.x,by=y+l/2,tx=bx+g*l,ty=by-l*Math.sqrt(Math.max(.2,1-g*g*.7));cx.strokeStyle=c;cx.lineWidth=o.w;cx.beginPath();cx.moveTo(bx,by);cx.quadraticCurveTo(bx+g*l*.12,by-l*.6,tx,ty);cx.stroke()}
   else if(Math.abs(o.r)<.004){cx.fillStyle=Lines.tint&&o._c||c;const x0=Math.round((o.x-o.w/2)*k)/k;cx.fillRect(x0,y-l/2,o.w,l)}
   else{cx.save();cx.translate(o.x,y);cx.rotate(o.r);cx.fillStyle=c;cx.fillRect(-o.w/2,-l/2,o.w,l);cx.restore()}}
  cx.globalAlpha=1;for(const f of Lines.fx)f(cx,t)}};
/* 山坡上的风：一阵大一阵小，从左往右吹过去 */
const wind=(x,t)=>{const g=.55+.45*Math.sin(t*.55-x*.004);return .16+g*(.34*Math.sin(t*1.7-x*.013)+.12*Math.sin(t*3.9-x*.041)+.2)};
const at=(o,p)=>({x:0,y:0,l:0,w:2,r:0,a:1,s:0,c:o.c,...p});
/* 哪天有哪几张照片；0 是上一年的，放在 1 号前面单独一根 */
const PD=n=>PD[n]||(PD[n]=(()=>{const M=new Map();month(n).photos.forEach((p,k)=>{if(!p||!p.date)return;const d=p.date.length>5||+p.date.slice(0,2)!==n?0:+p.date.slice(3);if(!M.has(d))M.set(d,[]);M.get(d).push(k)});return M})());
const dayX=(n,x,w,d)=>{const a=PD(n).has(0)?62:0;return d?x+a+(d-1)*(w-a-2)/(DM[n-1]-1)+1:x+1};
/* 有照片的最高，正看着的再高一点；写到过但没照片的矮一半 */
const dayL=(n,o,h,see)=>{const P=PD(n);return P.has(o.d)?h*(see&&see.has(o.d)?1.32:1):o.hit?h*(P.size?.55:1):h*.28};
const L={
 none:()=>Lines.cur.map((o,i)=>({...o,l:0,a:0,s:0})),
 /* 一整年 */
 year:(x,y,w,h,{upto=Y.upto,end,blank}={})=>{const u=(w-99)/ND;return DAY.map((o,i)=>{const read=!blank&&(o.m<upto[0]||(o.m===upto[0]&&o.d<=upto[1])),e=end&&o.m===12&&o.d===31,hi=(o.hit&&read)||e,l=hi?h:h*.28;return at(o,{x:x+i*u+(o.m-1)*9+1,y:y+h-l/2,l,c:e?C.pomelo:hi?o.c:read?C.strong:C.border})})},
 /* 目录里每个月一行 */
 rows:(x,y,rh)=>DAY.map(o=>{const l=o.hit?16:4;return at(o,{x:x+(o.d-1)*5+1,y:y+(o.m-1)*rh+33-l/2,l})}),
 /* 收在状态栏里的一整年 */
 miniPos:o=>{const l=o.hit?13:4;return{x:636+o.i*1.36+(o.m-1)*3,y:878-l/2,l,w:1}},
 mini:(f)=>DAY.map(o=>f&&f(o)||at(o,L.miniPos(o))),
 /* 某个月拿出来，摊在照片下面 */
 month:(n,x,w,b,h,see)=>{const P=PD(n);return L.mini(o=>{if(o.m!==n)return null;const l=dayL(n,o,h,see),p=month(n).pal;return at(o,{x:dayX(n,x,w,o.d),l,y:b-l/2,c:P.has(o.d)&&!o.hit&&p.length?rgb(p[o.d%p.length]):o.c})})},
 /* 长文右边：一段一条横线 */
 rail:(n,cnt,x,y,gap)=>L.mini(o=>o.m===n&&o.d<=cnt?at(o,{x:x-9,y:y+(o.d-1)*gap+1,l:18,r:Math.PI/2,c:C.strong}):null),
 /* 整封信 */
 letter:(ps,x,y,gap,z=.42)=>DAY.map(o=>{const k=Math.floor(o.i*ps.length/ND),w=4+Math.min(44,ps[k].length*z);return at(o,{x:x-w/2,y:y+k*gap,l:w,w:1,r:Math.PI/2,c:C.strong})}),
 /* 山坡上的草 */
 grass:([x,y,w,h],{lo=46,hi=112,slope=1}={})=>DAY.map(o=>{const i=o.i,q=(i*.61803)%1,dp=((i*.7548)%1)**1.15,top=L.hill(q,h,slope),by=y+h-top*(1-dp)+dp*14,l=(lo+(hi-lo)*hash(i,5))*(.5+dp*.72),p=Y.months[o.m-1].pal;return at(o,{x:x+8+(w-16)*q,y:by-l/2,l,s:1,w:1.3+dp*.9,c:o.hit?o.c:p.length?rgb(p[i%p.length]):dp>.5?C.oat:C.strong,a:o.hit?1:.62})}),
 hill:(q,h,slope=1)=>h*(.16+.30*slope*q*q*(3-2*q)+.03*Math.sin(q*7))};
gsap.ticker.add(t=>{Lines.draw(t)});if(RM)gsap.globalTimeline.timeScale(30);/* 系统开了「减少动态效果」，就直接到位 */

/* ───── 光标：平时只在输入框里。写正文时换成一根细的，写完就消失，输入框的再亮起来 ───── */
const Cur={el:$('cur'),home:document.querySelector('#in .cur'),away:false,
 set(v){gsap.set(Cur.el,v)},
 leave(){if(Cur.away)return;Cur.away=true;Cur.home.style.opacity=0;Cur.home.classList.remove('blink');gsap.set(Cur.el,{autoAlpha:1,opacity:1})},
 /* 细光标直接出现在某处 */
 at(tl,to,t){tl.add(()=>{Cur.leave();const r=typeof to==='function'?to():to;Cur.set({autoAlpha:1,x:r.x,y:r.y,width:r.w,height:r.h})},t)},
 off(tl,t,gap=.3){tl.add(()=>gsap.set(Cur.el,{autoAlpha:0}),t);tl.add(()=>Cur.settle(),t+gap)},
 settle(){Cur.away=false;gsap.set(Cur.el,{autoAlpha:0});Cur.home.style.opacity='';Cur.home.classList.add('blink')}};

/* ───── 字 ───── */
const HL=window.Highlight&&CSS.highlights?['h0','h1','h2','h3'].map((n,i)=>{const h=new Highlight();h.priority=9-i;CSS.highlights.set(n,h);return h}):null;
const Text={live:new Set(),
 index(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),a=[];let n=0,x;while(x=w.nextNode()){a.push([x,n]);n+=x.length}const pos=i=>{i=clamp(i,0,n);for(let k=a.length-1;k>=0;k--)if(i>=a[k][1])return[a[k][0],Math.min(i-a[k][1],a[k][0].length)];return[a[0][0],0]};return{n,pos,str:el.textContent,rect(i){const r=new Range(),p=pos(i),q=pos(i+1);r.setStart(...(p[1]===p[0].length&&q[0]!==p[0]?[q[0],0]:p));r.setEnd(...q);const b=r.getClientRects(),c=b[b.length-1],s=stage.getBoundingClientRect();return c?{x:(c.left-s.left)/S,y:(c.top-s.top)/S,w:c.width/S,h:c.height/S}:null}}},
 /* 细光标一个字一个字写，写到哪儿字就在哪儿，不带颜色 */
 write(el,{cps=14}={}){const ix=Text.index(el),N=ix.n,o={k:0};if(!HL||!N)return gsap.fromTo(el,{opacity:0},{opacity:1,duration:.4});
  const r=new Range();let K=-1;const fs=parseFloat(getComputedStyle(el).fontSize),th=Math.max(2,Math.round(fs*.045)),upd=k=>{if(k===K)return;K=k;r.setStart(...ix.pos(k));r.setEnd(...ix.pos(N))};upd(0);HL[0].add(r);
  const clean=()=>{HL[0].delete(r);Text.live.delete(clean)};Text.live.add(clean);
  const put=()=>{const k=clamp(Math.floor(o.k),0,N);upd(k);const b=ix.rect(Math.min(k,N-1));if(b)Cur.set({x:k>=N?b.x+b.w+3:b.x-1,y:b.y+(b.h-fs*1.12)/2,width:th,height:fs*1.12})};
  return gsap.to(o,{k:N+.01,duration:N/cps,ease:'none',onStart(){Cur.leave();put()},onUpdate:put,onComplete:clean})},
 clear(){[...Text.live].forEach(f=>f());Lines.fx.clear()},
 /* 一行字从别处飞过来，落在这里 */
 fly(tl,to,from,t,d=.6,ease='panel'){const c=to.cloneNode(true),b=R(to),cs=getComputedStyle(to),fs=parseFloat(cs.fontSize),k=from.fs/fs;c.removeAttribute('id');c.className+=' abs';Object.assign(c.style,{position:'absolute',left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px',margin:0,fontSize:fs+'px',lineHeight:cs.lineHeight,fontWeight:cs.fontWeight,fontFamily:cs.fontFamily,color:cs.color,transformOrigin:'0 0',whiteSpace:'nowrap'});$('over').appendChild(c);gsap.set(to,{opacity:0});gsap.set(c,{x:from.x-b.x,y:from.y-b.y,scale:k});if(from.color)gsap.set(c,{color:from.color});if(from.fw)gsap.set(c,{fontWeight:from.fw});if(t>.35){gsap.set(c,{opacity:0});tl.set(c,{opacity:1},t)}tl.to(c,{x:0,y:0,scale:1,color:cs.color,fontWeight:+cs.fontWeight,duration:d,ease},t);tl.add(()=>{gsap.set(to,{opacity:1});c.remove()},t+d)}};

/* ───── 扩散成形：先是一片乱字，浅灰，快想好的变橙，定下来变黑。乱字全部取自十二个月的正文 ───── */
const HAN=/[\u4e00-\u9fff]/,LAT='aceknosuvxz02345789',NAR='fijlrt1',POOL=[...Y.months.map(m=>m.full.join('')).join('')+'一年十二个月慢慢写下来的字'].filter(c=>HAN.test(c));
const Dif={
 any(c,i,k){const h=hash(i*1.37+k*7.13,k*.71+i*.013);return HAN.test(c)?POOL[Math.floor(h*POOL.length)]:/[fijlrt1]/.test(c)?NAR[Math.floor(h*NAR.length)]:/[a-z0-9]/i.test(c)?LAT[Math.floor(h*LAT.length)]:c},
 /* 每个字在哪、多大、什么颜色 */
 glyphs(root,{seen=false}={}){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),s=stage.getBoundingClientRect(),r=new Range(),out=[],mem=new Map();let n;
  const info=e=>{if(mem.has(e))return mem.get(e);const c=getComputedStyle(e);let ok=true,top=-1e9,bot=1e9;if(seen)for(let x=e;x&&x!==stage;x=x.parentElement){const d=getComputedStyle(x);if(d.visibility==='hidden'||+d.opacity<.05){ok=false;break}if(/auto|scroll|hidden/.test(d.overflowY)){const b=x.getBoundingClientRect();top=Math.max(top,b.top);bot=Math.min(bot,b.bottom)}}const font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;cx.font=font;const m=cx.measureText('国'),v={ok,top,bot,font,color:c.color,A:m.fontBoundingBoxAscent,D:m.fontBoundingBoxDescent};mem.set(e,v);return v};
  while(n=w.nextNode()){const t=n.data;if(!t.trim())continue;const f=info(n.parentElement);if(!f.ok)continue;for(let i=0;i<t.length;i++){if(/\s/.test(t[i]))continue;r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect();if(!b.width||b.top<f.top-4||b.bottom>f.bot+4)continue;const h=b.height/S;out.push({n,i,ch:t[i],x:(b.left+b.width/2-s.left)/S,y:(b.top-s.top)/S+(h-f.A-f.D)/2+f.A,font:f.font,color:f.color})}}return out},
 /* inn 乱字出现，hold 想多久，dur 陆续定下来；lock 可以指定每个字什么时候定 */
 form(els,{inn=.3,hold=.15,dur=1.1,near,rate=6,lock,onP}={}){els=[].concat(els);const T0=inn+hold+dur,nr=near||Math.max(.2,(hold+dur)*.24),o={t:0};let G=null,p=[0,0,0,0],shown=-1;gsap.set(els,{opacity:0});if(!HL){const a=gsap.to(els,{opacity:1,duration:.5});a.T=.5;return a}
  const seed=Math.floor(hash(els[0].textContent.length,els[0].textContent.charCodeAt(0))*999),gap=[0,.1,.2,.32];
  const fx=(c,t)=>{c.textAlign='center';c.textBaseline='alphabetic';let f='';for(let i=p[0];i<G.length;i++){const q=G[i];if(o.t<q.a)continue;const left=q.z-o.t,nx=left<nr,k=Math.floor(t*(nx?rate*2:rate)+q.s*5);if(q.font!==f)c.font=f=q.font;c.globalAlpha=clamp((o.t-q.a)/.16);c.fillStyle=nx?'#F36640':left<nr*2.2?'#8C8A84':'#CFCEC9';const g=!HAN.test(q.ch)&&!/[a-z0-9]/i.test(q.ch)&&!nx?'':Dif.any(q.ch,q.j+seed,k);if(g)c.fillText(g,q.x,q.y)}c.globalAlpha=1;c.textAlign='start'};
  const init=()=>{if(G)return;gsap.set(els,{opacity:1});G=els.flatMap(e=>Dif.glyphs(e));G.forEach((q,j)=>{q.j=j;q.s=hash(j+seed,2);q.a=inn*hash(j+seed,5)*.8;q.z=inn+hold+(lock?lock[j]??dur:Math.pow(hash(j+seed,7),.8)*dur);q.r=new Range();q.r.setStart(q.n,q.i);q.r.setEnd(q.n,q.i+1);HL[0].add(q.r)});G.sort((a,b)=>a.z-b.z);Lines.fx.add(fx);Text.live.add(clean)};
  const clean=()=>{if(!G)return;G.forEach(q=>HL.forEach(h=>h.delete(q.r)));Lines.fx.delete(fx);Text.live.delete(clean);G=[];Lines.dirty=true};
  const step=()=>{init();for(let k=0;k<4;k++)while(p[k]<G.length&&o.t>=G[p[k]].z+gap[k]){const q=G[p[k]++];HL[k].delete(q.r);if(k<3)HL[k+1].add(q.r)}if(onP&&G.length&&p[0]!==shown){shown=p[0];onP(p[0]/G.length)}};
  const tw=gsap.to(o,{t:T0+.34,duration:T0+.34,ease:'none',onStart:step,onUpdate:step,onComplete(){onP&&onP(1);clean();gsap.set(els,{opacity:1})}});tw.T=T0;return tw},
 /* 反过来：一页的字变回乱字，再散掉。换章用这个 */
 melt(tl,old,t,{d=.8}={}){if(!old)return;const o={t:0};let G=null;const fx=(c,s)=>{c.textAlign='center';c.textBaseline='alphabetic';let f='';for(const q of G){const u=o.t-q.s;if(u>.36)continue;if(q.font!==f)c.font=f=q.font;if(u<0){c.globalAlpha=1;c.fillStyle=q.color;c.fillText(q.ch,q.x,q.y)}else{c.globalAlpha=u<.12?1:1-(u-.12)/.24;c.fillStyle=u<.1?'#F36640':u<.2?'#8C8A84':'#CFCEC9';c.fillText(Dif.any(q.ch,q.j,Math.floor(s*13+q.s*40)),q.x,q.y)}}c.globalAlpha=1;c.textAlign='start'};
  const clean=()=>{Lines.fx.delete(fx);Text.live.delete(clean);Lines.dirty=true};old.style.pointerEvents='none';
  tl.to(o,{t:d+.4,duration:d+.4,ease:'none',onStart(){G=Dif.glyphs(old,{seen:true});G.forEach((q,j)=>{q.j=j;const z=.5+.25*Math.sin(q.x*.009+1.3)+.25*Math.sin(q.y*.017+q.x*.004);q.s=d*(.45*z+.55*hash(j,11))});old.classList.add('nt');Lines.fx.add(fx);Text.live.add(clean)},onComplete:clean},t);
  tl.to(old,{autoAlpha:0,duration:.4,ease:'power1.in'},t+.02)}};

/* ───── 输入框 ───── */
const isA=t=>/^[\x20-\x7e]+$/.test(t);
/* 中文先出拼音再上屏，和真的打字一样 */
const Q1=`${Y.year} 年，过得怎么样？`,Q2=`再问我一遍，${Y.year} 年过得怎么样？`,YR=Y.year+' ';
const PY={[Q1]:[YR,'nian>年','，','guo\'de>过得','zen\'me\'yang>怎么样','？'],'最先想起的是什么？':['zui\'xian>最先','xiang\'qi>想起','de\'shi>的是','shen\'me>什么','？'],'看十二个月':['kan>看','shi\'er\'ge\'yue>十二个月'],'下一个月':['xia\'yi\'ge\'yue>下一个月'],'给这一年选三个词':['gei\'zhe\'yi\'nian>给这一年','xuan>选','san\'ge\'ci>三个词'],[Q2]:['zai\'wen\'wo\'yi\'bian>再问我一遍','，',YR,'nian>年','guo\'de>过得','zen\'me\'yang>怎么样','？'],'重新认识自己':['chong\'xin>重新','ren\'shi>认识','zi\'ji>自己'],'下一题':['xia\'yi\'ti>下一题'],'那明年呢？':['na>那','ming\'nian>明年','ne>呢','？'],'有一封信':['you>有','yi\'feng\'xin>一封信'],'有两封信':['you>有','liang\'feng\'xin>两封信'],'有三封信':['you>有','san\'feng\'xin>三封信'],'有四封信':['you>有','si\'feng\'xin>四封信'],'继续什么？':['ji\'xu>继续','shen\'me>什么','？'],'减少什么？':['jian\'shao>减少','shen\'me>什么','？'],'放下什么？':['fang\'xia>放下','shen\'me>什么','？'],'改变什么？':['gai\'bian>改变','shen\'me>什么','？'],'尝试什么？':['chang\'shi>尝试','shen\'me>什么','？'],'12 月 31 日':['12 ','yue>月',' 31 ','ri>日'],'从头再看一遍':['cong\'tou>从头','zai\'kan>再看','yi\'bian>一遍']};
const pyOf=s=>{let m;return PY[s]||((m=s.match(/^打开( [\x20-\x7e]+ )的信$/))?['da\'kai>打开',m[1],'de\'xin>的信']:(m=s.match(/^打开 (\d+) 月$/))?['da\'kai>打开',` ${m[1]} `,'yue>月']:(m=s.match(/^打开第 (\d+) 题$/))?['da\'kai>打开','di>第',` ${m[1]} `,'ti>题']:null)};
const Inp={el:$('in'),ty:document.querySelector('#in .ty'),gh:document.querySelector('#in .gh'),real:$('real'),sug:'',user:false,
 /* 停在哪 */
 geo:([x,y,w,h],o={})=>({left:x+24,top:y+h-80,width:w-48,height:56,fontSize:17,paddingLeft:20,paddingRight:20,...o}),
 put(g){gsap.set(Inp.el,g)},
 morph(tl,g,t,d=.8,ease='panel'){const f=g.fontSize,z=f>40?2:f>20?1:0,ps=[16.5,27,44][z],e=[16.5,20,22][z];tl.to(Inp.el,{fontWeight:330,...g,duration:d,ease},t);tl.to('#in .ps',{fontSize:ps,lineHeight:['26px','40px','60px'][z],marginRight:[14,16,26][z],duration:d,ease},t);tl.to('#in .e',{fontSize:e,lineHeight:'26px',duration:d,ease},t);tl.to(Cur.home,{width:[10,14,26][z],height:[22,32,56][z],marginLeft:[4,6,12][z],duration:d,ease},t)},
 text(s,cls){Inp.ty.innerHTML=s;Inp.ty.classList.toggle('a',cls!==undefined?cls:isA(Inp.ty.textContent)&&!/py/.test(s))},
 clear(){Inp.text('');Inp.gh.textContent='';Inp.sug='';Inp.real.value='';Inp.user=Inp.hold=false;Inp.el.classList.remove('sg')},
 /* 在列表里选了别的一行：直接换掉正在打的那句 */
 swap(s,gh=''){Inp.hold=true;Inp.sug=s;if(!Inp.user){Inp.text(s);Inp.gh.textContent=gh}},
 /* 打出下一句 */
 say(tl,s,t,{ghost='',speed=1}={}){if(Inp.keep===s){Inp.text(s);Inp.sug=s;Inp.gh.textContent=ghost;return t}const fr=[];const pys=pyOf(s);let done='',T=0;(pys||[...s]).forEach((g,gi)=>{const m=String(g).match(/^(.+)>(.+)$/);if(m){for(let i=1;i<=m[1].length;i++)fr.push([T+=.028+.02*hash(i,gi),done+`<span class="py">${m[1].slice(0,i)}</span>`]);done+=m[2];fr.push([T+=.09,done,1]);T+=.035}else if(pys&&g.length>1){for(let i=1;i<=g.length;i++)fr.push([T+=.045,done+g.slice(0,i)]);done+=g}else{done+=g;fr.push([T+=.03+.035*hash(gi,s.length),done])}});
  const o={t:0};let k=-1;tl.to(o,{t:T,duration:T/speed,ease:'none',onStart(){if(!Inp.hold)Inp.gh.textContent=''},onUpdate(){let i=k;while(i+1<fr.length&&fr[i+1][0]<=o.t+1e-6)i++;if(i!==k&&i>=0&&!Inp.user&&!Inp.hold){if(i-k<=3)Snd.auto(fr[i][2]?'space':'key',(fr[i][1].match(/([a-z0-9])(?:<\/span>)?$/)||[])[1]);k=i;Inp.text(fr[i][1],isA(s))}},onComplete(){if(Inp.hold)return;if(!Inp.user){Inp.text(s);Inp.gh.textContent=ghost}Inp.sug=s}},t);return t+T/speed},
 idle(v){Inp.el.classList.toggle('idle',v)},
 press(){gsap.fromTo('#in .e',{scale:.7,color:'#F36640'},{scale:1,color:'#8C8A84',duration:.45,ease:'pop'});gsap.fromTo(Inp.el,{borderColor:'#F36640'},{borderColor:'#23201C',duration:.5,clearProps:'borderColor'})}};

/* ───── 框 ───── */
const FULL=[16,24,1408,820],LEFT=[16,24,852,820],TERM=[884,24,540,820],PIC=[16,24,360,820],DOC=[392,24,1032,820];
const Pan={tp:$('tp'),pp:$('pp'),
 css:([x,y,w,h])=>({left:x,top:y,width:w,height:h}),
 to(tl,el,r,t,d=.85,ease='panel'){tl.to(el,{...Pan.css(r),autoAlpha:1,duration:d,ease},t)},
 title(tl,el,l,r,t,cb){const a=el.querySelector('.l'),b=el.querySelector('.r');if(a.textContent!==l)tl.to(a,{duration:.55,scrambleText:{text:l||' ',chars:'abcdef0123456789/._',speed:.7},ease:'none'},t);tl.add(()=>{if(b.innerHTML!==(r||'')){b.innerHTML=r||'';b.classList.toggle('k',/esc/.test(r||''));if(r)gsap.fromTo(b,{opacity:0},{opacity:1,duration:.25})}},t+.15)}};

/* ───── 照片：永远是同一张，从色块长成缩略图，再长成大图 ───── */
const Pic={map:new Map(),
 get(m,k){const id=m+'-'+k;if(Pic.map.has(id))return Pic.map.get(id);const p=month(m).photos[k],e=document.createElement('div');e.className='tile'+(p?' p':'');e.dataset.m=m;e.dataset.k=k;const col=month(m).pal[k%6]||'#E5E4E1';e.innerHTML=`${p&&p.date?`<span class="m dl">${p.date}</span>`:''}<div class="f"><div class="c" style="background:${p?col:'var(--subtle)'}"></div>${p?`<img src="${pic(p.k,2)}" alt="" draggable="false" style="object-position:${p.pos};background:url(${pic(p.k,1)}) ${p.pos}/cover">${p.v?`<span class="pl"><svg viewBox="0 0 12 12"><path d="M2 0h2v2h2v2h2v1h2v2h-2v1h-2v2h-2v2h-2z"/></svg>${p.len||''}</span>`:''}`:(()=>{const d=month(m).empty[k-month(m).photos.filter(Boolean).length];return d?`<span class="m dd">${pad(m)}.${pad(d)}</span><div class="t">${month(m).days[d]}</div>`:''})()}</div>`;$('tiles').appendChild(e);const o={e,m,k,p,id};Pic.map.set(id,o);return o},
 all:m=>[...Pic.map.values()].filter(o=>o.m===m),
 /* 看不见的照片先不画，快滑到了再画，照片多的月份才不卡 */
 vis(o,on){if(o.off===!on)return;o.off=!on;(o.f||(o.f=o.e.querySelector('.f'))).style.display=on?'':'none'},
 out(tl,list,t,{dx=0,dy=0,d=.22,each=.02,scale=.96}={}){list.forEach((o,i)=>{Pic.map.delete(o.id);tl.to(o.e,{x:`+=${dx}`,y:`+=${dy}`,autoAlpha:0,scale,duration:d,ease:'power2.in'},t+i*each);tl.add(()=>o.e.remove(),t+i*each+d)})},
 /* rects 是目标，from 是出发的地方 */
 show(tl,m,rects,t,{from,d=.7,each=.045,ease='panel',text=true,wipe=0}={}){let j=0;rects.forEach((r,k)=>{const had=Pic.map.has(m+'-'+k),o=Pic.get(m,k),im=o.e.querySelector('img'),tx=o.e.querySelector('.t'),T=t+(j++)*each;Pic.vis(o,true);if(!had&&wipe){gsap.set(o.e,{...Pic.r(r),autoAlpha:1,zIndex:3});const a=wipe>0?'inset(0 0 0 100% round 6px)':'inset(0 100% 0 0 round 6px)';tl.fromTo(o.e,{clipPath:a},{clipPath:'inset(0 0 0 0% round 6px)'.replace('0 0 0 0%',wipe>0?'0 0 0 0%':'0 0% 0 0'),duration:d,ease,clearProps:'clipPath,zIndex'},T);if(im)tl.fromTo(im,{x:wipe*70,scale:1.12},{x:0,scale:1,duration:d*1.15,ease},T);if(tx)gsap.set(tx,{opacity:1});return}
   if(!had){const f=from&&from(k,r),dd=o.e.querySelector('.dd');if(tx)gsap.set(tx,{opacity:0});if(dd&&f)tl.fromTo(dd,{opacity:0},{opacity:1,duration:.25},T+d*.7);if(f){gsap.set(o.e,{x:f.x,y:f.y,width:f.w,height:f.h,autoAlpha:f.a??1,borderRadius:f.w<40?0:6});if(im){gsap.set(im,{opacity:f.im??0});tl.to(im,{opacity:1,duration:d*.75,ease:'power1.inOut'},T+d*.38)}if(!o.p&&f.w<40){const c=o.e.querySelector('.c');gsap.set(c,{background:f.c||'#E5E4E1'});tl.to(c,{background:'#F4F3F1',duration:d*.8},T+d*.2)}}else{gsap.set(o.e,{...Pic.r(r),autoAlpha:0});}}
   tl.to(o.e,{...Pic.r(r),autoAlpha:1,scale:1,borderRadius:6,duration:d,ease},T);if(tx)tl.to(tx,{opacity:text&&r.w>150?1:0,duration:.25},T+(r.w>150?d*.6:0))});return t+Math.max(0,j-1)*each+d},
 /* 照片只在左边那个框里露出来，框变多大，露多大 */
 clip(tl,b,t,d,ease='panel'){Pic.box=b;tl.to($('tiles'),{clipPath:b?`inset(0px ${W-b[0]-b[2]+1}px 0px ${b[0]+1}px)`:'inset(0px 0px 0px 0px)',duration:d,ease},t)},
 /* 离开之前，框外面那些看不见的先收掉，免得框一打开就露出来 */
 trim(){const b=Pic.box;if(!b)return;[...$('tiles').children].forEach(e=>{const x=gsap.getProperty(e,'x'),w=gsap.getProperty(e,'width');if(x>=b[0]+b[2]-1||x+w<=b[0]+1){Pic.map.delete(e.dataset.m+'-'+e.dataset.k);gsap.killTweensOf(e);e.remove()}})},
 r:r=>({x:r.x,y:r.y,width:r.w,height:r.h})};

/* ───── 横滑：照片按时间从左往右排成一条，触控板滑、滚轮滚、按住拖都行 ───── */
/* o 是每一排现在滑到哪儿，t 是要滑到哪儿。自己滑的时候几排一起走；跟着文字走的时候每排各走各的 */
const Reel={on:false,g:null,n:0,o:[0],t:[0],to:0,get x(){return Reel.o[0]},last:{},want:null,
 is:n=>month(n).photos.length>4,
 /* 第一排按时间排完，再接第二排；每排分几张，看怎么分最整齐。最后把每排的收尾拉齐 */
 lay(n,{x,y,w,h,rows,vx,vw,gap=14,row=14,head=26}){const ps=month(n).photos,ws=ps.map(p=>h*(p?clamp(p.w/p.h,.72,1.36):.86)),N=ws.length,sum=(a,b)=>ws.slice(a,b).reduce((p,q)=>p+q,0)+(b-a-1)*gap,r=[];
  let cut=null,low=1e9;const go_=(k,a,c,m)=>{if(m>=low)return;if(k===rows-1){m=Math.max(m,sum(a,N));if(m<low){low=m;cut=[...c,N]}return}for(let b=a+1;b<=N-(rows-1-k);b++)go_(k+1,b,[...c,b],Math.max(m,sum(a,b)))};go_(0,0,[],0);
  const end=cut.map((b,j)=>sum(j?cut[j-1]:0,b)),T0=end.reduce((a,b)=>a+b)/rows,T=T0>w*.87&&T0<w*1.12?w:T0;/* 只比一屏宽一点点或窄一点点，就正好铺满 */let far=0;cut.forEach((b,j)=>{const a=j?cut[j-1]:0,g=(b-a-1)*gap,f=clamp((T-g)/(end[j]-g),.86,1.16);let X=0;for(let i=a;i<b;i++){const v=Math.round(ws[i]*f);r[i]={x:x+X,y:y+head+j*(h+head+row),w:v,h,j};X+=v+gap}far=Math.max(far,X-gap)});
  return{r,x,w,vx,vw,rows,max:Math.max(0,Math.round(far-w)),reel:1}},
 /* 滑到哪儿，能把这几张露出来最多；已经露着就不动 */
 best(g,ks,cur=0){const R0=g.x,R1=g.vx+g.vw;let b=cur,top=-1;[cur,...ks.flatMap(k=>{const r=g.r[k];return[r.x-g.x,r.x+r.w/2-g.vx-g.vw/2]})].forEach(o=>{o=clamp(o,0,g.max);const v=ks.reduce((a,k)=>{const r=g.r[k];return a+Math.max(0,Math.min(r.x-o+r.w,R1)-Math.max(r.x-o,R0))/r.w},0)-Math.abs(o-cur)*1e-5;if(v>top+1e-9){top=v;b=o}});return Math.round(b)},
 /* 每一排各自滑到那天；这一排没有那天的照片就不动 */
 rows:(g,ks,o)=>o.map((v,j)=>{const a=ks.filter(k=>g.r[k].j===j);/* 一天有很多张，就从那天第一张看起 */if(a.length>2){const r=g.r[a[0]],x=r.x-v;return x>=g.x-2&&x+r.w<=g.x+g.w+2?v:clamp(r.x-g.x,0,g.max)}return a.length?Reel.best(g,a,v):v}),
 fill:(g,v)=>Array.isArray(v)?v:Array(g.rows).fill(v),
 stop(){Reel.tw&&Reel.tw.kill();Reel.tw=null},
 glide(to){if(!Reel.on){Reel.pend=to;return}Reel.stop();const g=Reel.g,a=[...Reel.t],b=Reel.fill(g,to).map(v=>clamp(v,0,g.max)),set=p=>{Reel.t=a.map((v,j)=>v+(b[j]-v)*p);Reel.to=Reel.t[0]};if(RM)return set(1);const q={p:0};Reel.tw=gsap.to(q,{p:1,duration:.85,ease:'power2.inOut',onUpdate:()=>set(q.p)})},
 /* 现在露在外面的是哪几天 */
 days(){const s=new Set(),g=Reel.g;PD(Reel.n).forEach((ks,d)=>{if(ks.some(k=>{const r=g.r[k],x=r.x-Reel.o[r.j];return Math.min(x+r.w,g.vx+g.vw)-Math.max(x,g.vx)>r.w*.45}))s.add(d)});return s},
 see:(g,r,off)=>r.x-off+r.w>g.vx&&r.x-off<g.vx+g.vw,
 /* 从哪儿开始看：刚才停在哪儿就从哪儿接着 */
 start(n,g,k){const L=Reel.last,mid=i=>clamp(g.r[i].x+g.r[i].w/2-g.vx-g.vw/2,0,g.max);if(k!=null&&g.r[k]){if(L.n===n&&L.key===g.vw&&g.r[k].x-L.x>=g.x-2&&g.r[k].x+g.r[k].w-L.x<=g.vx+g.vw)return clamp(L.x,0,g.max);return mid(k)}if(L.n===n&&L.k!=null&&g.r[L.k])return clamp(g.r[L.k].x-g.x,0,g.max);return 0},
 show(tl,n,g,t,{off=0,fly=true,...o}={}){Reel.stop();off=Reel.fill(g,off);Reel.g=g;Reel.n=n;Reel.o=[...off];Reel.t=[...off];Reel.to=off[0];Reel.on=false;Reel.pend=null;const a=[],late=[],jump=[];g.r.forEach((r,k)=>{const q={...r,x:r.x-off[r.j]},had=Pic.map.get(n+'-'+k);if(Reel.see(g,r,off[r.j])||had&&fly)a[k]=q;else if(had)jump.push([had.e,q]);else{const v=Pic.get(n,k);gsap.set(v.e,{...Pic.r(q),autoAlpha:0});const tx=v.e.querySelector('.t');if(tx)gsap.set(tx,{opacity:1});late.push(v.e)}});
  const T=Pic.show(tl,n,a,t,o);jump.forEach(([e,q])=>{tl.to(e,{autoAlpha:0,duration:.16},t);tl.set(e,Pic.r(q),T-.02);late.push(e)});late.forEach((e,i)=>tl.set(e,{autoAlpha:1},T+i*.034));tl.add(()=>{if(Reel.g===g)g.r.forEach((r,k)=>{const o=Pic.map.get(n+'-'+k);if(o)Reel.pin(o,r.x-off[r.j],r.w)})},T-.16);tl.add(()=>{if(Reel.g===g){Reel.on=true;Reel.put();if(Reel.pend!=null)Reel.glide(Reel.pend);Reel.pend=null}},T+.01);return T},
 put(){const{g,n}=Reel;g.r.forEach((r,k)=>{const o=Pic.map.get(n+'-'+k),x=r.x-Reel.o[r.j];if(!o)return;const on=x+r.w>g.vx-500&&x<g.vx+g.vw+500;if(!on&&o.off)return;Pic.vis(o,on);gsap.set(o.e,{x});Reel.pin(o,x,r.w)})},
 /* 照片滑出去一半，日期停在边上，等照片快走完了才跟着走 */
 pin(o,x,w){const l=o.dl===undefined?(o.dl=o.e.querySelector('.dl')):o.dl;if(!l)return;const lw=o.lw||(o.lw=l.offsetWidth+10),d=Math.max(0,Math.min(Reel.g.x-x,w-lw));if(d!==o.ld){o.ld=d;l.style.transform=d?`translateX(${d}px)`:''}},
 move(to){Reel.stop();const m=Reel.g.max,d=clamp(to-Reel.to,-Math.max(...Reel.t),m-Math.min(...Reel.t));Reel.to+=d;Reel.t=Reel.t.map(v=>clamp(v+d,0,m))},
 snap(){Reel.o=[...Reel.t];Reel.put()},
 tick(){if(!Reel.on||Reel.t.every((v,j)=>v===Reel.o[j]))return;const e=1-Math.pow(.7,gsap.ticker.deltaRatio());Reel.o=Reel.o.map((v,j)=>{const d=Reel.t[j]-v;return Math.abs(d)<.4?Reel.t[j]:v+d*e});Reel.put()},
 leave(){const g=Reel.g;$('tiles').classList.remove('lab');if(!g)return;Reel.stop();$('tiles').querySelectorAll('.dl.on').forEach(e=>e.classList.remove('on'));Reel.on=false;const k=g.r.findIndex(r=>r.x-Reel.o[r.j]>=g.x-2);Reel.last={n:Reel.n,x:Reel.x,key:g.vw,k:k<0?null:k};Pic.all(Reel.n).forEach(o=>Pic.vis(o,true));Reel.g=null}};
gsap.ticker.add(Reel.tick);

