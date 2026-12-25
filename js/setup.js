/* 把 content/content.js（文字）和 content/photos.js（照片）整理成动画要用的样子。
   字数、写到过哪几天、目录预览用哪几张，都在这里自动算，不用手填 */
window.Y=(()=>{
 const esc=v=>typeof v==='string'?v.replace(/</g,'&lt;'):Array.isArray(v)?v.map(esc):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,esc(x)])):v;
 const C=esc(window.CONTENT),P=window.PHOTOS||{},year=+C.year,leap=year%4===0&&year%100!==0||year%400===0;
 const DM=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31],pad=n=>String(n).padStart(2,'0');
 const plain=s=>s.replace(/^>+ ?/,'').replace(/\*/g,''),count=a=>[].concat(a).map(s=>plain(s).replace(/\s/g,'').length).reduce((x,y)=>x+y,0);
 const sents=p=>(plain(p).match(/[^。！？]+(?:[。！？]+[」』”’）]*|$)/g)||[]).map(s=>s.trim()).filter(Boolean);
 const md2=s=>{const m=String(s||'').match(/^(\d{1,2})\.(\d{1,2})$/);return m?[+m[1],+m[2]]:null};

 /* 正文里写了「几号」的句子，就是那一天的话。「3 号线」「2 号楼」不算，写了别的月份也不算 */
 const findDays=(full,n)=>{const got={},best={};full.flatMap(sents).forEach(s=>{if(/去年|前年/.test(s))return;const re=/(?:(\d{1,2}) ?月 ?)?(?<![\d.])(\d{1,2})((?:[、和] ?\d{1,2})*) ?(?:号|日)(?![线楼店厅馆院位码门机])/g;let m;
  while(m=re.exec(s)){if(m[1]&&+m[1]!==n)continue;[m[2],...(m[3].match(/\d+/g)||[])].map(Number).forEach(d=>{if(d<1||d>DM[n-1])return;const head=m.index===0;if(!got[d]||head&&!best[d]){got[d]=s;best[d]=head}})}
  if(n===1&&/元旦/.test(s)&&!got[1])got[1]=s});return got};

 /* 还没放照片：先用色块占着位置，看得出排版。放进第一张真照片以后，色块全部消失 */
 const real=Object.values(P).some(m=>m&&m.list&&m.list.length),demo={};
 const N=[7,4,14,6,9,5,12,8,4,16,6,5],HUE=[18,352,34,66,12,84,42,24,74,8,36,350],RATIO=[[4,3],[3,4],[3,4],[1,1],[4,3],[3,4],[16,9]];
 const hex=(h,s,l)=>{const f=k=>{k=(k+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return('#'+f(0)+f(8)+f(4)).toUpperCase()};
 const tones=n=>[0,1,2,3,4,5].map(i=>hex((HUE[n-1]+[0,14,-10,26,6,-18][i]+360)%360,[.26,.2,.36,.14,.22,.12][i],[.66,.77,.56,.84,.72,.6][i]));
 const demoList=(n,days)=>{const T=tones(n),D=Object.keys(days).map(Number),c=N[n-1];return[...Array(c)].map((_,i)=>D.length?D[Math.floor(i*D.length/c)]:1+Math.floor(i*DM[n-1]/c)).sort((a,b)=>a-b).map((d,i)=>{const[w,h]=RATIO[(i*3+n)%7],k=`demo-${n}-${i}`,W=w*300,H=h*300,z=Math.min(W,H)/12;
  demo[k]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${T[i%6]}"/><g transform="translate(${W/2-z} ${H/2-z})" fill="#FEFEFE" opacity=".55"><path d="M0 0h${2*z}v${2*z}h-${2*z}zM${z*.2} ${z*.2}v${z*1.6}h${z*1.6}v-${z*1.6}z" fill-rule="evenodd"/><path d="M${z*.4} ${z*1.6}v-${z*.4}h${z*.2}v-${z*.2}h${z*.2}v-${z*.2}h${z*.2}v${z*.2}h${z*.2}v${z*.2}h${z*.2}v-${z*.2}h${z*.2}v${z*.2}h${z*.2}v${z*.4}z"/></g></svg>`);
  return{k,w:W,h:H,date:`${pad(n)}.${pad(d)}`,pos:'50% 50%',...(n===1&&i===0?{notes:[[.36,.36,.08,.16,'照片上也可以贴一句话。'],[.64,.62,.58,.8,'指着某个细节说。']]}:{})}})};

 const months=[...Array(12)].map((_,i)=>{const n=i+1,m=(C.months||[])[i]||{},full=(m.full||[]).filter(Boolean),days=findDays(full,n);
  Object.entries(m.days||{}).forEach(([d,s])=>{if(s)days[d]=s;else delete days[d]});
  const src=real?(P[n]||{}):{list:demoList(n,days),pal:tones(n)},list=(src.list||[]).map(p=>({pos:'50% 50%',date:'',...p})),photos=[...list];while(photos.length<4)photos.push(null);
  const used=new Set(list.map(p=>md2(p.date)).filter(a=>a&&a[0]===n).map(a=>a[1])),rest=Object.keys(days).map(Number).filter(d=>!used.has(d)),miss=photos.length-list.length,empty=rest.length<=miss?rest:[...Array(miss)].map((_,j)=>rest[Math.floor(j*rest.length/miss)]);
  const flag=list.map((p,j)=>p.cover?j:-1).filter(j=>j>=0),cover=flag.length?flag.slice(0,6):list.length>6?[...Array(6)].map((_,j)=>Math.round(j*(list.length-1)/5)):null;
  const where=s=>{const k=plain(s).replace(/\s/g,'');for(let L=Math.min(k.length,24);L>5;L--){const j=full.findIndex(p=>plain(p).replace(/\s/g,'').includes(k.slice(0,L)));if(j>=0)return j}return 0};
  const lead=full.map(p=>(p.match(/^\*\*(.+?)\*\*/)||[])[1]).filter(Boolean),dir=m.dir||`${n} 月`;
  return{n:pad(n),dir,title:m.title||dir,big:m.big||dir,tell:m.tell&&m.tell.length?m.tell:[''],also:(m.also||lead).map(s=>[s,where(s)]),full:full.length?full:['这个月还没写。'],chars:count(full),days,pal:src.pal||[],photos,empty,tie:m.tie,...(cover?{cover}:{})}});

 const sec=s=>({h:s.h||'',ps:s.ps||[],voices:s.voices||[]}),vt=v=>(v||[]).map(x=>(x.title||'')+(x.text||''));
 const qs=(C.questions||[]).slice(0,9).map(q=>({t:q.t,quote:q.quote||'',ps:q.ps||[],voices:q.voices||[],chars:count([...(q.ps||[]),...vt(q.voices)])}));
 const nx=C.next||{},js=(nx.items||[]).slice(0,5).map(j=>({name:j.name,line:j.line||'',secs:(j.secs||[]).map(sec)}));
 const letters=(C.letters||[]).slice(0,4).map((l,i)=>({file:l.file||`letter-${i+1}.md`,who:l.who,date:l.date||'',ps:(l.ps||[]).filter(Boolean),chars:count(l.ps||[]),grass:l.grass??i===0}));
 const op=C.opening||{},fm=C.firstMemory||{},fd=md2(fm.date)||[1,1],fl=months[fd[0]-1].photos;
 const byKey=fl.findIndex(p=>p&&fm.photo&&(p.k===fm.photo||p.src===fm.photo)),K=byKey>=0?byKey:fl.findIndex(p=>p&&p.date===`${pad(fd[0])}.${pad(fd[1])}`);
 const upto=md2(C.readUpto)||[12,31];document.title=String(year);
 return{year,DM,demo,months,qs,js,letters,upto,name:C.name||'me',display:C.displayName||'我',made:C.madeOn||`${year}.12.31`,home:`~/${C.name||'me'}/${year}`,
  answer:op.answer||'还没想好。',intro:op.intro||'',again:op.again||'我还是那句，',
  first:{m:fd[0],d:fd[1],k:K,place:fm.place||'',big:fm.big||'',note:fm.note||''},
  words:C.words||{list:[]},plan:{three:nx.three||[],wish:nx.wish||'',shotsTitle:nx.shotsTitle||'',shots:nx.shots||[],opens:nx.opens||[],opensNote:nx.opensNote||''},end:C.ending||{},
  yearChars:months.reduce((a,m)=>a+m.chars,0)+qs.reduce((a,q)=>a+q.chars,0)+js.reduce((a,j)=>a+count(j.secs.flatMap(s=>[s.h,...s.ps,...vt(s.voices)])),0),maxChars:Math.max(1,...months.map(m=>m.chars))};
})();
