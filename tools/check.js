#!/usr/bin/env node
/* 检查内容填得对不对。用法（在模板的根目录）：node tools/check.js
   会告诉你：哪里还是占位文字、哪里太长会放不下、日期对不对、照片文件在不在 */
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..'),at=f=>path.join(root,f);
const load=(...fs_)=>{const w={document:{title:''}};w.window=w;vm.createContext(w);for(const f of fs_)try{vm.runInContext(fs.readFileSync(at(f),'utf8'),w,{filename:f})}catch(e){console.log(`打不开 ${f}：${e.message}\n${(e.stack||'').split('\n').slice(0,3).join('\n')}`);process.exit(1)}return w};
const W=load('content/content.js','content/photos.js','js/setup.js'),C=W.CONTENT,P=W.PHOTOS||{},Y=W.Y,B=load('tools/placeholder.js').CONTENT;
C.opening=C.opening||{};C.firstMemory=C.firstMemory||{};
const bad=[],warn=[],left=[],len=s=>[...String(s||'').replace(/^>+ ?/,'').replace(/\*/g,'')].reduce((n,c)=>n+(/[\x20-\x7e]/.test(c)?.55:1),0);
const need=(ok,s)=>ok||bad.push(s),max=(s,n,where)=>{if(len(s)>n+.5)warn.push(`${where}：${Math.ceil(len(s))} 字，超过 ${n} 字可能放不下。「${String(s).slice(0,16)}…」`)};
const lines=(s,n,w,where)=>{const a=String(s||'').split('|');if(a.length>n)warn.push(`${where}：最多 ${n} 行，现在 ${a.length} 行`);a.forEach(x=>max(x,w,where))};

/* 还没换掉的占位文字：和原始模板一字不差的，就算没换。模板自带的问题和「继续、减少」这些可以留着 */
const same=new Set(),keepOK=/^(questions\.\d+\.t|next\.items\.\d+\.name|next\.shotsTitle|opening\.again|letters\.\d+\.(file|who|date)|firstMemory\.date|madeOn|readUpto|.*\.who)$/;
const walk=(v,p,f)=>{if(typeof v==='string')f(v,p);else if(v&&typeof v==='object')for(const k in v)walk(v[k],p?p+'.'+k:k,f)};
/* 信里本来就常写的短句，跟占位文字一样也没关系 */
const usual=new Set(['新年快乐。','到时候见。','你好，','12 月 24 日','12 月 31 日']);
walk(B,'',(v,p)=>{if(v&&!keepOK.test(p)&&!usual.has(v))same.add(v)});walk(C,'',(v,p)=>{if(same.has(v)&&!keepOK.test(p))left.push([p,v])});

need(Number.isInteger(C.year),'year 要写成四位数字，不加引号');need(/^[\w.-]+$/.test(C.name||''),'name 只能用英文、数字或拼音');
need((C.months||[]).length===12,`months 要正好 12 个，现在是 ${(C.months||[]).length} 个`);
const md=s=>{const m=String(s).match(/^(\d{1,2})\.(\d{1,2})$/);return!!m&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=Y.DM[m[1]-1]};
need(md(C.readUpto),'readUpto 要写成 12.31 这样');need(md(C.firstMemory.date),'firstMemory.date 不能空，要写成 08.12 这样。只记得大概的话，跟用户商量挑一天');need(C.opening.answer,'opening.answer 不能空，这是全屏最大的那句回答');need(C.firstMemory.big,'firstMemory.big 不能空');
max(C.opening.answer,7,'opening.answer');lines(C.opening.intro,2,34,'opening.intro');lines(C.firstMemory.big,4,14,'firstMemory.big');max(C.firstMemory.note,70,'firstMemory.note');
if(C.firstMemory.photo&&!Y.months[Y.first.m-1].photos.some(p=>p&&(p.k===C.firstMemory.photo||p.src===C.firstMemory.photo)))bad.push(`firstMemory.photo 在 ${Y.first.m} 月的照片里找不到：${C.firstMemory.photo}`);
(C.months||[]).forEach((m,i)=>{const w=`${i+1} 月`;max(m.dir,11,w+' dir');max(m.title,24,w+' title');lines(m.big,3,17,w+' big');(m.tell||[]).forEach(s=>max(s,90,w+' tell'));if((m.tell||[]).length>3)warn.push(w+' tell 最多三段');need((m.full||[]).length,w+' 没有正文 full');if((m.full||[]).length>30)warn.push(w+' 正文超过 30 段，右边的目录线会放不下，请合并一些段落');
 const T=(m.full||[]).join('').replace(/[\s*]/g,'');(m.also||[]).forEach(s=>{if(!T.includes(String(s).replace(/[\s*]/g,'').slice(0,8)))warn.push(`${w} also 里的这句在正文里找不到，点了会跳到第一段：「${s.slice(0,16)}…」`)});
 Object.entries(m.days||{}).forEach(([d,s])=>{if(+d<1||+d>Y.DM[i])bad.push(`${w} days 里没有 ${d} 号这一天`);else if(s&&!(m.full||[]).some(p=>p.replace(/\*/g,'').includes(s)))warn.push(`${w} ${d} 号的那句在正文里找不到，点了不会跳过去`)})});
const wl=(C.words||{}).list||[];need(wl.length===3,'words.list 要正好三个词');wl.forEach(([a,b],i)=>{max(a,5,`第 ${i+1} 个词`);max(b,54,`第 ${i+1} 个词的理由`)});if(C.words&&C.words.fix){max(C.words.fix.before,24,'words.fix.before');max(C.words.fix.after,24,'words.fix.after')}
const Q=C.questions||[],N=C.next||{},L=C.letters||[];if(Q.length>9)bad.push('questions 最多 9 个');Q.forEach((q,i)=>{max(q.t,27,`第 ${i+1} 题 t`);max(q.quote,46,`第 ${i+1} 题 quote`);(q.ps||[]).filter(p=>/^>>/.test(p)).forEach(p=>max(p,11,`第 ${i+1} 题里特别大的那句`))});
if((N.items||[]).length>5)bad.push('next.items 最多 5 条');(N.items||[]).forEach(j=>{max(j.name,3,`next「${j.name}」name`);max(j.line,38,`next「${j.name}」line`)});(N.three||[]).forEach(s=>max(s,4,'next.three'));max(N.wish,64,'next.wish');if((N.shots||[]).length>3)bad.push('next.shots 最多 3 条');(N.shots||[]).forEach(s=>max(s,19,'next.shots'));if((N.opens||[]).length>4)warn.push('next.opens 超过 4 条，要往下滑才看得到');
if(L.length>4)bad.push('letters 最多 4 封');L.forEach(l=>need(l.who&&(l.ps||[]).length,`信「${l.who||l.file}」缺 who 或正文`));max((C.ending||{}).note,75,'ending.note');
let np=0;Object.entries(P).forEach(([n,m])=>(m.list||[]).forEach(p=>{np++;for(const f of [`img/${p.k}.jpg`,`img/m/${p.k}.jpg`,`img/s/${p.k}.jpg`,p.v].filter(Boolean))if(!fs.existsSync(at(f)))bad.push(`${n} 月缺文件 ${f}，重新运行 python3 tools/photos.py`);if(!p.date)warn.push(`${n} 月 ${p.src||p.k} 没有日期`);else if(!md(p.date)&&!/^\d{4}\.\d\d\.\d\d$/.test(p.date))bad.push(`${n} 月 ${p.src||p.k} 的日期写法不对：${p.date}`)}));

const show=(t,a,n=40)=>{if(a.length){console.log(`\n${t}（${a.length}）`);a.slice(0,n).forEach(x=>console.log('  '+x));if(a.length>n)console.log(`  还有 ${a.length-n} 处`)}};
console.log(`${Y.year} 年：${Y.yearChars} 字，写到 ${Y.months.reduce((a,m)=>a+Object.keys(m.days).length,0)} 天，${np} 张照片和视频，${Q.length} 个问题，${L.length} 封信`);
show('必须改，不然会出错',bad);show('建议看一下',warn);show('还是占位文字',left.map(([p,v])=>`${p}　${v.replace(/\n/g,' ').slice(0,24)}`),20);
if(!bad.length&&!warn.length&&!left.length)console.log('\n都填好了，可以打开 index.html 看了。');process.exit(bad.length?1:0);
