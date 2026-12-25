/* 每一幕怎么从上一幕变过来。cur 是现在在哪，go() 是唯一的入口 */
const SK=`review${Y.year}.`;let SC=null,TL=null,cur=null,final=null,HOT=[],tick=null;
const Scene={},store={get(k,d){try{return JSON.parse(localStorage.getItem(SK+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(SK+k,JSON.stringify(v))}catch(e){}}};
/* 打字声：真键盘的录音，Cherry MX Brown 茶轴，原样来自 github.com/tplai/kbsim（MIT，Copyright (c) Thomas Lai）。
   按下和松开是分开录的；空格、回车、退格、每一排字母各有各的声音。浏览器要等你按过一次键或点过一下才让出声 */
const ROW={};['1234567890-=`','qwertyuiop[]\\',"asdfghjkl;'",'zxcvbnm,./'].forEach((r,i)=>[...r].forEach(c=>ROW[c]=i+1));
const Snd={on:store.get('snd',1),ac:null,b:{},held:{},next:0,ent:0,
 load(){const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!C||!window.KEYS)return;const c=new C(1,1,44100);for(const k in KEYS){const t=atob(KEYS[k]),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);c.decodeAudioData(a.buffer,b=>{Snd.b[k]=b},()=>{})}},
 arm(){if(!Snd.on)return;if(!Snd.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=Snd.ac=new A();Snd.out=c.createGain();Snd.out.gain.value=.75;Snd.out.connect(c.destination)}if(Snd.ac.state==='suspended')Snd.ac.resume()},
 run(f){if(!Snd.on||!Snd.ac)return;if(Snd.ac.state==='running')return f();const t=performance.now();Snd.ac.resume().then(()=>performance.now()-t<150&&f()).catch(()=>{})},
 shot(k,v=1,at=0){const b=Snd.b[k];if(!b)return;const c=Snd.ac,s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=v*(.86+Math.random()*.2);s.connect(g).connect(Snd.out);s.start(c.currentTime+at)},
 name(kind,ch){const big={enter:'ENTER',space:'SPACE',back:'BACKSPACE'}[kind];return['p/'+(big||'GENERIC_R'+(ROW[ch]||2+Math.floor(Math.random()*3))),'r/'+(big||'GENERIC')]},
 /* 你自己敲：按下响一声，松手再响一声，长按不连响 */
 down(e){if(e.repeat)return;const c=e.code||'',kind=/Enter$/.test(c)?'enter':c==='Space'?'space':c==='Backspace'?'back':'key',ch=(c.match(/^(?:Key|Digit)(\w)$/)||[])[1],[p,r]=Snd.name(kind,ch?ch.toLowerCase():e.key);if(kind==='enter')Snd.ent=performance.now();Snd.held[e.code]=r;Snd.run(()=>Snd.shot(p))},
 up(e){const r=Snd.held[e.code];if(!r)return;delete Snd.held[e.code];Snd.run(()=>Snd.shot(r))},
 /* 不是键盘敲出来的一下（点回车图标、开喇叭）：按下和松开接着响 */
 key(kind='key',v=1,ch){Snd.run(()=>{const[p,r]=Snd.name(kind,ch);Snd.shot(p,v);Snd.shot(r,v,.085+Math.random()*.04)})},
 /* 输入框自己打字：画面多快都行，声音按真人的节奏来，一秒十下左右 */
 auto(kind,ch){if(!Snd.ac||Snd.ac.state!=='running')return;const t=Snd.ac.currentTime;if(t<Snd.next)return;Snd.next=t+.075+Math.random()*.055;Snd.key(kind,.7,ch)}};
Snd.load();addEventListener('keyup',e=>Snd.up(e),{capture:true});addEventListener('blur',()=>{Snd.held={}});
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>Snd.arm(),{capture:true}));
/* 一段话的最后一行不许只剩一两个字：把结尾的三四个字绑在一起，要换行就一起换。字一个都不改 */
const SEG=window.Intl&&Intl.Segmenter?new Intl.Segmenter('zh',{granularity:'word'}):null;
const tailAt=t=>{const w=[...SEG.segment(t)];let n=0,i=w.length;while(i>0){const g=w[--i].segment;if(w[i].isWordLike)n+=/^[\x21-\x7e]+$/.test(g)?2:g.length;if(n>=3&&w[i].isWordLike&&!/^[的了呢吗吧啊呀哇嘛着过得地们个]$/.test(g))break;if(t.length-w[i].index>=11)break}return w[i]?w[i].index:0};
const tidy=el=>{if(!SEG||!el||el.textContent.length<8)return el;const mem=new Map(),cs=e=>{let v=mem.get(e);if(!v){const c=getComputedStyle(e);mem.set(e,v={d:c.display,ws:c.whiteSpace})}return v},gs=[];let g=null,x;const w=document.createTreeWalker(el,5);
 while(x=w.nextNode()){if(x.nodeType===1){if(x.tagName==='BR')g=null;continue}if(!x.data.trim())continue;let b=x.parentElement;while(b!==el&&cs(b).d==='inline')b=b.parentElement;if(/flex|grid/.test(cs(b).d)||/nowrap|pre$/.test(cs(x.parentElement).ws)||x.parentElement.namespaceURI!=='http://www.w3.org/1999/xhtml'){g=null;continue}if(!g||g.b!==b)gs.push(g={b,a:[]});g.a.push(x)}
 for(const{a}of gs){const t=a.map(n=>n.data).join('').replace(/\s+$/,'');if(t.length<7)continue;let p=tailAt(t),o=0;if(p<=0)continue;let first=true;for(const n of a){const L=n.data.length,from=Math.max(0,p-o);o+=L;if(from>=L)continue;const m=from?n.splitText(from):n,sp=document.createElement('span');sp.className='nb';m.parentNode.insertBefore(sp,m);sp.appendChild(m);if(!first)m.data='\u2060'+m.data;first=false}}return el};
const T=h=>{SC.insertAdjacentHTML('beforeend',h);return tidy(SC.lastElementChild)};
const box=(x,y,w,h,css='',cls='')=>T(`<div class="abs ${cls}" style="left:${x}px;top:${y}px;${w?`width:${w}px;`:''}${css}">${h}</div>`);
const br=s=>s.split('|').join('<br>');
const hr=(x,y,w)=>T(`<div class="hr" style="left:${x}px;top:${y}px;width:${w}px"></div>`),vr=(x,y,h)=>T(`<div class="vr" style="left:${x}px;top:${y}px;height:${h}px"></div>`);
const out=(tl,el,t=0,o={})=>{if(!el)return;el.style.pointerEvents='none';tl.to(el,{autoAlpha:0,filter:'blur(3px)',duration:.2,ease:'power1.in',...o},t)};
/* 一块一块出来：位移 8，很轻的模糊 */
const rise=(tl,els,t,{each=.045,y=8,d=.5,x=0}={})=>{els=[].concat(els).filter(Boolean);if(!els.length)return t;tl.fromTo(els,{autoAlpha:0,y,x,filter:'blur(2px)'},{autoAlpha:1,y:0,x:0,filter:'blur(0px)',duration:d,ease:'smooth',stagger:each,clearProps:'filter'},t);return t+each*els.length};
const draw=(tl,el,t,{axis='X',d=.6,o='0 0'}={})=>tl.fromTo(el,{['scale'+axis]:0,transformOrigin:o},{['scale'+axis]:1,duration:d,ease:'panel'},t);
/* 输入框里那句话飞上去，变成这一屏的第一行 */
const cmd=(tl,s,x,y,ty,t=0,{fs,color}={})=>{const a=isA(s),e=box(x,y,0,`<span class="m o">&gt;</span><span class="q ${a?'m':''}" style="font-size:${fs||(a?16.5:17)}px;margin-left:${a?10:12}px;white-space:pre">${s}</span>`,`white-space:nowrap;${color?`color:${color}`:''}`),q=e.children[1];if(ty&&ty.txt===s){Text.fly(tl,q,{x:ty.r.x,y:ty.r.y,fs:ty.fs},t,.62);tl.fromTo(e.children[0],{opacity:0},{opacity:1,duration:.3},t+.3)}else tl.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.3},t+.15);return e};
const months12=(x,y,w,c)=>{const u=(w-99)/ND;let X=0;return box(x,y,w,DM.map((n,i)=>{const h=`<span class="s abs" style="left:${X.toFixed(1)}px;top:0;${c?`color:${c(i+1)}`:''}">${pad(i+1)}</span>`;X+=n*u+9;return h}).join(''),'height:16px')};

/* 状态栏 */
const CN=['','一','两','三','四'],NQ=Y.qs.length,NJN=Y.js.length,NL=Y.letters.length,LTN=`${CN[NL]}封信`,HAS=`有${LTN}`,LAST=`12 月 31 日`;
/* 哪一章是空的，就不出现在目录里，顺着走的时候也跳过去 */
const NAVS=[{id:1,s:'months',f:'months/',c:12,t:'十二个月'},{id:2,s:'self',f:'self/',c:NQ,t:'重新认识自己'},{id:3,s:'plan',f:`${Y.year+1}/`,c:NJN,t:`留给 ${Y.year+1}`},{id:4,s:'letters',f:'letters/',c:NL,t:LTN}].filter(o=>o.c);
const NAV=NAVS.map(o=>o.t),SEC=NAVS.map(o=>()=>go({s:o.s}));
const then=(...a)=>a.find(s=>s==='end'||NAVS.some(o=>o.s===s)),afterYear=then('self','plan','letters','end'),afterSelf=then('plan','letters','end'),afterPlan=then('letters','end'),LAB={self:'重新认识自己',plan:'那明年呢？',letters:HAS,end:LAST};
$('bar').innerHTML=`<span class="m bl">${Y.year}</span>${NAV.map((t,i)=>`<span class="nv"><span class="m">[${i+1}]</span>${t}</span>`).join('')}<button class="snd" type="button" aria-label="打字声"><svg viewBox="0 0 18 18"><path d="M2.5 7v4h2.7L9 14V4L5.2 7z"/><path class="w" d="M11.6 6.8a3 3 0 0 1 0 4.4M13.6 4.8a6 6 0 0 1 0 8.4"/><path class="x" d="M12 7.2l3.6 3.6M15.6 7.2L12 10.8"/></svg></button><span class="ks"></span>`;
{const b=$('bar').querySelector('.snd'),set=()=>b.setAttribute('aria-pressed',!!Snd.on),say_=()=>{const r=R(b);tip({x:r.x+r.w/2,y:850,m:'',t:Snd.on?'打字声：开':'打字声：关'})};set();b.onclick=()=>{Snd.on=Snd.on?0:1;store.set('snd',Snd.on);set();Snd.arm();setTimeout(()=>Snd.key('space'),30);say_();Inp.real.focus({preventScroll:true})};b.onmouseenter=say_;b.onmouseleave=()=>tip()}
$('bar').querySelector('.bl').onclick=()=>go({s:'home'});
[...document.querySelectorAll('#bar .nv')].forEach((e,i)=>e.onclick=()=>SEC[i]());
const bar=(tl,on,ks,t=.2)=>{[...document.querySelectorAll('#bar .nv')].forEach((e,i)=>e.classList.toggle('on',NAVS[i].id===on));const k=document.querySelector('#bar .ks'),h=ks.map(a=>`<span class="k"><span class="m">${a[0]}</span>${a[1]}</span>`).join('');const put=()=>{k.innerHTML=h;[...k.children].forEach((e,i)=>e.onclick=ks[i][2])};if(k.innerHTML===h){put();return}tl.to(k,{opacity:0,y:-4,duration:.15,ease:'power1.in'},t);tl.add(put,t+.15);tl.fromTo(k,{opacity:0,y:4},{opacity:1,y:0,duration:.2,ease:'power1.out',immediateRender:false},t+.16)};

/* 进出 */
const same=(a,b)=>a&&b&&a.s===b.s&&a.n===b.n&&a.k===b.k;
const hash_=s=>'#'+[s.s,s.n,s.k].filter(v=>v!==undefined).join('/');
const inside={self:()=>NQ,plan:()=>NJN,letters:()=>NL,m:n=>n>=1&&n<=12,text:n=>n>=1&&n<=12,pic:(n,k)=>n>=1&&n<=12&&month(n).photos[k],q:n=>n>=1&&n<=NQ,j:n=>n>=0&&n<NJN+OP,gpt:()=>NL};
const parse=h=>{const[a,n,k]=h.replace(/^#/,'').split('/');return Scene[a]&&(!inside[a]||inside[a](+n,+k))?{s:a,...(n?{n:+n}:{}),...(k!==undefined?{k:+k}:{})}:{s:'home'}};
/* 输入框一直是选中的，打开就能直接打字（中文输入法也能用） */
const grab=()=>{if((document.activeElement===document.body||!document.activeElement)&&!getSelection().toString())Inp.real.focus({preventScroll:true})};addEventListener('focus',()=>setTimeout(grab,0));
function finish(){if(TL&&TL.progress()<1)TL.progress(1)}
/* 翻页时鼠标没动，就不算选了它底下那一行 */
let MP='',MP0='';addEventListener('mousemove',e=>{MP=e.clientX+','+e.clientY},{capture:true});const byHand=f=>()=>{if(MP!==MP0)f()};
/* 下一句和输入框里那句一样，就让它原地待着，不清空、不重打、不出声；在同一个月里点图点字，你打到一半的字也留着 */
const inM=c=>c&&['m','pic','text'].includes(c.s);
function go(to,{push=true}={}){finish();if(same(cur,to)&&to.s!=='home')return;MP0=MP;const stay=!Inp.user&&Inp.ty.textContent===Inp.sug?Inp.sug:'',mine=Inp.user&&!Inp.sent&&inM(cur)&&inM(to)&&cur.n===to.n?Inp.real.value:'';const from=cur,old=SC,ty={r:R(Inp.ty),fs:parseFloat(getComputedStyle(Inp.ty).fontSize),txt:Inp.ty.textContent};if(old&&old._bye)old._bye();Reel.leave();[...$('over').children].forEach(e=>gsap.to(e,{autoAlpha:0,duration:.12,onComplete:()=>e.remove()}));cur=to;HOT=[];tick=null;Lines.lift=null;Lines.tint=false;tip();
 SC=document.createElement('div');SC.className='sc';$('body').appendChild(SC);Inp.clear();Inp.idle(false);Inp.keep=stay;if(mine){Inp.real.value=mine;Inp.user=true;Inp.text(mine.replace(/&/g,'&amp;').replace(/</g,'&lt;'))}
 const tl=TL=gsap.timeline({onComplete(){old&&old.remove();Text.clear();$('over').innerHTML='';if(Cur.away)Cur.settle();if(final)Lines.set(final());tl.after&&tl.after();grab()}});tl.ready=0;[.6,1.4,2.6].forEach(t=>gsap.delayedCall(t,grab));final=null;
 Scene[to.s](tl,from,old,ty,to);Inp.keep='';if(push&&location.hash!==hash_(to))(()=>{try{history.pushState(null,'',hash_(to))}catch(e){}})();if(RM)tl.progress(1)}
addEventListener('popstate',()=>go(parse(location.hash),{push:false}));
const say=(tl,s,t,o)=>{tl.ready=t;return Inp.say(tl,s,t,o)};
/* 全屏一个框 */
const full=(tl,from,t=0,{title,right='',d=.85}={})=>{if(Pic.box){Pic.trim();Pic.clip(tl,null,t,.22,'power2.out')}Pan.to(tl,Pan.tp,FULL,t,d);tl.to(Pan.pp,{autoAlpha:0,duration:.25},t+d*.7);tl.set(Pan.pp,{...Pan.css(LEFT)},t+d);Pan.title(tl,Pan.tp,title,right,t+.15);Inp.morph(tl,Inp.geo(FULL),t,d)};
const split=(tl,from,t,L_,R_,{lt,lr='',rt,rr='',d=.85,cd=d}={})=>{Pic.clip(tl,L_,t,cd);if(!from||!['nj','m','text','pic'].includes(from.s))gsap.set(Pan.pp,{...Pan.css([16,24,1392,820]),autoAlpha:1});Pan.to(tl,Pan.tp,R_,t,d);Pan.to(tl,Pan.pp,L_,t,d);Pan.title(tl,Pan.pp,lt,lr,t+.2);Pan.title(tl,Pan.tp,rt,rr,t+.2);Inp.morph(tl,Inp.geo(R_),t,d)};
const tilesOut=(tl,t,o)=>Pic.out(tl,[...Pic.map.values()],t,o);

/* ─── 01 问 ─── */
const BIG={left:96,top:330,width:1248,height:148,fontSize:52,paddingLeft:40,paddingRight:40};
Scene.home=(tl,from,old,ty)=>{final=()=>L.year(96,712,1248,44,{upto:[0,0]});let t=0;
 const F=NAVS.map(o=>[o.f,String(o.c),o.t]).map((a,i)=>{const e=box(96+i*312,76,290,`<div class="hr" style="left:0;top:0;width:290px"></div><div style="padding-top:15px"><div class="m" style="display:flex;justify-content:space-between;padding-right:20px"><span class="a">${a[0]}</span><span class="d a">${a[1]}</span></div><div class="a" style="font-size:20px;line-height:34px;font-weight:280;margin-top:2px"><span>${a[2]}</span></div></div>`,'','row');e.onclick=SEC[i];return e}),lb=months12(96,760,1248,()=>'var(--strong)');
 if(!from){/* 打开：先只有一个光标，框从光标里长出来，终端从框里长出来 */
  const g={x:W/2-13,y:376};gsap.set(Pan.tp,{...Pan.css([96,330,1248,148]),autoAlpha:0});gsap.set(Pan.pp,{autoAlpha:0});gsap.set('#bar',{autoAlpha:0});Inp.put({...BIG,left:W/2-40,width:80,autoAlpha:0});Inp.morph(tl,{...BIG,left:W/2-40,width:80},0,.001,'none');Lines.set(L.year(96,712,1248,44,{upto:[0,0]}).map(o=>({...o,l:0,y:756})));
  Cur.away=true;Cur.home.style.opacity=0;Cur.home.classList.remove('blink');gsap.set(Cur.el,{autoAlpha:1,x:g.x,y:g.y,width:26,height:56});gsap.set('#in .ps,#in .e',{opacity:0});
  tl.to(Cur.el,{opacity:0,duration:.001},.5).to(Cur.el,{opacity:1,duration:.001},.85);t=1.15;
  tl.to(Cur.el,{scaleX:1.5,scaleY:.86,duration:.14,ease:'power2.out'},t-.14).to(Cur.el,{scaleX:1,scaleY:1,duration:.5,ease:'pop'},t);
  tl.set(Inp.el,{autoAlpha:1},t);tl.to(Inp.el,{left:96,width:1248,duration:.9,ease:'panel'},t);tl.to(Cur.el,{x:()=>96+41+44+26+4,duration:.9,ease:'panel'},t);tl.to('#in .ps,#in .e',{opacity:1,duration:.3},t+.6);tl.add(()=>Cur.settle(),t+.92);
  tl.set(Pan.tp,{autoAlpha:1},t+.5);Pan.to(tl,Pan.tp,FULL,t+.5,.95);Pan.title(tl,Pan.tp,Y.home,Y.made,t+.9);tl.to('#bar',{autoAlpha:1,duration:.4},t+1.2);
  tl.add(Lines.to(final,{dur:.7,spread:.25,ease:'smooth',order:(o,i)=>hash(i,6)}),t+.85);t+=1.05}
 else{out(tl,old);tilesOut(tl,0);full(tl,from,0,{title:Y.home,right:Y.made});gsap.killTweensOf(Inp.el);Inp.morph(tl,BIG,0,.85);tl.add(Lines.to(final,{dur:.8,spread:.4}),.05);t=.5}
 F.forEach((e,i)=>{draw(tl,e.children[0],t+.05+i*.07,{d:.7});tl.add(Dif.form([...e.querySelectorAll('.a')],{inn:.3,hold:.3,dur:.85}),t+.12+i*.12)});rise(tl,[...lb.children],t+.3,{each:.02,y:4});
 /* 平时一整排是平的，鼠标到哪儿，哪儿才鼓起来 */
 let P=null,A=0;yearHot(96,712,1248,44);tl.add(()=>{Lines.lift=(o,c)=>(o.hit?34:6)*A*Math.exp(-(((c.x-P)/90)**2));Lines.tint=true;tick=()=>{const q=hotNow?hotNow.x:null;if(q!==null)P=P===null||A<.02?q:mix(P,q,.16);A=mix(A,q!==null?1:0,.12);if(P===null)P=0}},'>');
 say(tl,Q1,t+.55,{speed:.85});bar(tl,0,[['↵','问',next]])};

/* ─── 02 03 读一整年 ─── */
/* 每个月截开头几句，长短跟着字数走，停在一句话说完的地方 */
const UPI=idx(...Y.upto);
const rowText=n=>{const m=month(n),t=m.full.join('').replace(/\*\* /g,'').replace(/[*>\n]/g,'').trim(),aim=m.chars/Y.maxChars*62;let o='';for(const x of t.match(/[^。！？]+[。！？]+[」』”’）]*/g)||[t]){if(o&&(o.length+x.length>72||Math.abs(o.length+x.length-aim)>=Math.abs(o.length-aim)))break;o+=x}o=o.trim();/* 一句话太长，这一行放不下：在前面的逗号那里停住 */if(o.length>72){const c=o.slice(0,68),i=Math.max(...[...'，、；：,;'].map(k=>c.lastIndexOf(k)));o=i>20?c.slice(0,i)+'。':c+'…'}return o};
Scene.read=(tl,from,old,ty)=>{const YH=40;final=()=>L.year(64,466,1312,YH);out(tl,old);tilesOut(tl,0);full(tl,from,0,{title:Y.home,right:Y.made});
 const q=cmd(tl,Q1,64,46,ty,0),lb=months12(64,720,1312,()=>'var(--strong)');rise(tl,lb,.4);tl.add(Lines.to(()=>L.year(64,672,1312,YH,{upto:[0,0]}),{dur:.7,spread:.2}),0);tl.add(()=>Inp.idle(true),.3);
 const rows=Y.months.map((m,i)=>{const e=box(64,0,1312,`<div style="display:flex;align-items:center;height:34px;font-size:15px;white-space:nowrap"><span class="m no" style="width:52px;color:var(--strong)">${m.n}</span><span class="tx">${rowText(i+1)}</span><span class="m d ct" style="margin:0 18px 0 16px">0</span>${m.photos.filter(Boolean).map(p=>`<img src="${pic(p.k,1)}" alt="" style="width:38px;height:38px;border-radius:5px;margin-right:5px;object-position:${p.pos}">`).join('')}</div>`);const h=e.firstElementChild,ps=m.photos.filter(Boolean);for(const c of h.children)c.style.flex='none';while(h.scrollWidth>h.clientWidth&&h.lastElementChild.tagName==='IMG')h.lastElementChild.remove();/* 放不下就从头到尾匀着挑 */const im=[...h.querySelectorAll('img')];if(im.length>1&&im.length<ps.length)im.forEach((g,j)=>{const p=ps[Math.round(j*(ps.length-1)/(im.length-1))];g.src=pic(p.k,1);g.style.objectPosition=p.pos});gsap.set(e,{y:94+i*46});gsap.set(e.querySelectorAll('.ct,img'),{opacity:0});return e});
 rows.forEach((e,i)=>rise(tl,e.querySelector('.no'),.35+i*.03));
 const base=672+YH;let t=.55,on=-1;
 /* 读到哪天，哪天的刻度就立起来 */
 const lit=DM.map(()=>0),up=(i,p)=>{const g=Math.floor(p*DM[i]),s0=idx(i+1,1);while(lit[i]<g){const D=DAY[s0+lit[i]++],o=Lines.cur[D.i];if(D.i>UPI)return;o.c=D.hit?D.c:C.strong;if(D.hit)gsap.to(o,{l:YH,y:base-YH/2,duration:.8,ease:'elastic.out(1,.5)',onUpdate(){Lines.dirty=true}});Lines.dirty=true}};
 /* 十二行先一起是乱字，再从上往下一片片读通 */
 rows.forEach((e,i)=>{const m=month(i+1),tx=e.querySelector('.tx'),ct=e.querySelector('.ct'),no=e.querySelector('.no'),im=[...e.querySelectorAll('img')],L0=lb.children[i];let st=0;
  const f=Dif.form(tx,{inn:.45,hold:.3+i*.24,dur:1.05,near:.4,onP(p){if(p>0&&!st){st=1;no.style.color='#F36640';ct.style.opacity=1;L0.style.color='#535150';if(i>on&&TL===tl&&cur.s==='read'&&!Inp.user&&tl.progress()<1){on=i;Inp.text(`正在读 ${i+1} 月`,false);Inp.el.classList.add('sg')}}ct.textContent=fmt(m.chars*p);up(i,p);if(p>=1)no.style.color=''}});tl.add(f,t+i*.03);const e1=t+i*.03+f.T;
  tl.to(im,{opacity:1,duration:.1,stagger:.05},e1-.2);tl.fromTo(im,{scale:.2,y:6},{scale:1,y:0,duration:.5,ease:'pop',stagger:.05},e1-.2);tl.set(no,{color:'#8C8A84'},e1+.02);if(i===11)t=e1});
 t+=.35;/* 读完：行收紧，整年的刻度升上来 */
 tl.to(q,{autoAlpha:0,duration:.2},t);rows.forEach((e,i)=>{tl.to(e,{y:44+i*34,duration:.8,ease:'panel'},t+i*.012);tl.to(e.querySelectorAll('img'),{width:26,height:26,duration:.8,ease:'panel'},t+i*.012)});tl.add(Lines.to(final,{dur:.75,spread:.12}),t);tl.to(lb,{y:-206,duration:.82,ease:'panel'},t);
 const st=box(64,554,1312,`<div class="m mo" style="display:flex;gap:36px"><span class="dt">${Y.year}.01.01 / ${Y.upto.map(pad).join('.')}</span>${[[Y.yearChars,'字'],[DAY.filter(o=>o.hit).length,'天写到过'],[Y.months.flatMap(m=>m.photos).filter(p=>p&&!p.v).length,'张照片'],...(nv=>nv?[[nv,'段视频']]:[])(Y.months.flatMap(m=>m.photos).filter(p=>p&&p.v).length)].map(a=>`<span><span class="nn" data-v="${a[0]}">0</span><span style="font-family:var(--sans);font-size:15px;margin-left:6px">${a[1]}</span></span>`).join('')}</div>`),qt=box(64,594,1312,br(Y.intro),'font-size:36px;line-height:54px;font-weight:330');
 rise(tl,[...st.firstElementChild.children],t+.45,{each:.07});st.querySelectorAll('.nn').forEach((e,i)=>{const o={v:0};tl.to(o,{v:+e.dataset.v,duration:.9,ease:'power3.out',onUpdate(){e.textContent=fmt(o.v)}},t+.5+i*.07)});
 tl.add(()=>{Inp.text('');Inp.el.classList.remove('sg')},t+.5);const wr=Text.write(qt,{cps:17});tl.add(wr,t+.95);const e=t+.95+wr.duration();Cur.off(tl,e+.45);tl.add(()=>Inp.idle(false),e+.7);tl.ready=t+.8;
 bar(tl,0,[['↵','继续',next]]);tl.after=()=>yearHot(64,466,1312,YH)};
/* 在一年的刻度上移动，看那天写了什么 */
function yearHot(x,y,w,h){const u=(w-99)/ND;HOT.push({r:[x-4,y-14,w+8,h+38],pick(px){let b=null,bd=1e9;for(const o of DAY){if(!o.hit&&!(cur.s==='end'&&o.i===ND-1))continue;const X=x+o.i*u+(o.m-1)*9+1,d=Math.abs(X-px);if(d<bd){bd=d;b=[o,X]}}if(!b||bd>14)return null;const[o,X]=b,s=month(o.m).days[o.d];return{id:o.i,x:X,y:y-10,m:`${pad(o.m)}.${pad(o.d)}`,t:s||'',go:()=>go({s:'text',n:o.m,k:month(o.m).full.findIndex(p=>p.replace(/\*/g,'').includes(s))})}}})}

/* ─── 04 一句回答 ─── */
/* 字越多越小，保证一行放得下 */
const HF=Math.min(184,Math.floor(1290/Math.max(1,Y.answer.length)));
const lockAt=(a,b)=>{const n=[...Y.answer.replace(/\s/g,'')].length;return[...Array(n)].map((_,i)=>a+(b-a)*(n>1?(i/(n-1))**.85:1))};
Scene.ok=(tl,from,old,ty)=>{final=()=>L.mini();tilesOut(tl,0);full(tl,from,0,{title:Y.home,right:Y.made});let t=.35;tl.add(()=>Inp.idle(true),0);
 if(from&&from.s==='read'){Dif.melt(tl,old,0);tl.add(Lines.to(final,{dur:.75,spread:.62,ease:'panel',order:(o,i)=>1-i/ND}),.1);t=.62}else{out(tl,old);tl.add(Lines.to(final,{dur:.8,spread:.2}),0)}
 cmd(tl,Q1,64,46,null,t);const h=box(56,268,0,Y.answer,`font-size:${HF}px`,'hero');
 /* 想了一会儿才说：几个字慢慢换来换去，再一个一个定下来 */
 const f=Dif.form(h,{inn:.5,hold:1.35,dur:1.2,rate:4.5,near:.34,lock:lockAt(.12,1.2)});tl.add(f,t+.05);const e=t+.05+f.T;tl.add(()=>Inp.idle(false),e+.5);say(tl,'最先想起的是什么？',e+.65);bar(tl,0,[['↵','问',next]])};

/* ─── 05 最先想起的那一天 ─── */
const NJ=[56,172,772,524];
Scene.nj=(tl,from,old,ty)=>{const F1=Y.first,M1=F1.m,K=F1.k,g=idx(M1,F1.d),rest=()=>L.mini(o=>{if(o.i!==g)return null;const p=L.miniPos(o),l=p.l+12;return at(o,{...p,l,y:p.y+p.l/2-l/2,w:2,c:C.pomelo})});final=K>=0?rest:()=>L.grass(NJ);split(tl,from,0,LEFT,TERM,{lt:`months/${pad(M1)}/photos`,rt:Y.home});tilesOut(tl,0);const x=912;tl.add(()=>Inp.idle(true),0);
 const l1=cmd(tl,Q1,x,50,null,0,{fs:15,color:'var(--oat)'}),l2=box(x,76,484,`<span>${Y.answer}</span>`,'font-size:22px;line-height:36px;color:var(--oat);font-weight:330');l1.firstElementChild.style.color='inherit';
 const big=old&&old.querySelector('.hero');if(from&&from.s==='ok'&&big){const b=R(big);Text.fly(tl,l2.firstElementChild,{x:b.x,y:b.y,fs:HF,fw:230,color:'#23201C'},0,.95);big.style.visibility='hidden'}else rise(tl,l2,.4);out(tl,old);
 const q=cmd(tl,'最先想起的是什么？',x,146,ty,.2);
 /* 在一年里倒着找，停在那一天 */
 const o={i:UPI},say1=box(x,178,484,`找到了，在 ${M1} 月 ${F1.d} 号。`,'font-size:14.5px;line-height:24px;color:var(--mocha)');let t=.75;if(!from||from.s!=='ok')tl.add(Lines.to(()=>L.mini(),{dur:.6,spread:.1}),0);
 tl.to(o,{i:g,duration:1.15,ease:'power2.inOut',onStart(){Lines.lift=(D,c)=>{const d=Math.abs(D.i-o.i);return d<20?26*Math.exp(-d*d/30):0}},onUpdate(){const D=DAY[Math.round(o.i)],p=L.miniPos(DAY[Math.round(o.i)]);tip({x:p.x,y:850,m:`${pad(D.m)}.${pad(D.d)}`,t:''});Lines.dirty=true}},t);t+=1.2;
 tl.add(()=>{Lines.cur[g].c=C.pomelo;Lines.lift=(D)=>D.i===g?14:0},t);rise(tl,say1,t);t+=.35;
 tl.add(()=>{tip();Lines.lift=null;Lines.dirty=true},t);
 /* 那一天变成一扇窗 */
 const f=box(...NJ.slice(0,3),'',`height:${NJ[3]}px;border-radius:6px;background:var(--subtle);overflow:hidden`),hl=T(`<svg class="abs" style="left:${NJ[0]}px;top:${NJ[1]}px;width:${NJ[2]}px;height:${NJ[3]}px;border-radius:6px;overflow:hidden"><path fill="#EBE9E5" d="M0 ${NJ[3]}${[...Array(41)].map((_,i)=>`L${(i/40*NJ[2]).toFixed(1)} ${(NJ[3]-L.hill(i/40,NJ[3])+6).toFixed(1)}`).join('')}L${NJ[2]} ${NJ[3]}Z"/></svg>`),PH=K>=0?month(M1).photos[K]:null,ph=PH&&T(`<div class="abs" style="left:${NJ[0]}px;top:${NJ[1]}px;width:${NJ[2]}px;height:${NJ[3]}px;border-radius:6px;overflow:hidden;cursor:pointer"><img src="${pic(PH.k)}" alt="" draggable="false" style="display:block;width:100%;height:100%;object-fit:cover;object-position:${PH.pos}"></div>`),im=ph&&ph.firstElementChild,lab=box(56,143,400,`<span class="m d">${pad(M1)}.${pad(F1.d)}   ${F1.place}</span>`);
 const day=Lines.cur[g];tl.to(day,{x:442,y:434,l:524,w:2,duration:.7,ease:'panel',onUpdate(){Lines.dirty=true}},t);tl.fromTo(f,{clipPath:'inset(0% 50% 0% 50%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.85,ease:'panel'},t+.62);rise(tl,[lab],t+1);tl.fromTo(hl,{clipPath:'inset(100% 0 0 0 round 6px)'},{clipPath:'inset(0% 0 0 0 round 6px)',duration:1,ease:'smooth'},t+.95);
 tl.add(Lines.to(()=>L.grass(NJ),{dur:1.05,spread:.75,ease:'panel',order:(o,i)=>hash(i,9)*.5+((i*.61803)%1)*.5,arc:60}),t+.85);
 /* 草长齐以后，照片从地上盖上来，草飘回底下变回刻度，那一天的那条亮着。没有照片就停在草地上 */
 if(ph){tl.fromTo(ph,{clipPath:'inset(100% 0% 0% 0% round 6px)'},{clipPath:'inset(0% 0% 0% 0% round 6px)',duration:1.25,ease:'panel'},t+2.75);tl.fromTo(im,{scale:1.1,y:40},{scale:1,y:0,duration:1.5,ease:'panel'},t+2.75);tl.set([f,hl],{autoAlpha:0},t+4.1);
 tl.add(Lines.to(rest,{dur:1,spread:.5,ease:'panel',order:(o,i)=>hash(i,4),arc:50}),t+2.8);ph.onclick=()=>go({s:'pic',n:M1,k:K})}t+=1.25;
 const b=box(x,222,484,br(F1.big),'font-size:32px;line-height:48px;font-weight:270'),p=box(x,222+b.offsetHeight+22,484,F1.note,'font-size:15.5px;line-height:28px;color:var(--mocha)');
 const fm=Dif.form(b,{inn:.45,hold:.4,dur:1.35});tl.add(fm,t-.35);t+=fm.T-.35;rise(tl,p,t);tl.add(()=>Inp.idle(false),t+.3);say(tl,'看十二个月',t+.45);bar(tl,0,[['↵','看十二个月',next]])};

/* ─── 06 十二个月 ─── */
let selM=1;
const pvRects=n=>{const k=month(n).photos.length,x=888,y=86;if(k>4){const r=[];(month(n).cover||[...Array(Math.min(6,k)).keys()]).forEach((q,i)=>r[q]={x:x+(i%3)*164,y:y+Math.floor(i/3)*164,w:160,h:160});return r}const b=119,a=365;return[{x,y,w:a,h:a},...[0,1,2].map(i=>({x:x+a+4,y:y+i*(b+4),w:b,h:b}))]};
const swc=(n,z=14)=>{const p=month(n).pal;return[...Array(6)].map((_,i)=>p.length?(p[i]||p[i%p.length]):'#E5E4E1')};
const sw=(n,z=14)=>`<span class="sw" style="display:inline-flex">${swc(n).map(c=>`<i style="width:${z}px;height:${z}px;background:${c}"></i>`).join('')}</span>`;
Scene.months=(tl,from,old,ty,to)=>{if(from&&['m','text','pic'].includes(from.s))selM=from.n;final=()=>L.rows(424,114,52);full(tl,from,0,{title:Y.home+'/months',right:'12'});out(tl,old);
 const back=from&&['m','text','pic'].includes(from.s);cmd(tl,'看十二个月',64,46,ty,.1);const tot=box(64,78,752,`<div style="display:flex;font-size:12.5px;line-height:20px;color:var(--oat)"><span style="width:360px">月份</span><span style="width:186px">写到的日子</span><span style="width:70px;text-align:right">字数</span><span style="margin-left:26px">照片的颜色</span></div>`),ln=hr(64,106,752),v=vr(856,46,692);rise(tl,tot,.35);draw(tl,ln,.35);draw(tl,v,.4,{axis:'Y'});
 const rows=Y.months.map((m,i)=>{const e=box(64,114+i*52,752,`<div style="display:flex;align-items:center;height:50px"><span class="m no" style="width:84px;color:var(--oat)">${m.n}.md</span><span class="mn" style="font-size:23px;font-weight:270;width:276px">${m.dir}</span><span style="width:186px"></span><span class="m d" style="width:70px;text-align:right">${fmt(m.chars)}</span><span style="margin-left:26px">${sw(i+1)}</span></div>`,'','row');e.onmousemove=byHand(()=>{if(SC._hi===i)return;SC._hi=i;clearTimeout(SC._h);SC._h=setTimeout(()=>{SC._hi=-1;pick(i+1)},55)});e.onclick=()=>{clearTimeout(SC._h);pick(i+1);go({s:'m',n:i+1})};return e});
 rows.forEach((e,i)=>rise(tl,[...e.firstElementChild.children],.42+i*.04,{each:.03}));tl.add(Lines.to(final,{dur:.95,spread:.55,arc:from&&from.s==='nj'?90:30}),.1);
 const pv=box(888,46,488,'');let shown=0;
 const pick=(n,{first,quick}={})=>{if(shown===n)return;const dir=n>shown?1:-1;shown=selM=n;const m=month(n),q=gsap.timeline();rows.forEach((e,i)=>{e.classList.add('lt');e.querySelector('.no').style.color=i+1===n?'var(--pomelo)':'var(--oat)';e.querySelector('.mn').style.color=i+1===n?'var(--pomelo)':''});
  const rs=pvRects(n),bot=Math.max(...rs.filter(Boolean).map(r=>r.y+r.h)),e=[...rows[n-1].querySelectorAll('.sw i')];
  /* 色块飞出来，长成照片 */
  Pic.out(q,[...Pic.map.values()].filter(o=>o.m!==n||!rs[o.k]),0,{d:.12,each:0,scale:1});const sq=e.map(R);
  Pic.show(q,n,rs,0,{d:quick?.16:.5,each:quick?0:.03,from:k=>({x:sq[k%6].x,y:sq[k%6].y,w:14,h:14,c:swc(n)[k%6]})});
  pv.innerHTML=`<div class="d" style="display:flex;gap:22px;font-size:14px;line-height:26px;white-space:nowrap"><span class="m o">${m.n}.md</span><span><span class="m">${fmt(m.chars)}</span> 字</span><span>写到 <span class="m">${Object.keys(m.days).length}</span> 天</span></div><div class="abs" style="left:0;top:${bot-46+22}px;width:488px"><div style="display:flex;gap:14px"><span class="m d">#</span><span style="font-size:26px;line-height:32px;font-weight:270">${m.dir}</span></div><div style="display:flex;gap:14px;margin-top:10px"><span class="m d">&gt;</span><span style="font-size:18px;line-height:29px">${m.big.replace(/\|/g,'')}</span></div><div style="font-size:15px;line-height:27px;color:var(--mocha);margin:14px 0 12px 24px">${m.tell[0]}</div>${m.also.slice(1,5).map(a=>`<div class="ex" style="display:flex;gap:14px;font-size:14px;line-height:22px;padding:2px 0;color:var(--oat)"><span class="m" style="color:var(--strong);line-height:22px">&gt;</span><span>${a[0]}</span></div>`).join('')}</div>`;
  tidy(pv);const wrap=pv.lastElementChild;[...pv.querySelectorAll('.ex')].reverse().forEach(x=>{if(46+wrap.offsetTop+wrap.offsetHeight>742)x.remove()});
  if(!quick){q.fromTo([...wrap.children],{opacity:0,y:dir*8,filter:'blur(2px)'},{opacity:1,y:0,filter:'blur(0px)',duration:.32,ease:'smooth',stagger:.03},.08);DAY.forEach(D=>{if(D.m!==n||!D.hit)return;const o=Lines.cur[D.i];if(!first&&final)gsap.fromTo(o,{l:27,y:114+(n-1)*52+33-13.5},{l:16,y:114+(n-1)*52+33-8,duration:.6,delay:D.d*.008,ease:'elastic.out(1,.5)',onUpdate(){Lines.dirty=true}})})}
  if(!first)Inp.swap(`打开 ${n} 月`,m.dir);SC._q&&SC._q.progress(1);SC._q=q};
 SC._bye=()=>{SC._q&&SC._q.progress(1);clearTimeout(SC._h)};SC._pick=d=>pick(clamp(shown+d,1,12));const me=SC;
 const t0=1.05+(back?-.25:0),tgt=selM;if(!back){/* 从 12 月往上点一遍，点到哪行哪行的编号亮一下、色块跳一下，停在要看的那个月 */const e=.8;for(let n=12;n>tgt;n--){const z=t0-.25+e*gsap.parseEase('power2.inOut')((12-n)/(12-tgt)*.5+.0)*1.0,u=t0-.25+e*(((12-n)/(12-tgt))**.5*.5+(12-n)/(12-tgt)*.5);tl.fromTo(rows[n-1].querySelectorAll('.sw i'),{y:0},{y:-7,duration:.12,stagger:.018,yoyo:true,repeat:1,ease:'power2.out'},u);tl.set(rows[n-1].querySelector('.no'),{color:'#F36640'},u);tl.set(rows[n-1].querySelector('.no'),{color:'#8C8A84'},u+.09)}tl.add(()=>pick(tgt,{first:1}),t0-.25+e)}else tl.add(()=>{Pic.show(tl2(),tgt,pvRects(tgt),0,{d:.75});pick(tgt,{first:1})},0);
 const m=month(selM);say(tl,`打开 ${selM} 月`,t0+(back||to.n?.1:.85),{ghost:m.dir});tl.after=()=>me._q&&me._q.progress()<1||0;bar(tl,1,[['↑↓','选',()=>SC._pick(1)],['↵','打开',next]])};
const tl2=()=>gsap.timeline();

/* ─── 07 08 一个月 ─── */
const grid=n=>{if(Reel.is(n))return Reel.lay(n,{x:41,y:43,w:802,h:338,rows:2,vx:17,vw:850});const z=338,x0=97;return{r:month(n).photos.map((_,i)=>({x:x0+(i%2)*(z+14),y:69+Math.floor(i/2)*(z+40),w:z,h:z})),x:x0,w:690}};
/* 正看着哪几天：点开时是那一张，横滑时是露在外面的，四格时全都是 */
const seen=n=>{if(cur.s==='pic'){const s=new Set();PD(n).forEach((ks,d)=>ks.includes(cur.k)&&s.add(d));return s}return Reel.g&&Reel.n===n?Reel.days():new Set(PD(n).keys())};
const mLines=n=>()=>{const g=grid(n);return L.month(n,g.x,g.w,831,22,seen(n))};
/* 刻度旁边写上几号，跟着照片变深、变高 */
const ruler=(tl,n,t,old)=>{const g=grid(n),P=PD(n);if(!old)P.forEach((ks,d)=>{const c=month(n).pal[0]||'#8C8A84',X=dayX(n,g.x,g.w,d),e=box(X+(X+24>g.x+g.w&&!P.has(d-1)?-22:6),800,0,`<span class="s">${d?pad(d):month(n).photos[ks[0]].date.slice(-5)}</span>${d?'':`<i style="background:${c}"></i>`}`,'','rn');e.dataset.d=d;tl.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.3},t+.02*d)});
 const me=SC,run=()=>{const s=seen(n);me.querySelectorAll('.rn').forEach(e=>e.classList.toggle('on',s.has(+e.dataset.d)));let ch=false;P.forEach((ks,d)=>{if(!d)return;const o=Lines.cur[idx(n,d)],l=dayL(n,{d},22,s);if(Math.abs(o.l-l)>.05){o.l+=(l-o.l)*.22;o.y=831-o.l/2;ch=true}});if(ch)Lines.dirty=true};tl.add(()=>{if(SC===me)tick=run},t+.35)};
const span=n=>`${Y.year}.${pad(n)}.01 / ${pad(n)}.${DM[n-1]}`;
const dates=(tl,t)=>tl.add(()=>$('tiles').classList.add('lab'),t);
const nxt=n=>n<12?'下一个月':'给这一年选三个词';
function tileEvents(){}
Scene.m=(tl,from,old,ty,{n})=>{const m=month(n),g=grid(n),f=from&&from.s,sm=f==='pic'&&from.n===n,near=['m','pic','text'].includes(f),dir=near?Math.sign(n-from.n)||0:0,off=g.reel?Reel.start(n,g,near&&from.n===n?(sm?from.k:Reel.want):null):0,put=(t,o)=>g.reel?Reel.show(tl,n,g,t,{off,fly:near,...o}):Pic.show(tl,n,g.r,t,o);Reel.want=null;selM=n;final=mLines(n);
 split(tl,from,0,LEFT,TERM,{lt:`months/${m.n}/photos`,lr:String(m.photos.filter(Boolean).length||''),rt:Y.home,d:near&&f!=='text'?.5:.85,cd:near?.6:1.1});
 let t=near&&f!=='text'?.12:.4;
 if(sm){/* 从大图回来，右边不动 */old.querySelectorAll('.pinx').forEach(e=>tl.to(e,{autoAlpha:0,duration:.12},0));[...old.childNodes].forEach(e=>{if(!e.classList.contains('pinx'))SC.appendChild(e)});if(old._also)SC._also=old._also;dates(tl,put(0,{d:.62,each:.02})-.15);tl.add(Lines.to(final,{dur:.5,spread:.1}),0);ruler(tl,n,.3,1);bar(tl,1,mk(n));Inp.say(tl,nxt(n),.4,{speed:2});return}
 if(f==='months'&&old){/* 没被选中的往两边散 */[...old.querySelectorAll('.row')].forEach((e,i)=>tl.to(e,{autoAlpha:0,x:-14,duration:.22,ease:'power1.in'},Math.abs(i+1-n)*.012+(i+1===n?.18:0)));old.style.pointerEvents='none';tl.to([...old.children].filter(e=>!e.classList.contains('row')),{autoAlpha:0,filter:'blur(3px)',duration:.2},0)}else out(tl,old);
 const mine=Pic.all(n).length;const gone=[...Pic.map.values()].filter(o=>o.m!==n);if(dir&&!g.reel&&!Reel.is(from.n)&&gone.length===g.r.length)Pic.out(tl,gone,.55,{d:.12,each:.06,scale:1});else if(dir)Pic.out(tl,gone,0,{d:.16,each:0,scale:1});else Pic.out(tl,gone,0);
 dates(tl,put(mine?0:near?.05:.3,{d:mine?.95:dir?.62:.62,each:mine?.04:dir?.06:.045,ease:'panel',wipe:mine?0:dir,from:mine?null:(k,r)=>({x:r.x+r.w/2-7,y:r.y+r.h/2-7,w:14,h:14,c:swc(n)[k%6]})})-.15);
 tl.add(Lines.to(final,{dur:near?.65:.9,spread:near?.25:.45,arc:near?0:40}),near?.05:.1);ruler(tl,n,near?.55:1.05);
 const x=912,w=484;let y=50;cmd(tl,`打开 ${n} 月`,x,y,ty,.02);y=82;const hd=box(x,y,w,`<div style="display:flex;justify-content:space-between;align-items:center;height:24px"><span class="m mo">${span(n)}</span>${sw(n)}</div>`);rise(tl,hd.firstElementChild.firstElementChild,t);tl.fromTo(hd.querySelectorAll('.sw i'),{scale:0},{scale:1,duration:.4,ease:'pop',stagger:.035},t+.05);y+=38;
 const b=box(x,y,w,m.big.split('|').join('<br>'),'','big');y+=b.offsetHeight+12;const tell=m.tell.map(s=>{const e=box(x,y,w,s,'font-size:15px;line-height:25px');y+=e.offsetHeight+8;return e});y+=10;const ln=hr(x,y,w);y+=14;
 const hh=box(x,y,w,`<div style="display:flex;justify-content:space-between;font-size:14px;line-height:22px;color:var(--oat)"><span>这个月还有</span><span class="btn">读全文</span></div>`);hh.querySelector('.btn').onclick=()=>go({s:'text',n});y+=30;
 const al=box(x,y,w,m.also.map(a=>`<div class="al" style="font-size:14px;line-height:22px;color:var(--mocha);padding-left:18px;position:relative;margin-bottom:3px"><span class="m abs" style="left:0;top:-2px;color:var(--strong)">&gt;</span>${a[0]}</div>`).join(''));[...al.children].forEach((e,i)=>e.onclick=()=>go({s:'text',n,k:m.also[i][1]}));const room=748-y;if(al.offsetHeight>room){al.classList.add('scr','fade');al.style.cssText+=`height:${room}px;padding-bottom:52px`}
 const fm=Dif.form(b,{inn:.2,hold:near?.05:.15,dur:near?.7:.85});tl.add(fm,t);const e=t+fm.T;rise(tl,tell,t+.55,{each:.07});draw(tl,ln,t+.7);rise(tl,hh,t+.75);rise(tl,[...al.children],t+.8,{each:.03});say(tl,nxt(n),e+.15);bar(tl,1,mk(n));tl.after=()=>mHot(n)};
const mk=n=>[['↓','读全文',()=>go({s:'text',n})],['←→','换月',()=>go(n<12?{s:'m',n:n+1}:{s:'words'})],['esc','回目录',()=>go({s:'months'})]];
function mHot(n){const g=grid(n),w=g.w,P=PD(n);HOT.push({r:[g.x-6,796,w+12,44],pick(px){let b=null,bd=16;const see=(d,i)=>{const X=dayX(n,g.x,w,d),q=Math.abs(X-px);if(q<bd){bd=q;b=[d,X,i]}};if(P.has(0))see(0,'pre');DAY.forEach(o=>{if(o.m===n&&(o.hit||P.has(o.d)))see(o.d,o.i)});if(!b)return null;const[d,X,i]=b,s=month(n).days[d]||'',ks=P.get(d);return{id:i,x:X,y:794,m:ks?month(n).photos[ks[0]].date:`${pad(n)}.${pad(d)}`,t:s,go:()=>{/* 那天有照片就滑到那天，没有就去读那天写的 */if(ks&&cur.s==='pic')go({s:'pic',n,k:ks[0]});else if(ks&&Reel.on)Reel.glide(Reel.best(Reel.g,ks,Reel.to));else if(s)go({s:'text',n,k:month(n).full.findIndex(p=>p.replace(/\*/g,'').includes(s))})}}}})}

/* ─── 09 读全文 ─── */
Scene.text=(tl,from,old,ty,{n,k=0})=>{const m=month(n),f=from&&from.s,N=m.full.length,rx=1388,ry=Math.round(396-N*11),gap=22;selM=n;final=()=>{const a=L.rail(n,N,rx,ry,gap);return a};
 split(tl,from,0,PIC,DOC,{lt:'photos',lr:String(m.photos.filter(Boolean).length||''),rt:`months/${m.n}.md`,rr:'esc <u>收起</u>'});out(tl,old);Pic.out(tl,[...Pic.map.values()].filter(o=>o.m!==n),0);
 tl.add(Lines.to(final,{dur:.95,spread:.3,arc:50}),.05);
 const s=box(460,46,700,`<div style="font-size:28px;line-height:42px;font-weight:270;padding:12px 0 24px">${m.title}</div>${m.full.map((p,i)=>`<p data-i="${i}" style="font-size:${/^>/.test(p)?22:17}px;line-height:${/^>/.test(p)?36:32}px;margin-bottom:22px;font-weight:${/^>/.test(p)?270:330}">${md(p)}</p>`).join('')}`,'height:708px;padding-bottom:420px','scr fade'),ps=[...s.querySelectorAll('p')],me=SC;
 const goP=(i,d=.7)=>gsap.to(s,{scrollTo:{y:Math.max(0,ps[i].offsetTop-(i?70:200)),autoKill:true},duration:RM?0:d,ease:'panel'});
 if(k>0)s.scrollTop=Math.max(0,ps[k].offsetTop-70);
 /* 照片跟着文字走：读到哪天，左边就滑到那天的照片，那天的日期变深。自己滑过照片也没关系，读到下一天再接上 */
 const few=m.photos.length<5,g=Reel.lay(n,{x:40,y:46,w:312,h:few?350:222,rows:few?2:3,vx:17,vw:358}),P=PD(n),ank=[];P.forEach((ks,d)=>{const q=(m.tie&&m.tie[d]||m.days[d]||'').replace(/\*/g,'').slice(0,12);if(!q)return;for(const p of ps){let at_=p.textContent.indexOf(q);if(at_<0)continue;const w_=document.createTreeWalker(p,4);let t_;while((t_=w_.nextNode())&&at_>=t_.length)at_-=t_.length;const r_=new Range();r_.setStart(t_,at_);r_.setEnd(t_,at_+1);ank.push({d,y:R({getBoundingClientRect:()=>r_.getBoundingClientRect()}).y-46+s.scrollTop});return}});ank.sort((a,b)=>a.y-b.y||a.d-b.d);
 for(let i=ank.length-1;i>0;i--)if(ank[i].y-ank[i-1].y<6){ank[i-1].d=[].concat(ank[i-1].d,ank[i].d);ank.splice(i,1)}ank.forEach(o=>{o.ks=[].concat(o.d).flatMap(d=>P.get(d))});
 const dayAt=()=>{const mx=s.scrollHeight-s.clientHeight,y=s.scrollTop+130+240*(mx?s.scrollTop/mx:0);let a=null;ank.forEach(o=>{if(o.y<=y)a=o.ks});return a},mark=d=>Pic.all(n).forEach(o=>{const l=o.e.querySelector('.dl');l&&l.classList.toggle('on',d!=null&&d.includes(o.k))});let fd=dayAt();
 dates(tl,Reel.show(tl,n,g,0,{off:fd==null?0:Reel.rows(g,fd,Reel.fill(g,0)),d:.85,each:.025,fly:f==='m'||f==='pic',from:(k,r)=>({x:r.x,y:r.y+20,w:r.w,h:r.h,a:0,im:1})})-.2);mark(fd);
 const follow=()=>{const d=dayAt();if(d===fd)return;fd=d;mark(d);if(Reel.g===g)Reel.glide(d==null?0:Reel.rows(g,d,Reel.t))};
 const vis=[s.firstElementChild,...ps].filter(e=>e.offsetTop+e.offsetHeight>s.scrollTop&&e.offsetTop<s.scrollTop+720);rise(tl,vis,.42,{each:.07,y:14,d:.6});
 if(k>0){const b=ps[k];tl.fromTo(b,{backgroundColor:'rgba(243,102,64,.13)'},{backgroundColor:'rgba(243,102,64,0)',duration:1.6,ease:'power1.in',boxShadow:'none'},.9)}
 let now=k||0,hov=-1;const w=DAY.map(()=>18);const first=idx(n,1);
 const read=()=>{const y=s.scrollTop+130;let a=0;ps.forEach((p,i)=>{if(p.offsetTop<=y)a=i});if(s.scrollTop+s.clientHeight>=s.scrollHeight-4)a=N-1;now=a;s.style.setProperty('--ft',Math.min(48,s.scrollTop)+'px');follow()};s.onscroll=read;read();
 me._go=d=>goP(clamp(now+d,0,N-1));SC._bye=()=>gsap.killTweensOf(s);
 tl.after=()=>{tick=()=>{let ch=false;for(let i=0;i<N;i++){const o=Lines.cur[first+i],d=Math.abs(i-now),h=i===hov,tw=h?30:d===0?36:d===1?26:d===2?21:18;if(Math.abs(w[i]-tw)>.1){w[i]+=(tw-w[i])*.2;ch=true}o.l=w[i];o.x=rx-w[i]/2;o.c=d===0?C.ink:h?C.mocha:C.strong}if(ch)Lines.dirty=true;return ch};
  HOT.push({r:[rx-60,ry-11,80,N*gap+4],pick(px,py){const i=clamp(Math.round((py-ry)/gap),0,N-1);hov=i;Lines.dirty=true;const t=m.full[i].replace(/^>+ ?/,''),b=(t.match(/^\*\*(.+?)\*\*/)||[])[1]||t.replace(/\*/g,'').split(/(?<=[。！？])/)[0];return{id:'p'+i,x:rx-44,y:ry+i*gap,side:1,mw:164,m:'',t:b,go:()=>goP(i)}},off(){hov=-1;Lines.dirty=true}})};
 say(tl,nxt(n),1.1);bar(tl,1,[['↑↓','换段',()=>me._go(1)],['esc','收起',()=>go({s:'m',n})]])};

/* ─── 10 打开一张图 ─── */
/* 视频下面那条：播放和暂停、停止、拖着走。拖的时候画面跟着走，松手接着放 */
const mmss=s=>Math.floor(s/60)+':'+pad(Math.floor(s%60));
const Player=(v,len)=>{const e=T(`<div class="vb pinx"><button type="button" class="pp" aria-label="播放"><svg viewBox="0 0 12 12"><path class="a" d="M2 0h2v2h2v2h2v1h2v2h-2v1h-2v2h-2v2h-2z"/><path class="b" d="M2 1h3v10h-3zM7 1h3v10h-3z"/></svg></button><button type="button" class="st" aria-label="停止，回到开头"><svg viewBox="0 0 12 12"><path d="M2 2h8v8h-8z"/></svg></button><span class="m t0">0:00</span><div class="sl" role="slider" tabindex="0" aria-label="进度" aria-valuemin="0"><i class="tr"></i><i class="on"></i><i class="kn"></i></div><span class="m d t1">${len||''}</span></div>`),q=c=>e.querySelector(c),pp=q('.pp'),sl=q('.sl'),on=q('.on'),kn=q('.kn'),t0=q('.t0'),W0=sl.offsetWidth;
 let dead=false,want=null,sent=null,drag=false,was=false,px=-1,tx='';
 const dur=()=>v.duration||0,at=()=>want??v.currentTime,all=()=>Math.round(dur());
 const seek=t=>{want=clamp(t,0,Math.max(0,dur()-.04));if(!v.seeking)v.currentTime=sent=want;paint()};
 const paint=()=>{const d=dur(),t=at(),p=d?clamp(t/d,0,1):0,x=Math.round((d-t<.06?1:p)*W0*4)/4,s=mmss(d&&d-t<.06?all():t);if(x!==px){px=x;on.style.transform=`scaleX(${x/W0})`;kn.style.transform=`translateX(${x}px)`}if(s!==tx){tx=t0.textContent=s;sl.setAttribute('aria-valuenow',Math.floor(t));sl.setAttribute('aria-valuetext',s)}};
 const state=()=>{if(drag||dead)return;const y=!v.paused&&!v.ended,z=document.querySelector('#bar .ks .zh');if(z&&z.parentNode.nextSibling)z.parentNode.nextSibling.textContent=y?'暂停':'播放';e.classList.toggle('go',y);pp.setAttribute('aria-label',y?'暂停':'播放')};
 const toggle=()=>{if(!v.isConnected)return;if(!v.paused)return v.pause();/* 已经在末尾，就从头放 */if(dur()&&dur()-at()<.15)seek(0);v.play().catch(()=>{})},stop=()=>{v.pause();seek(0)};
 v.addEventListener('seeked',()=>{if(want===null)return;if(want!==sent)v.currentTime=sent=want;else if(!drag)want=null});
 ['play','pause','ended'].forEach(n=>v.addEventListener(n,state));v.addEventListener('loadedmetadata',()=>{q('.t1').textContent=mmss(all());sl.setAttribute('aria-valuemax',all())});
 pp.onclick=toggle;q('.st').onclick=stop;
 /* 鼠标点这里不抢输入框的光标，也不会被当成在滑照片 */
 e.onmousedown=ev=>ev.preventDefault();e.onpointerdown=ev=>ev.stopPropagation();e.addEventListener('wheel',ev=>{ev.preventDefault();ev.stopPropagation()},{passive:false});
 const frac=ev=>{const r=sl.getBoundingClientRect();return clamp((ev.clientX-r.left)/r.width,0,1)},hint=ev=>{const f=frac(ev);if(dur())tip({x:R(sl).x+f*W0,y:632,m:mmss(f*dur()),t:''})};
 sl.onpointerdown=ev=>{ev.stopPropagation();if(ev.button||!dur())return;sl.setPointerCapture(ev.pointerId);was=!v.paused&&!v.ended;drag=true;e.classList.add('dg');v.pause();seek(frac(ev)*dur());hint(ev)};
 sl.onpointermove=ev=>{if(drag)seek(frac(ev)*dur());hint(ev)};
 const up=ev=>{if(!drag)return;drag=false;e.classList.remove('dg');if(want!==null&&!v.seeking&&want===sent)want=null;if(was&&dur()-at()>.15)v.play().catch(()=>{});state();if(!sl.matches(':hover'))tip()};
 sl.onpointerup=up;sl.onpointercancel=up;sl.onlostpointercapture=up;sl.onpointerleave=()=>drag||tip();
 sl.onkeydown=ev=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[ev.key];if(!d&&ev.key!=='Home'&&ev.key!=='End')return;ev.preventDefault();ev.stopPropagation();seek(d?at()+d:ev.key==='Home'?0:dur())};
 gsap.ticker.add(paint);return{e,toggle,stop,state,kill(){dead=true;gsap.ticker.remove(paint);drag=false;tip()}}};
/* 底下那排小图放不下的时候，让点开的这张尽量待在中间 */
const thOff=(n,k)=>clamp((k-3)*106-15,0,Math.max(0,month(n).photos.length*106-10-804));
Scene.pic=(tl,from,old,ty,{n,k})=>{if(!from||from.n!==n||!['m','pic'].includes(from.s)){Scene.m(tl,from,old,ty,{n});cur={s:'m',n};const af=tl.after;tl.after=()=>{af&&af();gsap.delayedCall(.05,()=>TL===tl&&cur.s==='m'&&go({s:'pic',n,k}))};return}
 const m=month(n),p=m.photos[k],me=SC;final=mLines(n);old.querySelectorAll('.pinx,.dt').forEach(e=>tl.to(e,{autoAlpha:0,duration:.12},0));[...old.childNodes].forEach(e=>{if(!e.classList.contains('pinx')&&!e.classList.contains('dt'))SC.appendChild(e)});
 const H=p.v?553:603/* 视频下面要留出进度条 */,z=Math.min(804/p.w,H/p.h),w=p.w*z,h=p.h*z,x=40+(804-w)/2,y=72+(H-h)/2,rs=m.photos.map((q,i)=>i===k?{x,y,w,h}:{x:40+i*106-thOff(n,k),y:690,w:96,h:96});
 const kx=40+k*106-thOff(n,k);Pic.get(n,k).e.style.zIndex=2;Pic.all(n).forEach(o=>o.k!==k&&(o.e.style.zIndex=from.k===o.k?1:0));/* 出发和到达都在屏幕外的，直接放到位，不用飞 */
 const far=(x,w)=>x+w<8||x>870;rs.forEach((r,i)=>{if(i===k||!far(r.x,r.w))return;const o=Pic.get(n,i);if(!far(gsap.getProperty(o.e,'x'),gsap.getProperty(o.e,'width'))&&gsap.getProperty(o.e,'opacity')>0)return;gsap.killTweensOf(o.e);gsap.set(o.e,{...Pic.r(r),autoAlpha:1,scale:1,borderRadius:6});Pic.vis(o,false);delete rs[i]});Pic.show(tl,n,rs,0,{d:.72,each:0,text:false});tl.add(()=>Pic.all(n).forEach(o=>o.e.style.zIndex=''),.72);
 const gh=T(`<div class="abs pinx" style="left:${kx}px;top:690px;width:96px;height:96px;border-radius:6px;overflow:hidden"><img src="${pic(p.k,1)}" alt="" style="width:96px;height:96px;object-position:${p.pos}"></div>`);tl.fromTo(gh,{autoAlpha:0},{autoAlpha:1,duration:.3},.35);
 const rg=T('<div class="ring pinx" style="width:104px;height:104px"></div>'),px=from.s==='pic'?36+from.k*106-thOff(n,from.k):kx-4;gsap.set(rg,{x:px,y:686,autoAlpha:from.s==='pic'?1:0});tl.to(rg,{x:kx-4,autoAlpha:1,duration:.35,ease:'smooth'},from.s==='pic'?.05:.45);
 /* 照片上的注释要盖在照片上面，所以一直留在最上面那层，离开这一页时再收掉 */
 const keep=[];(p.notes||[]).forEach(([a,b,c,d,t],i)=>{const X=x+a*w,Y0=y+b*h,q=T(`<div class="pin pinx" style="left:${X-6}px;top:${Y0-6}px"></div>`),v=T(`<div class="note pinx" style="left:${x+c*w}px;top:${y+d*h}px">${t}</div>`),r=R(v),ox=X-r.x,oy=Y0-r.y;$('over').append(q,v);keep.push(q,v);tl.fromTo(q,{scale:0},{scale:1,duration:.5,ease:'pop'},.75+i*.16);tl.fromTo(v,{autoAlpha:0,scale:.9,transformOrigin:`${ox}px ${oy}px`},{autoAlpha:1,scale:1,duration:.3,ease:'smooth'},.88+i*.16)});
 tl.after=()=>{keep.forEach(e=>$('over').appendChild(e));mHot(n)};
 if(!p.v)tl.add(()=>{const im=Pic.get(n,k).e.querySelector('img'),u=pic(p.k),h=new Image();h.src=u;h.decode().then(()=>{if(im.isConnected)im.src=u}).catch(()=>{})},.8);
 Pan.title(tl,Pan.pp,`months/${m.n}/photos/${pad(k+1)}.${p.v?'mp4':'jpg'}`,p.date||'',.1);tl.add(Lines.to(final,{dur:.4,spread:0}),0);ruler(tl,n,.1,1);Inp.say(tl,nxt(n),.3,{speed:3});if(p.v){const f=Pic.get(n,k).e.querySelector('.f'),v=document.createElement('video');v.src=p.v;v.playsInline=true;v.poster=pic(p.k);v.loop=false;v.style.opacity=0;v.onerror=()=>{if(cur.s!=='pic'||cur.k!==k||cur.n!==n)return;me._v=null;vb.kill();vb.e.remove();v.remove();const l=f.querySelector('.pl');if(l)l.style.display='';tip({x:x+w/2,y:y+h-14,m:'',t:'这个预览窗口放不了视频，用 Chrome 打开就能看。'})};tl.add(()=>{f.appendChild(v);gsap.to(v,{opacity:1,duration:.2});f.querySelector('.pl').style.display='none';v.play().catch(()=>vb.state())},.75);const vb=Player(v,p.len),re=from.s==='pic'&&m.photos[from.k].v;me._v=v;me._vb=vb;if(re)tl.fromTo(vb.e,{autoAlpha:0},{autoAlpha:1,duration:.12},0);else{tl.fromTo(vb.e,{autoAlpha:0,y:6},{autoAlpha:1,y:0,duration:.4,ease:'smooth'},.4);tl.fromTo(vb.e.querySelector('.tr'),{scaleX:0},{scaleX:1,duration:.6,ease:'panel'},.45)}SC._bye=()=>{vb.kill();v.pause();v.remove();const l=f.querySelector('.pl');if(l)l.style.display=''}}const real=m.photos.map((q,i)=>q?i:-1).filter(i=>i>=0),st=d=>{const i=real.indexOf(k)+d;if(real[i]!==undefined)go({s:'pic',n,k:real[i]})};me._st=st;bar(tl,1,[...(p.v?[['<span class="zh">空格</span>','暂停',()=>me._vb&&me._v&&me._vb.toggle()]]:[]),['←→','换图',()=>st(1)],['esc','回相册',()=>go({s:'m',n})]])};

/* ─── 11 三个词 ─── */
Scene.words=(tl,from,old,ty)=>{final=()=>L.mini();full(tl,from,0,{title:Y.home+'/self'});out(tl,old);tilesOut(tl,0,{dx:30});tl.add(Lines.to(final,{dur:.7,spread:.2}),0);tl.add(()=>Inp.idle(true),0);const x=160,w=1120;cmd(tl,'给这一年选三个词',x,58,ty,.05);
 const fr=T(`<div class="abs" style="left:${x}px;top:108px;width:${w}px;height:230px;border:1px solid var(--border);border-radius:10px"></div>`),v=[1,2].map(i=>vr(x+i*w/3,108,230));tl.fromTo(fr,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.8,ease:'panel'},.55);v.forEach((e,i)=>draw(tl,e,.85+i*.12,{axis:'Y'}));
 let t=.95;const ws=Y.words.list.slice(0,3).map((a,i)=>{const h=box(x+i*w/3+32,136,0,a[0],'font-size:50px;line-height:70px;font-weight:330;white-space:nowrap'),d=box(x+i*w/3+32,220,w/3-64,a[1],'font-size:16px;line-height:28px;color:var(--oat)'),wr=Text.write(h,{cps:9});gsap.set(h,{autoAlpha:0});tl.set(h,{autoAlpha:1},t);tl.add(wr,t+.01);t+=wr.duration()+.02;rise(tl,d,t);t+=.22;return h});Cur.off(tl,t);
 const FX=Y.words.fix;if(!FX||ws.length<3){tl.add(()=>Inp.idle(false),t+.25);say(tl,Q2,t+.4);bar(tl,2,[['↵','问',next]]);return}
 /* AI 把两个词连了一条线，你剪断它 */
 const a=R(ws[1]),b=R(ws[2]),y=171,x1=a.x+a.w+18,x2=b.x-18,mid=(x1+x2)/2,lk=T(`<svg class="abs" style="left:0;top:0;width:1440px;height:900px;pointer-events:none;overflow:visible"><path d="M${x1} ${y}H${mid}" stroke="#8C8A84" fill="none"/><path d="M${mid} ${y}H${x2}m-8 -5l8 5l-8 5" stroke="#8C8A84" fill="none"/></svg>`),[pa,pb]=lk.children;
 tl.fromTo(lk,{clipPath:`inset(0 ${W-x1}px 0 0)`},{clipPath:`inset(0 0px 0 0)`,duration:.7,ease:'panel'},t+.1);t+=.75;
 const dr=(c,sg,tx,css,st)=>`<div class="${c}" style="${css}"><div style="height:104px;display:flex;align-items:center;padding:0 32px;font-size:36px;font-weight:330"><span class="m ${sg.trim()?'':'sg1'}" style="font-size:33px;margin-right:28px">${sg}</span><span class="tx" style="position:relative">${tx}${st||''}</span></div></div>`;
 const lb=box(x,392,w,`${Y.display}改了一处`,'font-size:14.5px;line-height:24px;color:var(--oat)'),df=T(`<div class="abs" style="left:${x}px;top:428px;width:${w}px;border:1px solid var(--border);border-radius:10px;overflow:hidden">${dr('rd',' ',FX.before,'','<i class="abs" style="left:-6px;right:-6px;top:50%;height:1.5px;background:#8A1F1B"></i>')}${dr('gn','+',FX.after,'background:#E7F5EC;color:#0E2B19;height:0;overflow:hidden')}</div>`),rd=df.children[0],gn=df.children[1],st=rd.querySelector('i.abs'),nw=gn.querySelector('.tx');gsap.set(st,{scaleX:0,transformOrigin:'0 50%'});
 tl.fromTo(df,{autoAlpha:0,y:10},{autoAlpha:1,y:0,duration:.4,ease:'smooth'},t);t+=.7;
 /* 细光标出现在线上，往下一剪：线掉下去，那句被划掉，新的一句从乱字里长出来 */
 Cur.at(tl,{x:mid-1,y:y-34,w:2,h:26},t);t+=.4;tl.to(Cur.el,{y:y+12,duration:.13,ease:'power4.in'},t);t+=.1;tl.to(pa,{rotation:38,svgOrigin:`${x1} ${y}`,opacity:0,duration:.6,ease:'power2.in'},t);tl.to(pb,{rotation:-38,svgOrigin:`${x2} ${y}`,opacity:0,duration:.6,ease:'power2.in'},t);Cur.off(tl,t+.3);
 rise(tl,lb,t+.1);t+=.4;tl.to(st,{scaleX:1,duration:.45,ease:'power2.inOut'},t);tl.fromTo(rd,{backgroundColor:'#FEFEFE',color:'#23201C'},{backgroundColor:'#FCEBEA',color:'#8A1F1B',duration:.3},t+.15);tl.add(()=>rd.querySelector('.sg1').textContent='-',t+.2);t+=.45;
 tl.to(gn,{height:104,duration:.6,ease:'panel'},t);const fm=Dif.form(nw,{inn:.3,hold:.3,dur:.9});tl.add(fm,t+.3);t+=.3+fm.T;tl.add(()=>Inp.idle(false),t+.25);say(tl,Q2,t+.4);bar(tl,2,[['↵','问',next]])};

/* ─── 再问一遍：一整年的照片翻过去，答案还是那句 ─── */
Scene.again=(tl,from,old,ty)=>{final=()=>L.mini();tilesOut(tl,0);full(tl,from,0,{title:Y.home,right:Y.made});let t=.35;tl.add(()=>Inp.idle(true),0);if(from&&from.s==='words'){Dif.melt(tl,old,0,{d:.7});cmd(tl,Q2,64,46,ty,.1);t=.75}else{out(tl,old);cmd(tl,Q2,64,46,null,0)}tl.add(Lines.to(final,{dur:.6,spread:.1}),0);
 const all=Y.months.flatMap((m,i)=>{const a=m.photos.map((p,k)=>p&&{...p,n:i+1,i:k}).filter(Boolean),c=m.cover?m.cover.map(k=>a[k]):a;return c.slice(0,6)}),fq=Math.min(1,2.9/all.reduce((s,_,i)=>s+Math.max(.045,.25-.009*i),0)),z=340,hold=box(64,238,0,all.map((p,i)=>`<img class="abs" alt="" src="${pic(p.k,2)}" style="left:0;top:0;width:${z}px;height:${z}px;border-radius:6px;object-position:${p.pos}">`).join('')),mo=box(64+z+28,238,200,`<span class="m d">01</span>`);
 gsap.set(mo,{autoAlpha:0});gsap.set(hold.children,{autoAlpha:0});
 /* 每张从左边盖上来，越翻越快 */
 let T1=t;all.forEach((p,i)=>{const d=Math.max(.045,.25-.009*i)*fq;tl.set(hold.children[i],{autoAlpha:1},T1);tl.fromTo(hold.children[i],{clipPath:'inset(0 100% 0 0 round 6px)',x:-10},{clipPath:'inset(0 0% 0 0 round 6px)',x:0,duration:.34,ease:'power3.out'},T1);tl.add(()=>{mo.innerHTML=`<span class="m d">${pad(p.n)}</span>`;gsap.set(mo,{autoAlpha:1});Lines.lift=D=>D.m===p.n?9:0;Lines.dirty=true},T1);T1+=d});T1+=.45;
 tl.add(()=>{Lines.lift=null;Lines.dirty=true},T1);tl.to(hold,{autoAlpha:0,filter:'blur(6px)',duration:.35,ease:'power1.in'},T1);tl.to(mo,{autoAlpha:0,duration:.2},T1);t=T1+.2;
 /* 答案没变，所以这次想得快 */
 const pre=box(64,238,0,Y.again,'font-size:36px;line-height:54px;font-weight:250;white-space:nowrap'),h=box(56,268,0,Y.answer,`font-size:${HF}px`,'hero'),f1=Dif.form(pre,{inn:.25,hold:.15,dur:.5}),f2=Dif.form(h,{inn:.35,hold:.45,dur:.55,rate:6,near:.28,lock:lockAt(.1,.55)});tl.add(f1,t);tl.add(f2,t+.3);const e=t+.3+f2.T;tl.add(()=>Inp.idle(false),e+.4);say(tl,LAB[afterYear],e+.55);bar(tl,2,[['↵',LAB[afterYear],next]])};

/* ─── 12 重新认识自己 ─── */
let selQ=1;
const list=(o)=>{/* 命令行列表共用：上下选、点开 */const {rows,on}=o;let at=0;return{pick(i){if(at===i)return;rows.forEach((e,j)=>{for(const c of['.fi','.qt'])e.querySelector(c).style.color=j+1===i?'var(--pomelo)':''});at=i;on&&on(i)},get at(){return at}}};
Scene.self=(tl,from,old,ty)=>{final=()=>L.mini();if(from&&from.s==='q')selQ=from.n;tilesOut(tl,0);full(tl,from,0,{title:Y.home+'/self',right:String(NQ)});let t=.1;out(tl,old,0);tl.add(Lines.to(final,{dur:.7,spread:.2}),0);if(from&&from.s==='again')t=.3;
 cmd(tl,'重新认识自己',64,42,ty,.05);rise(tl,box(64,70,900,'<div style="display:flex;font-size:12.5px;line-height:20px;color:var(--oat)"><span style="width:528px">问题</span><span style="margin-left:24px">我的一句话</span></div>'),t+.2);draw(tl,hr(64,100,1312),t+.2,{d:.8});
 const rows=Y.qs.map((q,i)=>{const e=box(64,114+i*71,1312,`<div class="d mt" style="display:flex;align-items:center;font-size:14px;line-height:26px"><span class="m fi" style="width:76px">${pad(i+1)}.md</span><span style="width:110px"><span class="m">${fmt(q.chars)}</span> 字</span><span>${q.voices.length?[...new Set(q.voices.map(v=>v.who))].join('、').replace(/^(?=[\x20-\x7e])/,' ').replace(/^/,'有'):'只有我自己的话'}</span></div><div class="tt" style="display:flex;align-items:baseline;line-height:30px"><span style="width:528px"><span class="qt" style="font-size:19px">${q.t}</span></span><span class="m" style="width:24px;color:var(--strong)">&gt;</span><span style="font-size:15px;color:var(--mocha);white-space:nowrap">${q.quote}</span></div>`,'','row');e.onmousemove=byHand(()=>{if(ls.at!==i+1)ls.pick(i+1)});e.onclick=()=>{ls.pick(i+1);go({s:'q',n:i+1})};return e});
 const ls=list({rows,on:i=>{selQ=i;if(ls.ready)Inp.swap(`打开第 ${i} 题`,Y.qs[i-1].t)}});SC._pick=d=>ls.pick(clamp(ls.at+d,1,NQ));
 rows.forEach((e,i)=>{const mt=[...e.children[0].children],T0=t+.25+i*.05;tl.fromTo(mt,{opacity:0},{opacity:1,duration:.18,stagger:.03},T0);rise(tl,[...e.children[1].children],T0+.1,{each:.05,x:-6,y:0})});tl.add(()=>{if(!ls.at)ls.pick(selQ);ls.ready=1},t+.8);say(tl,`打开第 ${selQ} 题`,t+.95,{ghost:Y.qs[selQ-1].t});bar(tl,2,[['↑↓','选',()=>SC._pick(1)],['↵','打开',next]])};

/* ─── 13 点开一个问题：我的话在左，别人的判断在右 ─── */
const voice=({who,title:h,text})=>`<div class="vo" style="margin-bottom:40px"><div style="font-size:14px;line-height:22px;color:var(--oat)">${who}</div>${h?`<div style="font-size:17px;line-height:27px;margin-top:6px">${h}</div>`:''}<div style="font-size:15px;line-height:26px;margin-top:6px;color:var(--mocha)">${md(text||'')}</div></div>`;
const table=p=>`<div>${p.split('\n').slice(2).map(r=>{const c=r.split('|').map(s=>s.trim()).filter(Boolean);return`<div style="display:flex;gap:20px;font-size:15.5px;line-height:27px;padding:9px 0;border-bottom:1px solid var(--border)"><span style="width:172px;flex:none;color:var(--oat)">${c[0]}</span><span>${c[1]}</span></div>`}).join('')}</div>`;
const mineP=p=>{if(/^\|/.test(p))return`<div class="mp" style="margin-bottom:20px">${table(p)}</div>`;const q=/^>/.test(p),no=/^>>/.test(p);return`<div class="mp${no?' no':''}" style="font-size:${no?52:q?22:16.5}px;line-height:${no?72:q?36:30}px;margin-bottom:${no?10:16}px;${q?`font-weight:${no?250:280}`:''}">${md(p)}</div>`};
Scene.q=(tl,from,old,ty,{n})=>{const q=Y.qs[n-1],f=from&&from.s,dir=f==='q'?Math.sign(n-from.n):0;selQ=n;final=()=>L.mini();tilesOut(tl,0);full(tl,from,0,{title:`${Y.home}/self/${pad(n)}.md`,right:'esc <u>收起</u>',d:f==='self'||f==='q'?.01:.85});tl.add(Lines.to(final,{dur:.5,spread:.1}),0);
 const src=f==='self'&&old&&old.querySelectorAll('.qt')[n-1],h=box(112,58,0,q.t,`font-size:${Math.min(34,Math.floor(704/Math.max(1,[...q.t].length)))}px;line-height:50px;font-weight:250;white-space:nowrap`);let t=.12;
 if(src){const r=R(src);Text.fly(tl,h,{x:r.x,y:r.y-3,fs:19,fw:330,color:getComputedStyle(src).color},0,.7);src.style.visibility='hidden';[...old.querySelectorAll('.row')].forEach((e,i)=>tl.to(e,{autoAlpha:0,duration:.16},Math.abs(i+1-n)*.018));out(tl,old,.12);t=.38}else{out(tl,old,0,dir?{x:-dir*24}:{});rise(tl,h,t,{x:dir*24,y:0})}
 const me=box(112,122,690,q.ps.map(mineP).join(''),'height:632px;padding:6px 30px 90px 0','scr fade'),vs=q.voices,v=vr(836,72,650),ot=box(884,60,500,vs.map(voice).join('')||'','height:690px;padding:6px 20px 80px 0','scr fade');if(!vs.length)v.style.display='none';me.onscroll=()=>me.style.setProperty('--ft',Math.min(40,me.scrollTop)+'px');ot.onscroll=()=>ot.style.setProperty('--ft',Math.min(40,ot.scrollTop)+'px');
 const no=me.querySelector('.no'),ps=[...me.children].filter(e=>e!==no&&e.offsetTop<720);rise(tl,ps,t+.1,{each:.06,x:dir*18,y:dir?0:10});draw(tl,v,t+.25,{axis:'Y',d:.7});rise(tl,[...ot.children],t+.55,{each:.14,x:26,y:0,d:.7});
 let e=t+.7;if(no){const w=no.textContent;const s=document.createElement('span');s.textContent=w;s.style.whiteSpace='nowrap';no.textContent='';no.appendChild(s);const f_=Dif.form(s,{inn:.3,hold:.45,dur:.5,near:.26,rate:5});tl.add(f_,t+.7);e=t+.7+f_.T+.35}
 SC._scr=me;say(tl,n<NQ?'下一题':LAB[afterSelf],e);bar(tl,2,[['←→','换一题',()=>go({s:'q',n:n%NQ+1})],['esc','收起',()=>go({s:'self'})]])};

/* ─── 14 留给明年 ─── */
const SG=['&gt;','-','×','~','+'],sg=i=>i<NJN?SG[i]:'?',SHOT=Y.plan.shots,OP=Y.plan.opens.length?1:0;let selJ=Math.min(2,Math.max(0,NJN-1));
Scene.plan=(tl,from,old,ty)=>{if(from&&from.s==='j'&&from.n<NJN)selJ=from.n;/* 刻度全部落下来，变成还没写过的一整年 */const blank=()=>L.year(64,686,1312,30,{blank:1});final=blank;tilesOut(tl,0);full(tl,from,0,{title:`${Y.home}/${Y.year+1}`});let t=.1;if(from&&from.s==='q'){Dif.melt(tl,old,0,{d:.7});t=.55}else out(tl,old);
 cmd(tl,'那明年呢？',64,46,ty,.1);const h=box(60,86,0,Y.plan.three.join('<span class="o"> · </span>'),'font-size:92px;line-height:1.35;font-weight:330','hero'),ws=box(64,216,1000,Y.plan.wish,'font-size:15.5px;line-height:28px;color:var(--mocha)');const quick=from&&from.s==='j';let e;if(quick){rise(tl,h,t+.15);e=t+.4}else{const fm=Dif.form(h,{inn:.35,hold:.4,dur:.95,rate:5,near:.3});tl.add(fm,t);e=t+fm.T}rise(tl,ws,e-.1);
 tl.add(Lines.to(blank,{dur:.9,spread:.6}),t);const lb=months12(64,722,1312,()=>'var(--strong)');rise(tl,lb,t+.7);
 const rows=Y.js.map((j,i)=>{const r=box(64,268+i*78,808,`<div style="display:flex;align-items:center;height:76px"><span class="m fi" style="width:44px;font-size:22px">${sg(i)}</span><span style="width:112px"><span class="jn" style="font-size:24px;font-weight:280">${j.name}</span></span><span style="font-size:16px;color:var(--mocha);white-space:nowrap">${j.line}</span></div>`,'','row');if(i){const k=document.createElement('div');k.className='hr';k.style.cssText='left:0;top:-1px;width:808px';r.appendChild(k);draw(tl,k,e-.35+i*.06)}r.onmousemove=byHand(()=>pick(i));r.onclick=()=>{pick(i);go({s:'j',n:i})};return r});
 let at=-1,rd=0;const pick=i=>{if(at===i)return;at=selJ=i;rows.forEach((r,k)=>{r.querySelector('.fi').style.color=k===i?'var(--pomelo)':'var(--oat)';r.querySelector('.jn').style.color=k===i?'var(--pomelo)':''});if(rd)Inp.swap(Y.js[i].name+'什么？')};SC._pick=d=>pick(clamp(at+d,0,NJN-1));
 rows.forEach((r,i)=>rise(tl,[...r.firstElementChild.children],e-.35+i*.07,{each:.06,x:-8,y:0}));tl.add(()=>{if(at<0)pick(selJ);rd=1},e+.35);draw(tl,vr(920,278,360),e-.2,{axis:'Y'});
 const ck=store.get('shot',[0,0,0]),rt=box(960,282,416,`<div style="font-size:14.5px;line-height:24px;color:var(--oat);margin-bottom:12px">${SHOT.length?Y.plan.shotsTitle:''}</div>${SHOT.map((s,i)=>`<div class="ck" role="checkbox" tabindex="0" aria-checked="${!!ck[i]}"><span class="m bx">[ ]<svg viewBox="0 0 20 20"><path d="M3 11l4 4L16 5"/></svg></span><span class="tx">${s}</span></div>`).join('')}<div class="al op" style="${OP?'':'display:none;'}margin-top:14px;font-size:15px;color:var(--mocha)"><span class="m d" style="margin-right:14px">?</span>暂时没有答案的事情<span class="m d" style="margin-left:12px">${Y.plan.opens.length}</span></div>`);[...rt.querySelectorAll('.ck')].forEach((c,i)=>{const f=()=>{const v=c.getAttribute('aria-checked')!=='true';c.setAttribute('aria-checked',v);ck[i]=+v;store.set('shot',ck)};c.onclick=f;c.onkeydown=ev=>{if(ev.key===' '){ev.preventDefault();ev.stopPropagation();f()}}});rt.querySelector('.op').onclick=()=>go({s:'j',n:NJN});rise(tl,[...rt.children],e-.1,{each:.08});
 say(tl,Y.js[selJ].name+'什么？',e+.65);bar(tl,3,[['↑↓','选',()=>SC._pick(1)],['↵','打开',next]])};

/* ─── 15 点开一条 ─── */
Scene.j=(tl,from,old,ty,{n})=>{final=()=>L.mini();tilesOut(tl,0);const f=from&&from.s;full(tl,from,0,{title:`${Y.home}/${Y.year+1}.md`,right:'esc <u>收起</u>',d:f==='plan'||f==='j'?.01:.85});if(n<NJN)selJ=n;tl.add(Lines.to(final,{dur:.7,spread:.25}),0);
 const names=[...Y.js.map(j=>j.name),...(OP?['暂时没有答案']:[])],nav=names.map((s,i)=>{const e=box(64,62+i*46+(i>=NJN?20:0),184,`<div style="display:flex;align-items:center;height:42px;color:${i===n?'var(--ink)':'var(--oat)'}"><span class="m" style="width:32px;${i===n?'color:var(--pomelo)':''}">${sg(i)}</span><span class="nn" style="font-size:${i>=NJN?15:19}px;white-space:nowrap">${s}</span></div>`,'','row');e.onclick=()=>go({s:'j',n:i});return e});let t=.1;const dir=f==='j'?Math.sign(n-from.n):0;
 if(f==='plan'&&old){[...old.querySelectorAll('.jn')].forEach((e,i)=>{const r=R(e);Text.fly(tl,nav[i].querySelector('.nn'),{x:r.x,y:r.y,fs:24,fw:280,color:getComputedStyle(e).color},i*.03,.62);e.style.visibility='hidden';tl.fromTo(nav[i].querySelector('.m'),{opacity:0},{opacity:1,duration:.3},.35)});rise(tl,nav[NJN],.5);out(tl,old);t=.4}else if(f==='j'){out(tl,old,0,{duration:.12})}else{out(tl,old);rise(tl,nav,.3)}
 draw(tl,vr(248,64,660),t,{axis:'Y',d:f==='j'?.01:.6});if(n<NJN)draw(tl,vr(896,64,660),t+.1,{axis:'Y',d:f==='j'?.01:.6});
 const body=n<NJN?Y.js[n].secs.map(s=>`<div class="se" style="display:grid;grid-template-columns:560px 432px;column-gap:76px;margin-bottom:38px"><div class="bk" style="grid-column:1/3;font-size:28px;line-height:42px;font-weight:270;margin-bottom:16px;max-width:560px">${s.h}</div><div>${s.ps.map(p=>`<div class="bk" style="font-size:16.5px;line-height:30px;margin-bottom:16px">${md(p)}</div>`).join('')}</div><div>${s.voices.map(p=>`<div class="bk">${voice(p)}</div>`).join('')}</div></div>`).join(''):`<div class="bk" style="font-size:28px;line-height:42px;font-weight:270;margin-bottom:26px">暂时没有答案的事情</div>${Y.plan.opens.map(p=>`<div class="bk" style="display:flex;font-size:22px;line-height:38px;font-weight:300;padding:42px 0;border-top:1px solid var(--border);width:1072px"><span class="m d" style="width:36px;flex:none;line-height:38px">?</span><span>${p}</span></div>`).join('')}<div class="bk" style="font-size:14px;color:var(--oat);padding-top:22px;border-top:1px solid var(--border);width:1072px">${Y.plan.opensNote}</div>`;
 const s=box(300,46,1092,body,'height:700px;padding:12px 0 100px','scr fade');s.onscroll=()=>s.style.setProperty('--ft',Math.min(40,s.scrollTop)+'px');SC._scr=s;rise(tl,[...s.querySelectorAll('.bk')].filter(e=>e.offsetTop<720),t+.08,{each:.05,y:dir?dir*16:12,d:.5});
 say(tl,LAB[afterPlan],t+.75);bar(tl,3,[['↑↓','换一条',()=>go({s:'j',n:(n+1)%(NJN+OP)})],['esc','收起',()=>go({s:'plan'})]])};

/* ─── 16 信。段落短的信（平均不到 45 字）刻度按段画，段落长的按句子画 ─── */
const LTS=Y.letters,openT=o=>/^[\x20-\x7e]+$/.test(o.who)?`打开 ${o.who} 的信`:`打开${o.who}的信`,has=i=>!!(LTS[i]&&LTS[i].ps&&LTS[i].ps.length);
const cutS=p=>p.match(/[^。？！]+[。？！]+[”’」』）]*|[^。？！]+$/g)||[p],openL=i=>has(i)?go({s:'gpt',...(i?{n:0,k:i}:{})}):go({s:'end'}),nextL=i=>has(i+1)?openT(LTS[i+1]):LAST;
let selL=0;
Scene.letters=(tl,from,old,ty)=>{if(from&&from.s==='gpt')selL=from.k||0;final=()=>L.mini();tilesOut(tl,0);full(tl,from,0,{title:Y.home+'/letters',right:String(NL)});let t=.1;if(from&&from.s==='j'){Dif.melt(tl,old,0,{d:.7});t=.5}else out(tl,old);tl.add(Lines.to(final,{dur:.8,spread:.3}),0);
 cmd(tl,HAS,64,46,ty,.05);draw(tl,hr(64,92,648),t+.05);draw(tl,vr(760,46,692),t+.1,{axis:'Y'});
 const rows=LTS.map((o,i)=>{const e=box(64,108+i*156,640,`<div class="d a1" style="display:flex;gap:22px;font-size:14px;line-height:26px;padding-top:18px"><span class="m fi">${o.file}</span>${has(i)?`<span><span class="m">${fmt(o.chars)}</span> 字</span>${o.date?`<span class="m">${o.date}</span>`:''}`:''}</div><div class="a1" style="display:flex;align-items:baseline;gap:20px;margin-top:8px"><span class="lw" style="font-size:34px;line-height:50px;font-weight:270;color:${has(i)?'var(--ink)':'var(--oat)'}">${o.who}</span><span style="font-size:15px;color:var(--oat)">${has(i)?'':'等你放进来'}</span></div>`,'height:140px','row');e.onmousemove=byHand(()=>pick(i));e.onclick=()=>{pick(i);if(has(i))return openL(i);e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')};return e});
 const pv=box(808,46,552,'','height:690px;overflow:hidden','fade');let at=-1;
 const pick=(i,first)=>{if(at===i)return;at=selL=i;rows.forEach((r,j)=>{r.querySelector('.fi').style.color=j===i?'var(--pomelo)':'';r.querySelector('.lw').style.color=j===i?'var(--pomelo)':has(j)?'var(--ink)':'var(--oat)'});
  pv.innerHTML=has(i)?LTS[i].ps.slice(0,14).map(p=>`<p style="font-size:17px;line-height:32px;margin-bottom:20px">${p}</p>`).join(''):`<p style="font-size:17px;line-height:32px;color:var(--oat)">这封还没放进来。</p>`;tidy(pv);gsap.fromTo([...pv.children].slice(0,12),{opacity:0,y:10,filter:'blur(2px)'},{opacity:1,y:0,filter:'blur(0px)',duration:.45,ease:'smooth',stagger:first?.07:.03,clearProps:'filter'});
  if(!first)Inp.swap(has(i)?openT(LTS[i]):LAST)};SC._pick=d=>pick(clamp(at+d,0,NL-1));
 rise(tl,rows.flatMap(r=>[...r.querySelectorAll('.a1')]),t+.15,{each:.07});tl.add(()=>{if(at<0)pick(selL,1)},t+.45);say(tl,has(selL)?openT(LTS[selL]):LAST,t+.95);bar(tl,4,[['↑↓','选',()=>SC._pick(1)],['↵','打开',next]])};

/* ─── 17 信 ─── */
Scene.gpt=(tl,from,old,ty,{n:k,k:li=0}={})=>{if(!has(li))li=0;selL=li;const LT=LTS[li].ps,GR=LTS[li].grass,by=LTS[li].chars/LT.length>=45,U=[];LT.forEach((p,i)=>(by?cutS(p):[p]).forEach(x=>U.push({t:x,i})));const UT=U.map(u=>u.t),X=1384,gap=Math.min(16,677/U.length),Y0=66;final=()=>L.letter(UT,X,Y0,gap,by?.62:.42);tilesOut(tl,0);const f=from&&from.s;full(tl,from,0,{title:'letters/'+LTS[li].file,right:'esc <u>收起</u>',d:['letters','gpt'].includes(f)?.01:.85});
 const s=box(330,46,740,LT.map((p,i)=>`<div class="lp" style="position:relative;padding-left:70px;font-size:18px;line-height:34px;margin-bottom:${by?26:18}px"><span class="s abs" style="left:0;top:9px;width:36px;text-align:right;color:var(--strong)">${i+1}</span><span class="lx">${by?cutS(p).map(x=>`<span class="u">${x}</span>`).join(''):p}</span></div>`).join(''),`height:712px;padding:20px 0 ${GR?330:150}px`,'scr fade'),ps=[...s.children],us=by?[...s.querySelectorAll('.u')]:ps,top=e=>by?e.offsetTop+e.closest('.lp').offsetTop:e.offsetTop,me=SC;
 let t=.3;out(tl,old);tl.add(Lines.to(final,{dur:.95,spread:.6,arc:60}),.05);rise(tl,ps.filter(e=>e.offsetTop<760),t,{each:.08,y:12,d:.7});
 const br=T(`<div class="abs" style="left:1392px;top:${Y0-2}px;width:2px;height:20px;background:var(--pomelo)"></div>`);tl.fromTo(br,{autoAlpha:0},{autoAlpha:1,duration:.4},1.1);
 let a=0,b=8,wn=false,end=false,cd=0;const n=U.length,read=()=>{if(!s.isConnected)return;const y0=s.scrollTop,y1=y0+660;a=us.findIndex(e=>top(e)+e.offsetHeight>y0+20);if(a<0)a=n-1;b=a;while(b<n-1&&top(us[b+1])<y1)b++;s.style.setProperty('--ft',Math.min(48,y0)+'px');const at=s.scrollTop+s.clientHeight>=s.scrollHeight-70;if(at&&!wn)blow();if(!at&&wn&&s.scrollTop+s.clientHeight<s.scrollHeight-260)calm()};s.onscroll=read;
 /* 标了 grass 的信读到最后，一行行字站起来，变成山坡上的草。别的信读完就安静停着 */
 const blow=()=>{if(TL.progress()<1)return;wn=true;const q=SC._q=gsap.timeline();Inp.idle(false);if(!GR){say(q,nextL(li),.5);return}const g=L.grass([20,560,1400,200],{lo:22,hi:84,slope:.55});final=()=>g;SC._l=Lines.to(g,{dur:1.5,spread:.9,arc:120,order:(o,i)=>hash(i,4)});gsap.to(br,{autoAlpha:0,duration:.3});say(q,nextL(li),1.4)};
 const calm=()=>{wn=false;SC._q&&SC._q.kill();Inp.clear();Inp.idle(true);if(!GR)return;final=()=>L.letter(UT,X,Y0,gap,by?.62:.42);SC._l&&SC._l.kill();SC._l=Lines.to(final,{dur:.8,spread:.3});gsap.to(br,{autoAlpha:1,duration:.3})};
 SC._bye=()=>{me._l&&me._l.kill();me._q&&me._q.kill()};
 tl.add(()=>Inp.idle(true),.1);tl.ready=.8;tl.after=()=>{read();if(k)gsap.to(s,{scrollTo:{y:ps[k].offsetTop-60},duration:.9,ease:'panel'});tick=()=>{if(!me.isConnected)return;const y0=Y0+a*gap-2,h=Math.max(12,(b-a+1)*gap);gsap.set(br,{top:mix(parseFloat(br.style.top),y0,.25),height:mix(parseFloat(br.style.height),h,.25)});if(wn&&GR||Lines.active&&SC._l&&SC._l.isActive())return;let ch=false;for(let i=0;i<ND;i++){const k=Math.floor(i*n/ND),c=k>=a&&k<=b?C.ink:C.strong,o=Lines.cur[i];if(o.c!==c){o.c=c;ch=true}}if(ch)Lines.dirty=true};
  HOT.push({r:[X-56,Y0-4,80,n*gap+8],pick(px,py){if(wn&&GR)return null;const i=clamp(Math.round((py-Y0)/gap),0,n-1),p=UT[i];return{id:'l'+i,x:X-60,y:Y0+i*gap,side:1,m:String(U[i].i+1),t:cutS(p)[0],go:()=>gsap.to(s,{scrollTo:{y:top(us[i])-60},duration:.9,ease:'panel'})}}})};
 SC._scr=s;bar(tl,4,[['↑↓','往下读',()=>gsap.to(s,{scrollTo:s.scrollTop+520,duration:.7,ease:'panel'})],['esc','收起',()=>go({s:'letters'})]])};

/* ─── 18 最后一问 ─── */
const BIG2={left:64,top:548,width:1312,height:84,fontSize:28,fontWeight:380,paddingLeft:28,paddingRight:28};
Scene.end=(tl,from,old,ty)=>{const yr=()=>L.year(64,728,1312,44,{end:1});final=yr;tilesOut(tl,0);out(tl,old);full(tl,from,0,{title:Y.home,right:`${Y.year}.12.31`});
 const lb=months12(64,776,1312,i=>'var(--mocha)'),R1=(q,a,y,c)=>box(64,y,1280,`<div class="a" style="color:${c}"><span class="m">&gt;</span><span style="font-size:16px;margin-left:12px">${q}</span></div><div class="a" style="font-size:28px;line-height:44px;margin-top:2px;font-weight:280;color:${c}">${a}</div>`);
 /* 两次回答，从乱字里再长出来一遍 */
 const h=[R1(Q1,Y.answer,48,'var(--oat)'),R1(Q2,Y.again+Y.answer,142,'var(--mocha)'),box(64,240,1280,`<div class="a">${Y.end.note||''}</div>`,'font-size:16px;line-height:30px')];h.forEach((e,i)=>tl.add(Dif.form([...e.querySelectorAll('.a')],{inn:.3,hold:.25,dur:.9}),.3+i*.45));tl.add(Lines.to(yr,{dur:1.1,spread:.8,arc:80}),.1);rise(tl,[...lb.children],.7,{each:.03,y:4});tl.add(()=>Inp.idle(true),0);
 const q=box(64,430,1280,`12 月 31 日，${Y.year} 年过得怎么样？`,'font-size:60px;line-height:1.4;font-weight:330;white-space:nowrap'),wr=Text.write(q,{cps:14});gsap.set(q,{autoAlpha:0});tl.set(q,{autoAlpha:1},2.3);tl.add(wr,2.31);const e=2.31+wr.duration();gsap.killTweensOf(Inp.el);Inp.morph(tl,BIG2,.9,.95);Cur.off(tl,e+.4);tl.add(()=>Inp.idle(false),e+.65);tl.ready=e;
 const A=store.get('answer','');tl.after=()=>{yearHot(64,728,1312,44);if(A)answered(A,false)};bar(tl,0,[['↵','回答',next]])};
const fitBig=()=>{if(!cur||cur.s!=='end')return;Inp.ty.style.fontSize='';const w=Inp.ty.offsetWidth;if(w>1130)Inp.ty.style.fontSize=Math.max(16,28*1130/w)+'px'};
function answered(a,fresh=true){SC._a=true;Inp.text(a.replace(/</g,'&lt;'));Inp.real.value='';Inp.user=false;fitBig();gsap.to(Inp.el,{borderColor:'rgba(207,206,201,0)',duration:.5});Cur.home.classList.remove('blink');gsap.to([Cur.home,'#in .e'],{opacity:0,duration:.3});gsap.to(Inp.el,{paddingLeft:0,duration:.7,ease:'panel'});if(fresh){store.set('answer',a);/* 12 月 31 日那一条跳一下，这一天也写到了 */const o=Lines.cur[ND-1];gsap.fromTo(o,{l:78,y:772-39},{l:44,y:772-22,duration:1.4,ease:'elastic.out(1,.4)',onUpdate(){Lines.dirty=true}})}
 const k=document.querySelector('#bar .ks');k.innerHTML='<span class="k"><span class="m">↵</span>改一下</span><span class="k"><span class="m">esc</span>从头再看</span>';k.children[0].onclick=edit;k.children[1].onclick=()=>go({s:'home'})}
function edit(){SC._a=false;const a=store.get('answer','');Inp.real.value=a;Inp.user=true;Inp.text(a.replace(/</g,'&lt;'));gsap.to(Inp.el,{borderColor:'#23201C',paddingLeft:28,duration:.4,clearProps:'borderColor'});gsap.to([Cur.home,'#in .e'],{opacity:1,duration:.2});Cur.home.classList.add('blink');Inp.real.focus();fitBig()}

/* ─── 顺着走 ─── */
function next(){const c=cur;({home:()=>go({s:'read'}),read:()=>go({s:'ok'}),ok:()=>go({s:'nj'}),nj:()=>go({s:'months'}),months:()=>go({s:'m',n:selM}),m:()=>c.n<12?go({s:'m',n:c.n+1}):go({s:'words'}),text:()=>c.n<12?go({s:'m',n:c.n+1}):go({s:'words'}),pic:()=>c.n<12?go({s:'m',n:c.n+1}):go({s:'words'}),words:()=>go({s:'again'}),again:()=>go({s:afterYear}),self:()=>go({s:'q',n:selQ}),q:()=>c.n<NQ?go({s:'q',n:c.n+1}):go({s:afterSelf}),plan:()=>go({s:'j',n:selJ}),j:()=>go({s:afterPlan}),letters:()=>openL(selL),gpt:()=>Inp.sug?openL(selL+1):SC._scr&&gsap.to(SC._scr,{scrollTo:SC._scr.scrollTop+520,duration:.7,ease:'panel'}),end:()=>{if(SC._a)edit()}})[c.s]()}
function back(){const c=cur;({text:()=>go({s:'m',n:c.n}),pic:()=>go({s:'m',n:c.n}),m:()=>go({s:'months'}),q:()=>go({s:'self'}),j:()=>go({s:'plan'}),gpt:()=>go({s:'letters'}),end:()=>go({s:'home'})}[c.s]||(()=>c.s!=='home'&&go({s:'home'})))()}
function arrow(k){const c=cur,d=k==='ArrowDown'||k==='ArrowRight'?1:-1,v=/Up|Down/.test(k);if(['months','self','plan','letters'].includes(c.s)){finish();v&&SC._pick(d)}else if(c.s==='m'){if(!v){if(d>0&&c.n===12)go({s:'words'});else if(c.n+d>=1)go({s:'m',n:c.n+d})}else d>0?go({s:'text',n:c.n}):0}else if(c.s==='text'){finish();if(v)SC._go(d);else if(c.n+d>=1&&c.n+d<=12)go({s:'text',n:c.n+d})}else if(c.s==='pic'){if(!v){finish();SC._st(d)}}else if(c.s==='q'){if(!v){if(c.n+d>=1&&c.n+d<=NQ)go({s:'q',n:c.n+d})}else gsap.to(SC._scr,{scrollTo:SC._scr.scrollTop+d*160,duration:.4,ease:'smooth'})}else if(c.s==='j'){if(v){if(c.n+d>=0&&c.n+d<NJN+OP)go({s:'j',n:c.n+d})}}else if(c.s==='gpt'){finish();gsap.to(SC._scr,{scrollTo:SC._scr.scrollTop+d*260,duration:.5,ease:'smooth'})}}
/* 输入框是真的能用的：数字、月份、章节名，或者随便打一个写到过的词 */
function run(v){const s=v.trim(),l=s.toLowerCase().replace(/^[>$]\s*/,'');let m;
 if(cur.s==='end'){answered(s);return}
 if(/^(目录|看?十二个月|months)$/.test(l))return go({s:'months'});if(/^(home|cd ~?|~|首页|从头再看一遍)$/.test(l))return go({s:'home'});
 if((m=l.match(/^(?:打开)? ?第 ?0?([1-9]) ?[题个](?:问题)?$/))&&+m[1]<=NQ)return go({s:'q',n:+m[1]});if(m=l.match(/^(?:open|打开|看)? ?0?(1[0-2]|[1-9])(?:\.md| ?月)?$/)){const n=+m[1];return !/月/.test(l)&&n<=NQ&&['self','q'].includes(cur.s)?go({s:'q',n}):go({s:'m',n})}
 if(/^(下一?个?月|next)$/.test(l)&&cur.n<12)return go({s:'m',n:cur.n+1});if(/^上一?个?月$/.test(l)&&cur.n>1)return go({s:'m',n:cur.n-1});
 if(/^(读全文|全文)$/.test(l)&&['m','pic'].includes(cur.s))return go({s:'text',n:cur.n});if(/^(self|重新认识自己)$/.test(l)&&NQ)return go({s:'self'});if((/^(明年|那明年呢？?)$/.test(l)||l.replace(/^留给 ?/,'')===String(Y.year+1))&&NJN)return go({s:'plan'});if(/^(信|有?[一两三四]封信|letters)$/.test(l)&&NL)return go({s:'letters'});{const w=l.replace(/^(open|打开) ?/,'').replace(/ ?的信$/,''),i=LTS.findIndex(o=>o.who.toLowerCase()===w||o.file.toLowerCase()===w);if(i>=0)return openL(i)}if(l.replace(/。$/,'')===Y.answer.toLowerCase().replace(/。$/,''))return go({s:'ok'});if(l.startsWith(String(Y.year))&&/过得怎么样[？?]?$/.test(l))return go({s:'read'});if(/^三个词$/.test(l))return go({s:'words'});if(/^12 ?月 ?31 ?[日号]$/.test(l))return go({s:'end'});
 const j=Y.js.findIndex(o=>l.startsWith(o.name));if(j>=0)return go({s:'j',n:j});
 for(let n=1;n<=12;n++){const k=month(n).full.findIndex(p=>p.replace(/\*/g,'').toLowerCase().includes(l));if(k>=0)return go({s:'text',n,k})}
 const q=Y.qs.findIndex(o=>o.t.toLowerCase().includes(l)||[o.quote,...o.ps].some(p=>p.replace(/\*/g,'').toLowerCase().includes(l)));if(q>=0)return go({s:'q',n:q+1});
 if(l.length>1)for(let i=0;i<LTS.length;i++){const lk=(LTS[i].ps||[]).findIndex(p=>p.toLowerCase().includes(l));if(lk>=0)return go({s:'gpt',n:lk,...(i?{k:i}:{})})}
 Inp.el.classList.remove('shake');void Inp.el.offsetWidth;Inp.el.classList.add('shake');Inp.gh.textContent='没写到过'}
function submit(){const v=Inp.real.value.trim();if(performance.now()-Snd.ent>60)Snd.key('enter');Inp.press();Inp.sent=true;if(v)run(v);else next();Inp.sent=false}

Inp.real.addEventListener('input',()=>{const v=Inp.real.value;if(cur.s==='end'&&SC._a){edit();return}Inp.user=!!v;Inp.el.classList.remove('sg');Inp.gh.textContent='';if(v)Inp.text(v.replace(/&/g,'&amp;').replace(/</g,'&lt;'));else Inp.text(Inp.sug);fitBig()});
addEventListener('keydown',e=>{/* 看视频的时候，空格是播放和暂停 */if(e.key===' '&&e.keyCode!==229&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&cur&&cur.s==='pic'&&!Inp.real.value){if(e.target.closest&&e.target.closest('.vb button'))return;e.preventDefault();if(!e.repeat&&SC._v&&SC._vb)SC._vb.toggle();return}
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey){grab();if(e.key.length===1||e.key==='Process'||e.key==='Backspace'||e.key==='Enter')Snd.down(e)}if(e.isComposing||e.keyCode===229||e.metaKey||e.ctrlKey||e.altKey||!cur)return;const v=Inp.real.value,act=TL&&TL.progress()<1;
 if(document.activeElement!==Inp.real&&e.key.length===1&&e.key!==' ')Inp.real.focus();
 if(e.key==='Enter'){e.preventDefault();if(e.repeat)return;if(act&&!v&&TL.time()<TL.ready){finish();return}finish();submit()}
 else if(e.key==='Escape'){e.preventDefault();if(v&&cur.s!=='end'){Inp.clear2()}else if(act&&TL.time()<TL.ready)finish();else back()}
 else if(/^Arrow/.test(e.key)){if(v)return;e.preventDefault();arrow(e.key)}
 else if(!v&&cur.s!=='end'&&/^[1-4]$/.test(e.key)){e.preventDefault();SEC[+e.key-1]()}});
Inp.clear2=()=>{Inp.real.value='';Inp.user=false;Inp.text(Inp.sug);Inp.gh.textContent=''};
Inp.el.addEventListener('click',()=>{if(document.activeElement===Inp.real&&!Inp.real.value&&cur.s!=='end'&&Inp._f){}Inp.real.focus()});document.querySelector('#in .e').addEventListener('click',submit);
$('tiles').addEventListener('click',e=>{const t=e.target.closest('.tile');if(!t)return;const n=+t.dataset.m,k=+t.dataset.k;if(cur.s==='months')return go({s:'m',n});if(!month(n).photos[k])return;if(cur.s==='m'||cur.s==='pic'&&cur.k!==k)go({s:'pic',n,k});else if(cur.s==='pic'){if(SC._v)SC._vb.toggle();else go({s:'m',n})}else if(cur.s==='text'){Reel.want=k;go({s:'m',n})}});
/* ─── 滑照片 ─── */
const spot=e=>{const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)/S,y=(e.clientY-b.top)/S;return Pic.box&&x>Pic.box[0]&&x<Pic.box[0]+Pic.box[2]&&y>30&&y<806};
let whl={t:0,a:0,s:0,p:0},drg=null;
const flip=d=>{if(cur.s==='pic'&&SC._st)SC._st(d)};
addEventListener('wheel',e=>{if(e.ctrlKey||!cur||!['m','text','pic'].includes(cur.s)||!spot(e)){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))e.preventDefault();return}e.preventDefault();const u=e.deltaMode===1?18:1,dx=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*u;
 if(cur.s==='pic'){const t=performance.now(),v=Math.abs(dx);if(t-whl.t>140){whl.a=0;whl.s=0}whl.t=t;/* 一次滑动只翻一张，余下的惯性不算 */if(whl.s&&!(t-whl.s>420&&v>whl.p*1.6+10)){whl.p=v;return}whl.p=v;whl.a+=dx;if(Math.abs(whl.a)>36){const d=Math.sign(whl.a);whl.a=0;whl.s=t;flip(d)}return}
 if(Reel.on)Reel.move(Reel.to+dx/S)},{passive:false});
stage.addEventListener('pointerdown',e=>{if(e.button||!cur||!spot(e)||e.target.closest('.btn'))return;if(Reel.on&&Reel.g.max>0||cur.s==='pic')drg={x:e.clientX,o:Reel.to,id:e.pointerId,go:false,h:[]}});
addEventListener('pointermove',e=>{if(!drg)return;const dx=e.clientX-drg.x;if(!drg.go){if(Math.abs(dx)<6)return;drg.go=true;tip();stage.classList.add('drag');drg.x=e.clientX;return}drg.dx=dx;drg.h.push([performance.now(),e.clientX]);if(drg.h.length>6)drg.h.shift();if(cur.s!=='pic'&&Reel.on){Reel.move(drg.o-dx/S);Reel.snap()}});
const drop=()=>{const g=drg;drg=null;stage.classList.remove('drag');if(!g||!g.go)return;noClick=performance.now();if(cur.s==='pic'){if(Math.abs(g.dx||0)>60)flip(g.dx<0?1:-1);return}const a=g.h[0],b=g.h[g.h.length-1];if(Reel.on&&a&&b[0]>a[0]&&performance.now()-b[0]<80)Reel.move(Reel.to-(b[1]-a[1])/(b[0]-a[0])*180/S)};
let noClick=0;addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('blur',drop);
stage.addEventListener('click',e=>{if(performance.now()-noClick<60){noClick=0;e.stopPropagation();e.preventDefault()}},true);
stage.addEventListener('dragstart',e=>e.preventDefault());
Pan.tp.querySelector('.r').addEventListener('click',()=>{if(Pan.tp.querySelector('.r').classList.contains('k'))back()});

/* ─── 停在刻度上：那天写了什么 ─── */
let hotNow=null;
function tip(o){const e=$('tip');if(!o){e.dataset.show='false';hotNow=null;return}e.innerHTML=`${o.m?`<span class="m"${o.t?'':' style="margin:0"'}>${o.m}</span>`:''}${o.t}`;e.classList.toggle('side',!!o.side);e.style.maxWidth=o.mw?o.mw+'px':'';if(o.side)tidy(e);const w=e.offsetWidth,h=e.offsetHeight;gsap.set(e,o.side?{x:o.x-w,y:clamp(o.y-h/2,34,840-h)}:{x:clamp(o.x-w/2,16,W-16-w),y:o.y-h});e.dataset.show='true'}
const MINI={r:[632,856,540,34],pick(px){if(!cur||['home','read','end','plan','gpt'].includes(cur.s)||TL.progress()<1)return null;const o=DAY.find(o=>L.miniPos(o).x>=px-3);if(!o)return null;const n=o.m;return{id:'m'+n,x:L.miniPos(DAY[idx(n,15)]).x,y:850,m:pad(n),t:month(n).dir,go:()=>go({s:'m',n}),mm:n}}};
stage.addEventListener('mousemove',e=>{if(TL&&TL.progress()<1||drg&&drg.go)return;const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)/S,y=(e.clientY-b.top)/S;let g=null,src=null;for(const h of [...HOT,MINI]){const[a,c,w,d]=h.r;if(x>=a&&x<=a+w&&y>=c&&y<=c+d){g=h.pick(x,y);src=h;break}}
 if(!g){if(hotNow){hotNow.src.off&&hotNow.src.off();if(cur.s!=='home')Lines.lift=null;Lines.dirty=true;tip();stage.style.cursor=''}return}if(hotNow&&hotNow.id===g.id)return;tip(g);hotNow={...g,src};stage.style.cursor='pointer';if(cur.s==='home');else if(typeof g.id==='number'){const i=g.id;Lines.lift=D=>D.i===i?8:0}else if(g.mm)Lines.lift=D=>D.m===g.mm?5:0;Lines.dirty=true});
stage.addEventListener('click',e=>{if(hotNow){const g=hotNow.go;stage.style.cursor='';g();grab()}else if(!getSelection().toString()&&!e.target.closest('[tabindex]'))Inp.real.focus({preventScroll:true})});
gsap.ticker.add(()=>tick&&tick());
addEventListener('resize',fit);
/* 照片和大字提前准备好，第一次出现的时候不卡 */
const warm=[];(async()=>{for(const p of Y.months.flatMap(m=>m.photos).filter(Boolean))for(const u of [pic(p.k,1),pic(p.k,2)]){const i=new Image();i.src=u;warm.push(i);try{await i.decode()}catch(e){}}const w=document.createElement('div');w.setAttribute('aria-hidden','true');w.style.cssText='position:fixed;left:0;top:0;opacity:.001;pointer-events:none;white-space:nowrap;z-index:-1';w.innerHTML='<span style="font-size:'+HF+'px;font-weight:230">'+Y.answer+'</span>'+warm.map(i=>`<img src="${i.src}" alt="" style="width:8px;height:8px">`).join('');document.body.appendChild(w);setTimeout(()=>w.remove(),1500)})();
document.fonts.load&&Promise.all(['250 20px MiSans','16px "Departure Mono"'].map(f=>document.fonts.load(f,'年a'))).catch(()=>{}).then(()=>{fit();Inp.put(Inp.geo(FULL));gsap.set(Pan.tp,{...Pan.css(FULL)});gsap.set(Pan.pp,{...Pan.css(LEFT),autoAlpha:0});go(parse(location.hash),{push:false});Inp.real.focus({preventScroll:true})});
