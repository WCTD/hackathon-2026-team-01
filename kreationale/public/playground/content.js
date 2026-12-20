/* Math Playground: curriculum content. Six worlds, K to calculus.
   Each level: learn text, a worked example, an optional explorer tool, and a question generator g(rand, hard). */
(typeof window!=='undefined'?window:globalThis).MP=(()=>{
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuf=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function mk(a,r,sp,lo=-1e9){const s=new Set([a]);let g=0;while(s.size<4&&g++<300){const o=a+ri(r,-sp,sp);if(o>=lo)s.add(o)}let k=1;while(s.size<4)s.add(a+sp+k++);return shuf([...s],r)}
function mkS(a,w,r){const s=[a];for(const x of shuf(w.slice(),r)){if(!s.includes(x))s.push(x);if(s.length===4)break}return shuf(s,r)}
const MC=(p,a,o,x={})=>({p,a,o,...x});
const IN=(p,a,x={})=>({p,a,input:true,...x});
const QQ=inp=>inp?(p,a,o,x)=>IN(p,a,x):MC;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fr=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;return d===1?String(n):`${n}/${d}`};
const neg=n=>n<0?'−'+Math.abs(n):String(n);
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';const sup=n=>String(n).split('').map(c=>SUP[+c]).join('');
const money=x=>'$'+x.toFixed(2);
const NAMES=['Mia','Leo','Ava','Kai','Zoe','Sam','Noah','Lily','Omar','Ivy'];
function poly(t){let s='';t.forEach(([c,n],i)=>{if(!c)return;const sg=c<0?' − ':(s?' + ':''),a=Math.abs(c);const co=(a===1&&n>0)?'':String(a);s+=(s?sg:(c<0?'−':''))+co+(n>1?'x'+sup(n):n===1?'x':'')});return s||'0'}

/* ---------- art ---------- */
const INK='#13213c';
function bubbles(r,n){let c='';for(let i=0;i<n;i++){const x=26+(i%7)*41+ri(r,-5,5),y=24+Math.floor(i/7)*31+ri(r,-3,3);c+=`<circle cx="${x}" cy="${y}" r="12" fill="${i%3?'#9fd3f3':'#6aa8ff'}" stroke="${INK}" stroke-width="2"/><circle cx="${x-4}" cy="${y-4}" r="3" fill="#fff"/>`}return`<svg viewBox="0 0 300 140">${c}</svg>`}
function blocks(t,o){let s='',x=10;for(let i=0;i<t;i++){s+=`<rect x="${x}" y="10" width="14" height="120" rx="2" fill="#3d8bea" stroke="${INK}" stroke-width="2"/>`;for(let j=1;j<10;j++)s+=`<path d="M${x} ${10+j*12}h14" stroke="${INK}"/>`;x+=20}x+=10;for(let i=0;i<o;i++)s+=`<rect x="${x+(i%3)*17}" y="${82+Math.floor(i/3)*17}" width="14" height="14" rx="2" fill="#f7c45c" stroke="${INK}" stroke-width="2"/>`;return`<svg viewBox="0 0 ${Math.max(160,x+60)} 140">${s}</svg>`}
function clock(h,m){let s=`<circle cx="80" cy="80" r="70" fill="#fff" stroke="${INK}" stroke-width="5"/>`;for(let i=1;i<=12;i++){const a=i*Math.PI/6;s+=`<text x="${80+55*Math.sin(a)}" y="${86-55*Math.cos(a)}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${i}</text>`}
  const ha=((h%12)+m/60)*Math.PI/6,ma=m*Math.PI/30;s+=`<path d="M80 80L${80+34*Math.sin(ha)} ${80-34*Math.cos(ha)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M80 80L${80+52*Math.sin(ma)} ${80-52*Math.cos(ma)}" stroke="#3d8bea" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="80" r="5" fill="${INK}"/>`;return`<svg viewBox="0 0 160 160" style="max-width:200px">${s}</svg>`}
const COIN={1:['#c97b45',15,'1¢'],5:['#b9c0c8',18,'5¢'],10:['#d5dbe2',14,'10¢'],25:['#c7ced6',21,'25¢']};
function coins(list){let x=10,s='';list.forEach(v=>{const[c,rr,l]=COIN[v];s+=`<circle cx="${x+rr}" cy="40" r="${rr}" fill="${c}" stroke="${INK}" stroke-width="2"/><text x="${x+rr}" y="45" text-anchor="middle" font-size="${rr>16?12:10}" font-weight="800" fill="${INK}">${l}</text>`;x+=rr*2+8});return`<svg viewBox="0 0 ${x+4} 80">${s}</svg>`}
function ruler(s,len){const u=18,x0=15;let t='';for(let i=0;i<=15;i++)t+=`<path d="M${x0+i*u} 74v${i%5?10:16}" stroke="#8a5a00" stroke-width="2"/>${i%5?'':`<text x="${x0+i*u}" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="#8a5a00">${i}</text>`}`;
  const a=x0+s*u,b=x0+(s+len)*u;return`<svg viewBox="0 0 300 120"><rect x="6" y="70" width="288" height="42" rx="6" fill="#f7c45c" stroke="#c88a0a" stroke-width="2"/>${t}<rect x="${a}" y="38" width="${b-a-14}" height="18" fill="#3d8bea" stroke="${INK}" stroke-width="2"/><path d="M${b-14} 38 ${b} 47 ${b-14} 56Z" fill="#f2d3a4" stroke="${INK}" stroke-width="2"/><rect x="${a}" y="38" width="8" height="18" fill="#ef5a4c" stroke="${INK}" stroke-width="2"/></svg>`}
const SH=[['triangle',3],['square',4],['pentagon',5],['hexagon',6],['octagon',8],['circle',0]];
function poly2d(s){if(!s)return'<circle cx="150" cy="75" r="60"/>';const rot=s===4?-Math.PI/4:-Math.PI/2;return`<polygon points="${Array.from({length:s},(_,i)=>{const a=rot+2*Math.PI*i/s;return(150+64*Math.cos(a)).toFixed(1)+','+(78+64*Math.sin(a)).toFixed(1)}).join(' ')}"/>`}
const shapeArt=s=>`<svg viewBox="0 0 300 150"><g fill="#f7c45c" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${poly2d(s)}</g></svg>`;
const S3={cube:'<path d="M110 50h70v70h-70z" fill="#6aa8ff"/><path d="M110 50l30-25h70l-30 25z" fill="#a9cdf7"/><path d="M180 50l30-25v70l-30 25z" fill="#3d8bea"/>',
 sphere:'<circle cx="150" cy="75" r="55" fill="#6aa8ff"/><ellipse cx="150" cy="75" rx="55" ry="16" fill="none" stroke-dasharray="6 5"/><circle cx="130" cy="55" r="12" fill="#fff" stroke="none" opacity=".5"/>',
 cylinder:'<path d="M105 35v80a45 14 0 0 0 90 0V35" fill="#6aa8ff"/><ellipse cx="150" cy="35" rx="45" ry="14" fill="#a9cdf7"/>',
 cone:'<path d="M150 15 100 115a50 15 0 0 0 100 0z" fill="#6aa8ff"/><ellipse cx="150" cy="115" rx="50" ry="15" fill="none" stroke-dasharray="6 5"/>',
 pyramid:'<path d="M150 15 95 105l55 25z" fill="#6aa8ff"/><path d="M150 15l55 90-55 25z" fill="#3d8bea"/>'};
const shape3=k=>`<svg viewBox="0 0 300 150"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${S3[k]}</g></svg>`;
function rectArt(w,h,unit='cm'){const c=Math.min(24,250/w,110/h),X=150-w*c/2,Y=70-h*c/2;let g='';for(let i=1;i<w;i++)g+=`<path d="M${X+i*c} ${Y}v${h*c}"/>`;for(let j=1;j<h;j++)g+=`<path d="M${X} ${Y+j*c}h${w*c}"/>`;
  return`<svg viewBox="0 0 300 150"><rect x="${X}" y="${Y}" width="${w*c}" height="${h*c}" fill="#d6edfb" stroke="${INK}" stroke-width="3"/><g stroke="#3d8bea" opacity=".6">${g}</g><text x="150" y="${Y+h*c+20}" text-anchor="middle" font-weight="800" font-size="15" fill="currentColor">${w} ${unit}</text><text x="${X-10}" y="75" text-anchor="end" font-weight="800" font-size="15" fill="currentColor">${h} ${unit}</text></svg>`}
function boxArt(l,w,h){return`<svg viewBox="0 0 300 160"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M80 60h120v80H80z" fill="#6aa8ff"/><path d="M80 60l40-35h120l-40 35z" fill="#a9cdf7"/><path d="M200 60l40-35v80l-40 35z" fill="#3d8bea"/></g><g font-weight="800" font-size="15" fill="currentColor"><text x="140" y="158" text-anchor="middle">${l} cm</text><text x="240" y="130">${w} cm</text><text x="72" y="105" text-anchor="end">${h} cm</text></g></svg>`}
function pizza(n,d,sz=150){const c=sz/2,r=sz/2-10;let g='';for(let i=0;i<d;i++){const a0=-Math.PI/2+2*Math.PI*i/d,a1=a0+2*Math.PI/d;const p=d===1?`M${c-r} ${c}A${r} ${r} 0 1 1 ${c+r} ${c}A${r} ${r} 0 1 1 ${c-r} ${c}Z`:`M${c} ${c}L${(c+r*Math.cos(a0)).toFixed(1)} ${(c+r*Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(c+r*Math.cos(a1)).toFixed(1)} ${(c+r*Math.sin(a1)).toFixed(1)}Z`;g+=`<path d="${p}" fill="${i<n?'#f7c45c':'#f2f5fa'}" stroke="${INK}" stroke-width="2.5"/>`}
  return`<svg viewBox="0 0 ${sz} ${sz}" style="max-width:170px"><circle cx="${c}" cy="${c}" r="${r+6}" fill="#e8a54b" stroke="${INK}" stroke-width="3"/>${g}</svg>`}
function numLine(a,b,m){const W=300,X=v=>20+(v-a)/(b-a)*(W-40);let s=`<path d="M10 50h${W-20}" stroke="currentColor" stroke-width="3"/>`;for(let v=a;v<=b;v++)s+=`<path d="M${X(v)} 42v16" stroke="currentColor" stroke-width="${v===0?3:1.5}"/>${(b-a<=12||v%2===0)?`<text x="${X(v)}" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${neg(v)}</text>`:''}`;if(m!=null)s+=`<circle cx="${X(m)}" cy="50" r="8" fill="#ef5a4c" stroke="${INK}" stroke-width="2"/>`;return`<svg viewBox="0 0 ${W} 90">${s}</svg>`}
function rightTri(a,b,c){return`<svg viewBox="0 0 300 170"><path d="M60 140h180V30z" fill="#d6edfb" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M222 140v-18h18" fill="none" stroke="${INK}" stroke-width="2"/><g font-weight="800" font-size="16" fill="currentColor"><text x="150" y="162" text-anchor="middle">${a}</text><text x="250" y="90">${b}</text><text x="130" y="76" text-anchor="end">${c}</text></g></svg>`}
function triAngles(A,B,C){return`<svg viewBox="0 0 300 160"><path d="M40 140h220L120 25z" fill="#d6edfb" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g font-weight="800" font-size="16" fill="currentColor"><text x="62" y="132">${A}</text><text x="210" y="132">${B}</text><text x="112" y="62">${C}</text></g></svg>`}
function miniChart(a,b,known){let s='';const c=11;for(let i=1;i<=12;i++)for(let j=1;j<=12;j++){const hit=i===a&&j===b,ln=i===a||j===b;s+=`<rect x="${20+(j-1)*c}" y="${20+(i-1)*c}" width="${c-1}" height="${c-1}" rx="2" fill="${hit?'#ef5a4c':ln?'#f7c45c':known&&known[i+'x'+j]?'#9fd3f3':'var(--soft)'}"/>`}
  for(let i=1;i<=12;i++)s+=`<text x="${14}" y="${28+(i-1)*c}" font-size="7" text-anchor="middle" fill="currentColor" font-weight="${i===a?800:400}">${i}</text><text x="${25+(i-1)*c}" y="15" font-size="7" text-anchor="middle" fill="currentColor" font-weight="${i===b?800:400}">${i}</text>`;
  return`<svg viewBox="0 0 160 160" style="max-width:190px">${s}</svg>`}
/* a function plot on a grid; o = {fns:[{f,c}], xr, yr, step, pts:[[x,y,label]], shade:{f,a,b}, rects:{f,a,b,n}, lines:[[x1,y1,x2,y2,c]]} */
/* guided graph steps: never state the final answer, ask questions that lead to it */
const nf=v=>neg(+(+v).toFixed(2));
const PT=(mark,v,fn,f,m,rule)=>[{k:'drag',t:`Drag the dot to ${v} = ${nf(mark)}, the point in the question.`},
 {k:'mc',t:'Look at the green tangent line touching the curve there. Reading left to right, which way is it going?',o:['Uphill ↗','Downhill ↘','Flat →'],a:m>0?0:m<0?1:2,hint:'Imagine walking along the line from left to right. Are you climbing or going down?',ok:m?'Yes! So the slope will be '+(m>0?'positive.':'negative.'):'Yes! A flat line has slope 0.'},
 ...(m?[{k:'num',t:`The dashed triangle steps 1 to the right (the run). How far does the tangent go ${m>0?'up':'down'} in that step (the rise)? Count the grid squares.`,a:Math.abs(m),abs:1,tol:Math.max(.6,Math.abs(m)*.15),hint:`The dot is at height ${nf(f)}. Find the height of the green line one step to the right, then take the difference.`,no:'Not quite. Count again from the dot to the corner of the triangle.',ok:`Good counting! Rise ÷ run is the slope, and the run is 1.`}]:[])].map((z,i)=>i?z:{...z,at:mark});
const PK=(v,fn,shape,eqz,at)=>[{k:'mc',t:`Look at the curve from left to right. What does ${fn}(${v}) do?`,o:['Keeps going up','Goes up, then comes down','Keeps going down'],a:1,hint:'Follow the blue curve with your finger.',ok:`Right, it's a hill. ${shape}`},
 {k:'flat',t:'Drag the dot to the very top of the hill.',hint:'Watch the green tangent line: at the top it lies perfectly flat.'},
 {k:'mc',t:`What is the slope ${fn}′(${v}) at the top?`,o:['Positive','0','Negative'],a:1,hint:'Is the tangent line at the top going uphill, downhill or neither?',ok:`Yes! At the top the slope is 0. That's the trick: set ${fn}′(${v}) = 0.`},
 {k:'num',t:`${eqz} What ${v} makes it 0?`,a:at,hint:'Move the number term to the other side, then divide.',no:'Not yet. Check your algebra, or look at where the dot was at the top.'}];
/* walkthrough after a wrong answer: detailed steps, each moves the graph */
const WPT=(mark,v,fn,f,m,rule,calc)=>[
 {x:mark,d:0,t:`**Find the point.** Slide to ${v} = ${nf(mark)}. The dot sits on the curve at height ${fn}(${nf(mark)}) = ${nf(f)}.`},
 {x:mark,t:`**Look at the tangent.** The ${m>0?'green':m<0?'red':'yellow'} line just touches the curve at the dot. Reading left to right it goes **${m>0?'uphill':m<0?'downhill':'flat'}**, so the slope is ${m>0?'positive':m<0?'negative':'0'}.`},
 {x:mark,t:`**Rise over run.** Follow the dashed triangle: 1 step right (run = 1), and the tangent goes ${m>=0?'up':'down'} ${nf(Math.abs(m))} (rise = ${nf(m)}).`,calc:`slope = rise ÷ run = ${nf(m)} ÷ 1 = ${nf(m)}`},
 {x:mark,d:1,t:`**Check with the rule.** The orange graph is ${fn}′(${v}) = ${rule}. It shows the slope at every point. The orange dot is at height ${nf(m)}, the same as our slope.`,calc:calc},
 {x:mark+(mark>0?-1.5:1.5),d:1,t:`**See the pattern.** Move the dot yourself: wherever the blue curve is steeper, the orange dot is higher (or lower, when it goes downhill).`}];
const WPK=(v,fn,peak,eq,solve,plug)=>[
 {x:peak*.3,d:0,t:`**Picture it.** The curve rises, reaches a top, then falls. We want the very top.`},
 {x:peak,t:`**At the top the tangent is flat.** Its slope is 0, so the derivative is 0 there.`,calc:`${eq} = 0`},
 {x:peak,d:1,t:`**Solve for ${v}.** The orange ${fn}′ graph crosses 0 exactly below the top.`,calc:solve},
 ...(plug?[{x:peak,d:1,t:`**Put it back in.** Use the ${v} you found in the original formula.`,calc:plug}]:[])];
const RG=(v,o)=>({f:t=>-5*t*t+v*t,df:t=>-10*t+v,eq:`h(t) = −5t² + ${v}t`,deq:`h′(t) = −10t + ${v}`,v:'t',fn:'h',unit:'m/s',xr:[0,v/5],x0:v/20,...o});
function plot(o){const W=360,H=240,[x0,x1]=o.xr||[-6,6],[y0,y1]=o.yr||[-6,6],st=o.step||1;const X=x=>(x-x0)/(x1-x0)*W,Y=y=>H-(y-y0)/(y1-y0)*H;let s='';
  for(let x=Math.ceil(x0/st)*st;x<=x1+1e-9;x+=st)s+=`<path d="M${X(x).toFixed(1)} 0V${H}" stroke="var(--line)"/>`;
  const ys=o.ystep||st;for(let y=Math.ceil(y0/ys)*ys;y<=y1+1e-9;y+=ys)s+=`<path d="M0 ${Y(y).toFixed(1)}H${W}" stroke="var(--line)"/>`;
  if(x0<=0&&x1>=0)s+=`<path d="M${X(0)} 0V${H}" stroke="var(--mut)" stroke-width="1.5"/>`;if(y0<=0&&y1>=0)s+=`<path d="M0 ${Y(0)}H${W}" stroke="var(--mut)" stroke-width="1.5"/>`;
  const lab=o.lab||st*2;for(let x=Math.ceil(x0/lab)*lab;x<x1-1e-9;x+=lab)if(Math.abs(x)>1e-9&&x>x0+1e-9)s+=`<text x="${X(x)}" y="${Math.min(H-4,Math.max(12,Y(0)+14))}" font-size="11" text-anchor="middle" fill="var(--mut)">${neg(+x.toFixed(2))}</text>`;
  const yl=o.ylab||(o.ystep?o.ystep*2:lab);for(let y=Math.ceil(y0/yl)*yl;y<y1-1e-9;y+=yl)if(Math.abs(y)>1e-9&&y>y0+1e-9)s+=`<text x="${Math.min(W-14,Math.max(14,X(0)-8))}" y="${Y(y)+4}" font-size="11" text-anchor="end" fill="var(--mut)">${neg(+y.toFixed(2))}</text>`;
  if(o.rects){const{f,a,b,n}=o.rects,w=(b-a)/n;for(let i=0;i<n;i++){const x=a+i*w,h=f(x+w/2);s+=`<rect x="${X(x)}" y="${Math.min(Y(h),Y(0))}" width="${X(x+w)-X(x)}" height="${Math.abs(Y(h)-Y(0))}" fill="var(--acc)" fill-opacity=".35" stroke="var(--acc)"/>`}}
  if(o.shade){const{f,a,b}=o.shade;let p=`M${X(a)} ${Y(0)}`;for(let i=0;i<=60;i++){const x=a+(b-a)*i/60;p+=`L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`}s+=`<path d="${p}L${X(b)} ${Y(0)}Z" fill="var(--blue)" fill-opacity=".25"/>`}
  (o.lines||[]).forEach(([a,b,c,d,col])=>s+=`<path d="M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}" stroke="${col||'var(--bad)'}" stroke-width="2.5" stroke-dasharray="6 4"/>`);
  (o.fns||[]).forEach(({f,c})=>{let p='',on=false;for(let i=0;i<=240;i++){const x=x0+(x1-x0)*i/240,y=f(x);if(!isFinite(y)||y<y0-50||y>y1+50){on=false;continue}p+=(on?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);on=true}s+=`<path d="${p}" fill="none" stroke="${c||'var(--blue)'}" stroke-width="3"/>`});
  (o.pts||[]).forEach(([x,y,l])=>s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="var(--bad)" stroke="var(--card)" stroke-width="2"/>${l?`<text x="${X(x)+8}" y="${Y(y)-8}" font-size="13" font-weight="800" fill="currentColor" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${l}</text>`:''}`);
  return`<svg viewBox="0 0 ${W} ${H}" class="plot">${s}</svg>`}

/* ---------- WORLD 1: Shallow Reef, K to 2nd grade ---------- */
/* ---------- Mix-and-match questions: shared engine ----------
   Every level has a list of templates (r,h)=>question. Names, objects, contexts and numbers are mixed at random,
   so a practice session almost never repeats a question. h is true for the hard variant (bigger numbers, an extra
   step or a typed answer). mix(T,H) returns the level's generator: it picks one template per question and, in a
   practice session (ss), avoids repeating a template until all have been used. When H is given, hard questions
   only come from the templates whose index is in H. */
const PEOPLE=['Mia','Leo','Ava','Kai','Zoe','Sam','Noah','Lily','Omar','Ivy','Ben','Nora','Eli','Tara','Jin','Maya','Ravi','Sofia','Theo','Amara','Diego','Hana','Jack','Lena','Marcus','Priya','Finn','Yara','Owen','Elena'];
const comma=n=>n.toLocaleString('en-US');
const rs=(x,y)=>{const g=gcd(x,y)||1;return`${x/g} : ${y/g}`};
/* a number for use as the second operand in an explanation: negatives get brackets */
const pn=n=>n<0?`(${neg(n)})`:String(n);
/* four numeric options: the answer, wrong-method answers wr, then nearby numbers */
const near=(v,wr,r,lo=-1e9)=>{const s=[v];for(const x of shuf(wr.filter(z=>Number.isFinite(z)&&z>=lo),r)){if(!s.includes(x))s.push(x);if(s.length===4)break}let k=1;while(s.length<4){for(const x of[v+k,v-k])if(s.length<4&&x>=lo&&!s.includes(x))s.push(x);k++}return shuf(s,r)};
function mix(T,H){return(r,h,F,ss)=>{const ok=T.map((_,k)=>k).filter(k=>!h||!H||H.includes(k));let i;
  if(ss){const u=ss.tu||(ss.tu=[]);let free=ok.filter(k=>!u.includes(k));if(!free.length){u.length=0;free=ok}i=pick(r,free);u.push(i)}else i=pick(r,ok);
  return T[i](r,!!h)}}
const QT={};

/* ---------- Shallow Reef: mix-and-match questions (ages 5 to 8) ----------
   Short sentences and small numbers. Where the game would draw a picture from the numbers in the question
   but the picture would not match the question, a template sets art:'' to turn the picture off. */
const SEA=['shells','starfish','pebbles','crabs','fish','seahorses','stars','turtles'];
const EMO=['🐠','🐙','🦀','🐚','⭐','🐢','🐬','🦑'];
/* groups of dots with + between them, for adding up to three small numbers */
const dotsArt=g=>{let x=12,s='';g.forEach((n,i)=>{if(i){s+=`<text x="${x+8}" y="86" font-size="28" font-weight="800" fill="${INK}" text-anchor="middle">+</text>`;x+=30}const cols=Math.min(5,n);for(let k=0;k<n;k++)s+=`<circle cx="${x+6+(k%5)*17}" cy="${58+Math.floor(k/5)*20}" r="7" fill="${i%2?'#f7c45c':'#6aa8ff'}" stroke="${INK}" stroke-width="2"/>`;x+=cols*17+10});return`<svg viewBox="0 0 ${Math.max(300,x+6)} 150">${s}</svg>`};
const aOrAn=w=>/^[aeiou]/i.test(w)?'an':'a';

/* ---- Counting to 120 ---- */
QT.count=[
 (r,h)=>{const n=ri(r,h?14:4,h?28:20);return MC('How many bubbles can you count?',n,mk(n,r,3,1),{art:bubbles(r,n),ex:'Touch each bubble once as you count, row by row.'})},
 (r,h)=>{const n=ri(r,h?90:10,h?119:99);return MC(`What number comes right after ${n}?`,n+1,mk(n+1,r,3,1),{ex:`Counting on from ${n}, the next number is ${n+1}.`})},
 (r,h)=>{const s=pick(r,h?[5,10]:[2,5,10]),st=s*ri(r,1,8),sq=[0,1,2,3].map(i=>st+i*s);return MC(`Skip count by ${s}s. What comes next?`,st+4*s,mk(st+4*s,r,s,1),{big:sq.join(', ')+', ?',ex:`Add ${s} each time: ${sq[3]} + ${s} = ${st+4*s}.`})},
 (r,h)=>{const n=ri(r,h?21:2,h?120:30);return MC(`What number comes right before ${n}?`,n-1,mk(n-1,r,3,0),{ex:`Count back one from ${n}: ${n-1}.`})},
 (r,h)=>{const n=ri(r,h?21:2,h?118:29);return MC(`What number is between ${n-1} and ${n+1}?`,n,mk(n,r,3,0),{ex:`${n-1}, ${n}, ${n+1}. The number in the middle is ${n}.`})},
 (r,h)=>{if(h){const s=pick(r,[2,5,10]),st=s*ri(r,1,10);return MC('Count back. What comes next?',st,mk(st,r,s,0),{big:`${st+3*s}, ${st+2*s}, ${st+s}, ?`,ex:`Take away ${s} each time: ${st+s} − ${s} = ${st}.`})}const n=ri(r,1,25);return MC('Count back. What comes next?',n,mk(n,r,3,0),{big:`${n+3}, ${n+2}, ${n+1}, ?`,ex:`Count back one each time: ${n+1}, then ${n}.`})},
 (r,h)=>{const s=pick(r,h?[5,10,2]:[2,5,10]),st=s*ri(r,1,6),i=ri(r,1,3),sq=[0,1,2,3,4].map(j=>st+j*s),miss=sq[i];return MC('What number is missing?',miss,mk(miss,r,s,0),{big:sq.map((v,j)=>j===i?'?':v).join(', '),ex:`The numbers go up by ${s} each time. ${sq[i-1]} + ${s} = ${miss}.`})},
 (r,h)=>{const big=r()<.5,s=new Set();while(s.size<3)s.add(ri(r,h?20:1,h?120:30));const v=[...s],a=big?Math.max(...v):Math.min(...v);return MC(`Which number is the ${big?'biggest':'smallest'}?`,a,shuf(v.slice(),r),{ex:`${a} is the ${big?'biggest':'smallest'} number.`})},
 (r,h)=>{const s=h?pick(r,[5,10]):1,a=ri(r,1,h?60:20),ok=[0,1,2,3].map(i=>a+i*s),W=[[ok[0],ok[2],ok[1],ok[3]],ok.slice().reverse(),[ok[0],ok[1],ok[3],ok[3]+s]],good=ok.join(', ');return MC(`Which list counts up by ${s}s?`,good,shuf([good,...shuf(W,r).slice(0,2).map(x=>x.join(', '))],r),{ex:`Each number is ${s} more than the one before it: ${good}.`})},
 (r,h)=>{const n=ri(r,h?11:3,h?30:10),e=pick(r,EMO),big=Array.from({length:n},(_,i)=>(i&&i%5===0?'   ':' ')+e).join('').trim();return MC(`How many ${e} are there?`,n,mk(n,r,3,1),{big,ex:'Count in groups of five: 5, 10, 15, and then count on.'})}
];

/* ---- Place value ---- */
QT.place=[
 (r,h)=>{const a=ri(r,1,h?9:6),b=ri(r,0,9);return MC('What number do these blocks show?',10*a+b,mk(10*a+b,r,11,1),{art:blocks(a,b),ex:`${a} ${a===1?'rod is':'rods are'} ${a} ${a===1?'ten':'tens'} (${a*10}) and ${b} ${b===1?'square is':'squares are'} ${b} ${b===1?'one':'ones'}. ${a*10} + ${b} = ${10*a+b}.`})},
 (r,h)=>{const n=ri(r,h?100:10,h?999:99),pl=n>99?pick(r,['hundreds','tens','ones']):pick(r,['tens','ones']),d=pl==='hundreds'?Math.floor(n/100):pl==='tens'?Math.floor(n/10)%10:n%10;return MC(`Which digit is in the ${pl} place?`,d,shuf([...new Set([d,...String(n).split('').map(Number),(d+1)%10,(d+3)%10,(d+5)%10])].slice(0,4),r),{big:String(n),ex:`Read the places from the right: ones, tens, hundreds. The ${pl} digit of ${n} is ${d}.`})},
 (r,h)=>{const hu=h?ri(r,1,9):0,te=ri(r,1,9),on=ri(r,0,9),v=hu*100+te*10+on;return IN(`Write the number with ${hu?hu+' hundreds, ':''}${te} tens and ${on} ones.`,v,{ex:`${hu?hu*100+' + ':''}${te*10} + ${on} = ${v}.`})},
 (r,h)=>{const t=ri(r,h?10:1,h?99:9),n=t*10;return QQ(h)(`How many tens are in ${n}?`,t,mk(t,r,3,1),{ex:`${n} is ${t} tens, because ${t} × 10 = ${n}.`})},
 (r,h)=>{let a,b;if(h){const base=ri(r,1,9)*100+ri(r,0,9)*10;a=base+ri(r,0,9);b=r()<.15?a:base+ri(r,0,9)}else{a=ri(r,10,99);b=r()<.1?a:ri(r,10,99)}const sg=a<b?'<':a>b?'>':'=';return MC('Which sign goes in the box? (< means less than, > means greater than)',sg,shuf(['<','>','='],r),{big:`${a}  ▢  ${b}`,ex:a===b?`${a} and ${b} are the same, so use =.`:`${a} is ${a<b?'less':'greater'} than ${b}, so use ${sg}.`})},
 (r,h)=>{const hu=h?ri(r,1,9):0,te=ri(r,1,9),on=ri(r,1,9),v=hu*100+te*10+on,e=`${hu?hu*100+' + ':''}${te*10} + ${on}`;return QQ(h)('Add the parts to make a number.',v,mk(v,r,Math.max(8,v/10|0),1),{big:e,ex:`${e} = ${v}.`})},
 (r,h)=>{const more=r()<.5,st=h?100:10,n=h?ri(r,110,890):ri(r,11,89),v=more?n+st:n-st;return QQ(h)(`What is ${st} ${more?'more':'less'} than ${n}?`,v,mk(v,r,st,0),{ex:`${st===10?'Ten':'One hundred'} ${more?'more':'less'} changes the ${st===10?'tens':'hundreds'} digit by 1: ${v}.`})},
 (r,h)=>{const n=ri(r,1,h?99:20),ev=n%2===0;return MC(`Is ${n} odd or even?`,ev?'even':'odd',shuf(['odd','even'],r),{ex:`Even numbers end in 0, 2, 4, 6 or 8. ${n} ends in ${n%10}, so it is ${ev?'even':'odd'}.`})},
 (r,h)=>{let n,i,ds;do{n=ri(r,h?100:10,h?999:99);ds=String(n);i=ri(r,0,ds.length-1)}while(new Set(ds).size<ds.length||ds[i]==='0');const d=+ds[i],v=d*10**(ds.length-1-i),w=[d,d*10,d*100,d*1000].filter(x=>x!==v);return MC(`What is the value of the ${d} in ${n}?`,v,shuf([v,...w.slice(0,3)],r),{ex:`The ${d} is in the ${['ones','tens','hundreds'][ds.length-1-i]} place, so its value is ${v}.`})},
 (r,h)=>{if(h){const hu=ri(r,1,9),te=ri(r,0,9),on=ri(r,0,9),n=hu*100+te*10+on;return QQ(true)(`${n} is ? hundreds, ${te} tens and ${on} ones. What number goes where the ? is?`,hu,[],{ex:`${n} = ${hu*100} + ${te*10} + ${on}, so there are ${hu} hundreds.`})}const te=ri(r,1,9),on=ri(r,0,9),n=te*10+on;return MC(`${n} is ? tens and ${on} ones. What number goes where the ? is?`,te,mk(te,r,3,0),{ex:`${n} = ${te*10} + ${on}, so there are ${te} tens and ${on} ones.`})}
];

/* ---- Adding within 20 ---- */
QT.add20=[
 (r,h)=>{const a=ri(r,1,h?15:12),b=ri(r,1,Math.max(1,20-a));return QQ(h)('Add the numbers.',a+b,mk(a+b,r,3,0),{big:`${a} + ${b}`,ex:`Start at ${Math.max(a,b)} and count on ${Math.min(a,b)}: ${a+b}.`})},
 (r,h)=>{const a=ri(r,2,h?15:12),b=ri(r,1,Math.max(1,20-a)),nm=pick(r,NAMES),th=pick(r,SEA);return QQ(h)(`${nm} has ${a} ${th} and finds ${b} more. How many ${th} now?`,a+b,mk(a+b,r,3,0),{ex:`Put the groups together: ${a} + ${b} = ${a+b}.`})},
 (r,h)=>{const a=ri(r,1,h?15:12),b=ri(r,1,Math.max(1,20-a));return h&&r()<.5?IN(`What number is missing? ? + ${b} = ${a+b}`,a,{ex:`${a+b} − ${b} = ${a}, so the missing number is ${a}.`}):IN(`What number is missing? ${a} + ? = ${a+b}`,b,{ex:`Count up from ${a} to ${a+b}. That is ${b} steps.`})},
 (r,h)=>{const d=ri(r,1,h?9:10),b=h?d+1:d;return QQ(h)(h?'Near doubles! Add.':'Doubles! Add.',d+b,mk(d+b,r,3,0),{big:`${d} + ${b}`,ex:h?`${d} + ${d} = ${2*d}, and one more is ${2*d+1}.`:`${d} + ${d} = ${2*d}. A double is the same number twice.`})},
 (r,h)=>{const t=h?20:10,a=ri(r,h?11:1,h?19:9);return QQ(h)(`What goes with ${a} to make ${t}?`,t-a,mk(t-a,r,3,0),{art:'',ex:`${a} + ${t-a} = ${t}.`})},
 (r,h)=>{const T=ri(r,6,h?20:12);let a,b,c;do{a=ri(r,1,T-2);b=ri(r,1,T-a-1);c=T-a-b}while(c<1);return QQ(h)('Add all three numbers.',T,mk(T,r,3,0),{big:`${a} + ${b} + ${c}`,art:dotsArt([a,b,c]),ex:`${a} + ${b} = ${a+b}, then ${a+b} + ${c} = ${T}.`})},
 (r,h)=>{const same=h&&r()<.2;let a,b,c,d,x,y;do{a=ri(r,1,12);b=ri(r,1,20-a);c=ri(r,1,12);d=ri(r,1,20-c);x=a+b;y=c+d}while(same?(x!==y||(a===c&&b===d)||(a===d&&b===c)):x===y);const E1=`${a} + ${b}`,E2=`${c} + ${d}`,ans=x===y?'They are the same':x>y?E1:E2;return MC('Which sum is bigger?',ans,shuf([E1,E2,'They are the same'],r),{art:'',ex:`${E1} = ${x} and ${E2} = ${y}.`})},
 (r,h)=>{const a=ri(r,2,h?15:12),b=ri(r,2,Math.max(2,20-a)),th=pick(r,SEA),[c1,c2]=shuf(['red','blue','green','yellow'],r);return QQ(h)(`There are ${a} ${c1} ${th} and ${b} ${c2} ${th}. How many ${th} in all?`,a+b,mk(a+b,r,3,0),{ex:`${a} + ${b} = ${a+b}.`})},
 (r,h)=>{const n=ri(r,h?12:6,h?20:14),mkE=s=>{const a=ri(r,1,s-1);return[a,s-a]},[a,b]=mkE(n),ans=`${a} + ${b}`,wr=shuf([n-1,n+1,n-2,n+2].filter(s=>s>=2&&s<=20),r).slice(0,3).map(s=>mkE(s)).map(([x,y])=>`${x} + ${y}`);return MC(`Which one makes ${n}?`,ans,shuf([...new Set([ans,...wr])],r),{ex:`${a} + ${b} = ${n}.`})},
 (r,h)=>{const a=ri(r,1,h?15:12),b=ri(r,1,Math.max(1,20-a)),ok=r()<.5,s=ok?a+b:a+b+pick(r,[-2,-1,1,2]);return MC(`Is this true? ${a} + ${b} = ${s}`,ok?'True':'False',shuf(['True','False'],r),{ex:ok?`${a} + ${b} = ${a+b}, so it is true.`:`${a} + ${b} = ${a+b}, not ${s}, so it is false.`})}
];

/* ---- Subtracting within 20 ---- */
const GONE=[['fish','swim away'],['birds','fly away'],['boats','sail away'],['bubbles','pop'],['crabs','hide']];
QT.sub20=[
 (r,h)=>{const a=ri(r,5,20),b=ri(r,1,a);return QQ(h)('Take away.',a-b,mk(a-b,r,3,0),{big:`${a} − ${b}`,ex:`Count back ${b} from ${a}: ${a-b}.`})},
 (r,h)=>{const a=ri(r,5,20),b=ri(r,2,a),[th,vb]=pick(r,GONE);return QQ(h)(`There are ${a} ${th}. ${b} ${vb}. How many are left?`,a-b,mk(a-b,r,3,0),{ex:`${a} − ${b} = ${a-b}.`})},
 (r,h)=>{const a=ri(r,5,20),b=ri(r,1,a);return h&&r()<.5?IN(`What number is missing? ? − ${b} = ${a-b}`,a,{ex:`${a-b} + ${b} = ${a}, so the missing number is ${a}.`}):IN(`What number is missing? ${a} − ? = ${a-b}`,b,{ex:`${a-b} + ${b} = ${a}, so the missing number is ${b}.`})},
 (r,h)=>{const[A,B]=shuf(NAMES.slice(),r),a=ri(r,6,20),b=ri(r,1,a-1),th=pick(r,SEA);return QQ(h)(`${A} has ${a} ${th}. ${B} has ${b}. How many fewer ${th} does ${B} have?`,a-b,mk(a-b,r,3,0),{ex:`${a} − ${b} = ${a-b}. ${B} has ${a-b} fewer.`})},
 (r,h)=>{const nm=pick(r,NAMES),a=ri(r,6,20),b=ri(r,2,a-1),th=pick(r,SEA),[c1,c2]=shuf(['red','blue','green','yellow'],r);return QQ(h)(`${nm} has ${a} ${th}. ${b} of them are ${c1}. The rest are ${c2}. How many are ${c2}?`,a-b,mk(a-b,r,3,0),{art:'',ex:`${a} − ${b} = ${a-b}.`})},
 (r,h)=>{const a=ri(r,2,h?12:9),b=ri(r,2,20-a);return QQ(h)(`${a} + ${b} = ${a+b}. So ${a+b} − ${b} = ?`,a,mk(a,r,3,0),{ex:`${a} + ${b} = ${a+b}, so ${a+b} − ${b} = ${a}.`})},
 (r,h)=>{const n=ri(r,3,h?20:12),t=ri(r,0,2),v=t===0?0:t===1?n:n-1,e=t===0?`${n} − ${n}`:t===1?`${n} − 0`:`${n} − 1`;return QQ(h)('Take away.',v,mk(v,r,3,0),{big:e,ex:t===0?'Taking away everything leaves 0.':t===1?`Taking away nothing leaves ${n}.`:`Count back one from ${n}: ${n-1}.`})},
 (r,h)=>{const n=ri(r,2,h?12:9),mkE=s=>{const b=ri(r,1,Math.min(9,20-s));return[s+b,b]},[x,y]=mkE(n),ans=`${x} − ${y}`,wr=shuf([n-1,n+1,n-2,n+2].filter(s=>s>=0&&s<=19),r).slice(0,3).map(s=>mkE(s)).map(([p,q])=>`${p} − ${q}`);return MC(`Which one makes ${n}?`,ans,shuf([...new Set([ans,...wr])],r),{ex:`${x} − ${y} = ${n}.`})},
 (r,h)=>{const a=ri(r,5,20),b=ri(r,1,Math.min(h?6:3,a));return QQ(h)(`Start at ${a}. Count back ${b}. Where do you land?`,a-b,mk(a-b,r,3,0),{art:'',ex:`${a}, then back ${b}: ${a-b}.`})},
 (r,h)=>{const nm=pick(r,NAMES),[n2,n3]=shuf(NAMES.filter(x=>x!==nm),r),th=pick(r,SEA);if(h){const a=ri(r,10,20),b=ri(r,1,Math.floor((a-1)/2)),c=ri(r,1,a-b-1);return IN(`${nm} has ${a} ${th}. ${nm} gives ${b} to ${n2} and ${c} to ${n3}. How many are left?`,a-b-c,{art:'',ex:`${a} − ${b} = ${a-b}, then ${a-b} − ${c} = ${a-b-c}.`})}const a=ri(r,5,20),b=ri(r,1,a-1);return MC(`${nm} has ${a} ${th}. ${nm} gives ${b} to ${n2}. How many are left?`,a-b,mk(a-b,r,3,0),{ex:`${a} − ${b} = ${a-b}.`})},
 (r,h)=>{const a=ri(r,5,20),b=ri(r,1,a);const ok=r()<.5;let s=a-b;if(!ok){do{s=Math.max(0,a-b+pick(r,[-2,-1,1,2]))}while(s===a-b)}return MC(`Is this true? ${a} − ${b} = ${s}`,ok?'True':'False',shuf(['True','False'],r),{ex:ok?`${a} − ${b} = ${a-b}, so it is true.`:`${a} − ${b} = ${a-b}, not ${s}, so it is false.`})}
];

/* ---- Two-digit numbers ---- */
QT.add100=[
 (r,h)=>{const a=ri(r,12,h?78:60),b=ri(r,11,99-a);return QQ(h||!(r()<.6))('Add.',a+b,mk(a+b,r,10,0),{big:`${a} + ${b}`,ex:`Ones: ${a%10} + ${b%10} = ${a%10+b%10}. Tens: ${Math.floor(a/10)} + ${Math.floor(b/10)}${a%10+b%10>9?' + 1 carried':''}. Total ${a+b}.`})},
 (r,h)=>{const a=ri(r,30,99),b=ri(r,11,a-5);return QQ(h||!(r()<.6))('Subtract.',a-b,mk(a-b,r,10,0),{big:`${a} − ${b}`,ex:`${a} − ${b} = ${a-b}. Check: ${a-b} + ${b} = ${a}.`})},
 (r,h)=>{const a=ri(r,10,h?70:55),b=ri(r,5,Math.min(h?40:30,99-a)),nm=pick(r,NAMES),th=pick(r,SEA);return QQ(h)(`${nm} has ${a} ${th}. ${nm} finds ${b} more. How many ${th} now?`,a+b,mk(a+b,r,10,0),{ex:`${a} + ${b} = ${a+b}.`})},
 (r,h)=>{const a=ri(r,30,99),b=ri(r,5,Math.min(h?50:30,a-5)),[th,vb]=pick(r,GONE);return QQ(h)(`There are ${a} ${th}. ${b} ${vb}. How many are left?`,a-b,mk(a-b,r,10,0),{ex:`${a} − ${b} = ${a-b}.`})},
 (r,h)=>{const add=r()<.5;let x,y;if(add){x=ri(r,1,h?8:6);y=ri(r,1,Math.min(h?9-x:5,9-x))||1}else{x=ri(r,2,9);y=ri(r,1,x-1)}const v=add?(x+y)*10:(x-y)*10;return QQ(h)(add?'Add the tens.':'Take away the tens.',v,mk(v,r,20,0),{big:`${x*10} ${add?'+':'−'} ${y*10}`,ex:`${x} ${x===1?'ten':'tens'} ${add?'+':'−'} ${y} ${y===1?'ten':'tens'} = ${add?x+y:x-y} ${(add?x+y:x-y)===1?'ten':'tens'}, which is ${v}.`})},
 (r,h)=>{const add=r()<.5,te=ri(r,1,8),d=ri(r,1,5),on=add?ri(r,0,9-d):ri(r,d,9),n=te*10+on,v=add?n+d:n-d;return QQ(h)(add?'Add.':'Subtract.',v,mk(v,r,3,0),{big:`${n} ${add?'+':'−'} ${d}`,ex:`Only the ones change: ${on} ${add?'+':'−'} ${d} = ${add?on+d:on-d}. The tens stay ${te}. So ${v}.`})},
 (r,h)=>{const a=ri(r,15,h?70:55),b=ri(r,5,Math.min(40,99-a));return h&&r()<.5?IN(`What number is missing? ${a+b} − ? = ${a}`,b,{ex:`${a} + ${b} = ${a+b}, so the missing number is ${b}.`}):IN(`What number is missing? ${a} + ? = ${a+b}`,b,{ex:`${a+b} − ${a} = ${b}, so the missing number is ${b}.`})},
 (r,h)=>{let a,b,c,d,x,y;do{a=ri(r,10,60);b=ri(r,10,99-a);c=ri(r,10,60);d=ri(r,10,99-c);x=a+b;y=c+d}while(x===y||Math.abs(x-y)<(h?3:8));const E1=`${a} + ${b}`,E2=`${c} + ${d}`;return MC('Which sum is bigger?',x>y?E1:E2,shuf([E1,E2],r),{art:'',ex:`${E1} = ${x} and ${E2} = ${y}.`})},
 (r,h)=>{const mkA=(carry)=>{let a,b;do{a=ri(r,11,78);b=ri(r,11,99-a)}while((a%10+b%10>=10)!==carry);return[a,b]},mkB=(borrow)=>{let a,b;do{a=ri(r,31,99);b=ri(r,11,a-5)}while((a%10<b%10)!==borrow);return[a,b]};const f=h?mkB:mkA,verb=h?'borrow a ten':'make a new ten (carry)',sym=h?'−':'+',[a0,b0]=f(true),others=[f(false),f(false)],ans=`${a0} ${sym} ${b0}`,opts=[ans,...others.map(([p,q])=>`${p} ${sym} ${q}`)];return MC(`Which problem needs you to ${verb}?`,ans,shuf([...new Set(opts)],r),{art:'',ex:h?`${a0%10} is less than ${b0%10}, so you must borrow a ten in ${ans}.`:`${a0%10} + ${b0%10} = ${a0%10+b0%10}, which is more than 9, so you carry a ten in ${ans}.`})},
 (r,h)=>{const add=r()<.5;let n;do{n=add?ri(r,11,h?69:59):ri(r,35,99)}while(n%10===0);const t=add?ri(r,1,Math.floor((99-n)/10)||1):ri(r,1,Math.floor((n-5)/10)||1),v=add?n+t*10:n-t*10;return QQ(h)(add?'Add the tens.':'Take away the tens.',v,mk(v,r,10,0),{big:`${n} ${add?'+':'−'} ${t*10}`,ex:`${t*10} is ${t} ${t===1?'ten':'tens'}. ${add?'Add':'Take away'} ${t} ${add?'to':'from'} the tens digit: ${v}.`})},
 (r,h)=>{const T=ri(r,40,h?99:80);let a,b,c;do{a=ri(r,10,T-20);b=ri(r,10,T-a-10);c=T-a-b}while(c<10);return QQ(h)('Add all three numbers.',T,mk(T,r,10,0),{big:`${a} + ${b} + ${c}`,art:'',ex:`${a} + ${b} = ${a+b}, then ${a+b} + ${c} = ${T}.`})}
];

/* ---- Shapes, flat and solid ---- */
const RW2=[['a stop sign','octagon'],['a slice of pizza','triangle'],['a clock face','circle'],['a coin','circle'],['a cracker','square'],['a honeycomb cell','hexagon'],['home plate in baseball','pentagon'],['a yield sign','triangle'],['a sticky note','square'],['a plate','circle']];
const RW3=[['a ball','sphere'],['a can of soup','cylinder'],['a party hat','cone'],['a number cube','cube'],['an ice cream cone','cone'],['a drum','cylinder'],['a globe','sphere'],['the Great Pyramid in Egypt','pyramid']];
const SOLIDF=[['cylinder','flat faces',2,'cylinder'],['cone','flat faces',1,'cone'],['sphere','flat faces',0,'sphere'],['square pyramid','triangle faces',4,'pyramid']];
QT.shapes=[
 (r,h)=>{const[nm,s]=pick(r,SH);return MC('What is this shape called?',nm,mkS(nm,SH.map(x=>x[0]),r),{art:shapeArt(s),ex:s?`It has ${s} sides and ${s} corners, so it is ${aOrAn(nm)} ${nm}.`:'It is round with no sides and no corners, so it is a circle.'})},
 (r,h)=>{const[nm,s]=pick(r,SH.slice(0,5));return MC(`How many ${r()<.5?'sides':'corners'} does ${aOrAn(nm)} ${nm} have?`,s,mk(s,r,2,3),{art:shapeArt(s),ex:`${aOrAn(nm)==='an'?'An':'A'} ${nm} has ${s} sides and ${s} corners.`})},
 (r,h)=>{const k=pick(r,Object.keys(S3));return MC('What is this solid shape called?',k,mkS(k,Object.keys(S3),r),{art:shape3(k),ex:`This solid shape is ${aOrAn(k)} ${k}.`})},
 (r,h)=>{const[k,f,v]=pick(r,[['cube',6,8],['pyramid',5,5]]),ask=r()<.5;return MC(`How many ${ask?'faces':'corners (vertices)'} does a ${k==='pyramid'?'square pyramid':'cube'} have?`,ask?f:v,mk(ask?f:v,r,3,1),{art:shape3(k),ex:k==='cube'?'A cube has 6 faces and 8 corners.':'A square pyramid has 5 faces (1 square, 4 triangles) and 5 corners.'})},
 (r,h)=>{const[nm,s]=pick(r,h?SH.slice(2,5):[SH[0],SH[1],SH[5]]);return MC(s===0?'Which shape has no sides and no corners?':`Which shape has ${s} sides?`,nm,mkS(nm,SH.map(x=>x[0]),r),{ex:s===0?'A circle is round. It has no sides and no corners.':`${aOrAn(nm)==='an'?'An':'A'} ${nm} has ${s} sides.`})},
 (r,h)=>{const[o,ans]=pick(r,RW2);return MC(`What shape is ${o}?`,ans,mkS(ans,SH.map(x=>x[0]),r),{ex:`${o[0].toUpperCase()+o.slice(1)} is shaped like ${aOrAn(ans)} ${ans}.`})},
 (r,h)=>{const[o,ans]=pick(r,RW3);return MC(`What solid shape does ${o} look like?`,ans,mkS(ans,Object.keys(S3),r),{ex:`${o[0].toUpperCase()+o.slice(1)} looks like ${aOrAn(ans)} ${ans}.`})},
 (r,h)=>{const flat=SH.map(x=>x[0]),sol=Object.keys(S3);if(h){const a=pick(r,flat);return MC('Which one is a flat shape?',a,shuf([a,...shuf(sol.slice(),r).slice(0,3)],r),{ex:`${aOrAn(a)==='an'?'An':'A'} ${a} is flat. The others are solid shapes.`})}const a=pick(r,sol);return MC('Which one is a solid shape?',a,shuf([a,...shuf(flat.slice(0,5),r).slice(0,3)],r),{ex:`${aOrAn(a)==='an'?'An':'A'} ${a} is a solid shape. The others are flat.`})},
 (r,h)=>{const P=SH.slice(0,5),L=shuf(P.slice(),r).slice(0,h?3:2),v=L.reduce((a,x)=>a+x[1],0),names=L.map(x=>`${aOrAn(x[0])} ${x[0]}`),nl=names.length>2?`${names.slice(0,-1).join(', ')} and ${names[names.length-1]}`:names.join(' and ');return QQ(h)(`How many sides do ${nl} have in all?`,v,mk(v,r,3,3),{ex:`${L.map(x=>x[1]).join(' + ')} = ${v}.`})},
 (r,h)=>{const[A,B]=shuf(SH.slice(0,5).slice(),r).slice(0,2),ans=A[1]>B[1]?A[0]:B[0];return MC(`Which has more sides, ${aOrAn(A[0])} ${A[0]} or ${aOrAn(B[0])} ${B[0]}?`,ans,shuf([A[0],B[0],'They have the same number'],r),{ex:`${aOrAn(A[0])==='an'?'An':'A'} ${A[0]} has ${A[1]} sides and ${aOrAn(B[0])} ${B[0]} has ${B[1]} sides.`})},
 (r,h)=>{const[nm,what,v,key]=pick(r,SOLIDF);return MC(`How many ${what} does a ${nm} have?`,v,mk(v,r,3,0),{art:shape3(key),ex:`${aOrAn(nm)==='an'?'An':'A'} ${nm} has ${v} ${what}.`})}
];

/* ---- Telling time ---- */
const tf=(a,b)=>`${a}:${String(b).padStart(2,'0')}`;
const addT=(hr,m,d)=>{const t=(((hr%12)*60+m+d)%720+720)%720;return[Math.floor(t/60)||12,t%60]};
const DUR={30:'half an hour',45:'45 minutes',60:'1 hour',90:'1 hour and 30 minutes',120:'2 hours',150:'2 hours and 30 minutes'};
const EVENTS=[['blink your eyes',1],['tie your shoe',30],['brush your teeth',120],['eat lunch',1800],['walk to school',900],['watch a movie',7200],['sleep at night',32400],['sing a short song',180]];
QT.time=[
 (r,h)=>{const hr=ri(r,1,12),m=h?5*ri(r,0,11):pick(r,[0,30,0,30,15,45]),ans=tf(hr,m),w=[tf(hr%12+1,m),tf(m/5||12,hr*5%60),tf(hr,(m+30)%60),tf(hr===1?12:hr-1,m),tf(hr,(m+15)%60)];return MC('What time does the clock show?',ans,mkS(ans,w,r),{art:clock(hr,m),ex:`The short hand is at ${hr} and the long hand is at ${m/5||12}, which means ${m} minutes. It is ${ans}.`})},
 (r,h)=>{const hr=ri(r,1,12),m=pick(r,[0,30]),d=pick(r,h?[30,45,90,120,150]:[30,60]),[h2,m2]=addT(hr,m,d),ans=tf(h2,m2),w=[tf(h2,(m2+30)%60),tf(h2%12+1,m2),tf(hr,m2),tf(h2===1?12:h2-1,m2),tf(hr%12+1,m)];return MC(`It is ${tf(hr,m)}. What time will it be in ${DUR[d]}?`,ans,mkS(ans,w,r),{art:clock(hr,m),ex:`${tf(hr,m)} plus ${DUR[d]} is ${ans}.`})},
 (r,h)=>{const hr=ri(r,1,12),m=pick(r,[0,30]),d=pick(r,h?[30,90,120]:[60]),[h2,m2]=addT(hr,m,-d),ans=tf(h2,m2),w=[tf(h2%12+1,m2),tf(h2===1?12:h2-1,m2),tf(hr,m2),tf(h2,(m2+30)%60),tf(hr%12+1,m)];return MC(`It is ${tf(hr,m)}. What time was it ${DUR[d]} ago?`,ans,mkS(ans,w,r),{art:clock(hr,m),ex:`${tf(hr,m)} minus ${DUR[d]} is ${ans}.`})},
 (r,h)=>{const[p,v,x]=pick(r,h?[['How many minutes are in 2 hours?',120,'1 hour is 60 minutes, so 2 hours is 120 minutes.'],['How many minutes are in 3 hours?',180,'3 × 60 = 180 minutes.'],['How many hours are in 1 day?',24,'There are 24 hours in a day.'],['How many minutes are in 1 and a half hours?',90,'60 + 30 = 90 minutes.']]:[['How many minutes are in 1 hour?',60,'There are 60 minutes in 1 hour.'],['How many minutes are in half an hour?',30,'Half of 60 is 30 minutes.'],['How many minutes are in a quarter of an hour?',15,'A quarter of 60 is 15 minutes.']]);return MC(p,v,mk(v,r,Math.max(5,v/6|0),1),{ex:x})},
 (r,h)=>{if(h){const[p,ans]=pick(r,[['The long hand points to 6. What does that mean?','Half past the hour'],['The long hand points to 12. What does that mean?',"An o'clock time"],['The long hand points to 3. What does that mean?','Quarter past the hour'],['The long hand points to 9. What does that mean?','Quarter to the next hour']]);return MC(p,ans,shuf(['Half past the hour',"An o'clock time",'Quarter past the hour','Quarter to the next hour'],r),{ex:`${ans}. The 3 is 15 minutes, the 6 is 30 minutes, the 9 is 45 minutes and the 12 is on the hour.`})}const[p,ans]=pick(r,[['Which hand tells the hour?','The short hand'],['Which hand tells the minutes?','The long hand']]);return MC(p,ans,shuf(['The short hand','The long hand','Both hands'],r),{ex:'The short hand points to the hour. The long hand shows the minutes.'})},
 (r,h)=>{const k=h?ri(r,1,11):pick(r,[3,6,9]),v=5*k;return QQ(h)(`The long hand points to the ${k}. How many minutes after the hour is that?`,v,mk(v,r,10,0),{ex:`Each number is 5 minutes. ${k} × 5 = ${v} minutes.`})},
 (r,h)=>{const[ev,ans]=pick(r,[['You eat breakfast at 7:00 in the morning.','AM'],['You go to bed at 8:00 at night.','PM'],['School starts at 8:30 in the morning.','AM'],['You eat dinner at 6:00 in the evening.','PM'],['Recess is at 10:15 in the morning.','AM'],['You wake up at 6:45 in the morning.','AM'],['A movie starts at 7:00 at night.','PM'],['You eat lunch at 12:30 in the afternoon.','PM']]);return MC(`${ev} Is that AM or PM?`,ans,shuf(['AM','PM'],r),{ex:`AM is from midnight to noon. PM is from noon to midnight. So it is ${ans}.`})},
 (r,h)=>{const[p,v,x]=pick(r,h?[['How many days are in 3 weeks?',21,'3 × 7 = 21 days.'],['How many days are in 4 weeks?',28,'4 × 7 = 28 days.'],['How many weeks are in 28 days?',4,'28 ÷ 7 = 4 weeks.'],['How many months are in 2 years?',24,'2 × 12 = 24 months.']]:[['How many days are in a week?',7,'There are 7 days in a week.'],['How many months are in a year?',12,'There are 12 months in a year.'],['How many days are in 2 weeks?',14,'7 + 7 = 14 days.']]);return QQ(h)(p,v,mk(v,r,Math.max(3,v/6|0),1),{ex:x})},
 (r,h)=>{const L=shuf(EVENTS.slice(),r).slice(0,h?3:2),best=L.reduce((a,b)=>b[1]>a[1]?b:a);return MC(`Which takes ${h?'the longest':'longer'}?`,best[0],L.map(e=>e[0]),{ex:`It takes the most time to ${best[0]}.`})},
 (r,h)=>{const hr=ri(r,1,12),k=pick(r,h?[['quarter past',15],['half past',30],['quarter to',-15],["o'clock",0]]:[["o'clock",0],['half past',30]]),ph=k[0]==="o'clock"?`${hr} o'clock`:`${k[0]} ${hr}`;let H=hr,M=k[1];if(M<0){H=hr===1?12:hr-1;M=45}const ans=tf(H,M);return MC(`Which time is ${ph}?`,ans,mkS(ans,[tf(hr,0),tf(hr,30),tf(hr,15),tf(hr,45),tf(hr%12+1,30)],r),{ex:k[0]==="o'clock"?`${ph} means no extra minutes: ${ans}.`:k[0]==='half past'?`Half past ${hr} is 30 minutes after ${hr}: ${ans}.`:k[0]==='quarter past'?`Quarter past ${hr} is 15 minutes after ${hr}: ${ans}.`:`Quarter to ${hr} is 15 minutes before ${hr}: ${ans}.`})}
];

/* ---- Counting money ---- */
const CN={1:['penny','pennies'],5:['nickel','nickels'],10:['dime','dimes'],25:['quarter','quarters']};
const cw=(v,n)=>`${n} ${CN[v][n===1?0:1]}`;
const lst=a=>a.length>2?`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`:a.join(' and ');
const ctext=l=>{const c={};l.forEach(v=>c[v]=(c[v]||0)+1);return lst(Object.keys(c).map(Number).sort((a,b)=>b-a).map(v=>cw(v,c[v])))};
const csum=l=>l.reduce((a,b)=>a+b,0);
const COINV=[1,5,10,25],SETS=[[25],[10,10],[5,5,5],[10,5,5],[25,5],[10,10,10],[5,5,5,5,1],[25,10],[10,10,5],[25,1,1]];
const countOn=l=>l.map((_,i)=>csum(l.slice(0,i+1))).join(', ');
QT.money=[
 (r,h)=>{const n=ri(r,2,h?7:5),l=Array.from({length:n},()=>pick(r,[25,10,10,5,1,1])).sort((a,b)=>b-a),tot=csum(l);return MC('How many cents are these coins worth?',tot,mk(tot,r,10,1),{art:coins(l),ex:`Count on from the biggest coin: ${countOn(l)}¢.`,unit:'¢'})},
 (r,h)=>{const p=ri(r,10,h?80:45),have=p+ri(r,1,Math.min(h?40:30,99-p)),it=pick(r,['sticker','pencil','eraser','balloon','cookie','toy fish']);return IN(`You have ${have}¢ and buy ${aOrAn(it)} ${it} for ${p}¢. How many cents are left?`,have-p,{ex:`${have} − ${p} = ${have-p}¢.`})},
 (r,h)=>{const v=pick(r,COINV);return MC(`How many cents is ${aOrAn(CN[v][0])} ${CN[v][0]} worth?`,v,shuf(COINV.slice(),r),{unit:'¢',ex:`${aOrAn(CN[v][0])==='an'?'An':'A'} ${CN[v][0]} is worth ${v}¢.`})},
 (r,h)=>{const v=pick(r,COINV),nm=CN[v][0];return MC(`Which coin is worth ${v}¢?`,nm,shuf(COINV.map(x=>CN[x][0]),r),{ex:`${aOrAn(nm)==='an'?'An':'A'} ${nm} is worth ${v}¢.`})},
 (r,h)=>{const v=pick(r,h?[5,10,25]:[1,5,10]),k=ri(r,2,h?6:5),tot=v*k;return QQ(h)(`How many cents are ${cw(v,k)} worth?`,tot,mk(tot,r,Math.max(5,v),1),{art:coins(Array(k).fill(v)),unit:'¢',ex:`${k} × ${v} = ${tot}¢.`})},
 (r,h)=>{const l=[];shuf([25,10,5,1],r).slice(0,h?3:2).sort((a,b)=>b-a).forEach(v=>{const k=ri(r,1,h?2:3);for(let i=0;i<k;i++)l.push(v)});const tot=csum(l);return QQ(h)(`How many cents are ${ctext(l)} worth?`,tot,mk(tot,r,10,1),{art:coins(l),unit:'¢',ex:`Count on from the biggest coin: ${countOn(l)}¢.`})},
 (r,h)=>{const l=[];shuf([25,10,5,1],r).slice(0,2).sort((a,b)=>b-a).forEach(v=>{const k=ri(r,1,2);for(let i=0;i<k;i++)l.push(v)});const tot=csum(l),cost=Math.max(5,tot+pick(r,h?[-6,-4,-1,1,3,5]:[-15,-10,-5,5,10,15])),ok=tot>=cost;return MC(`You have ${ctext(l)}. A toy costs ${cost}¢. Do you have enough money?`,ok?'Yes':'No',shuf(['Yes','No'],r),{art:coins(l),ex:`You have ${tot}¢. ${tot}¢ is ${ok?'enough':'not enough'} for ${cost}¢.`})},
 (r,h)=>{let L;do{L=shuf(SETS.slice(),r).slice(0,3)}while(new Set(L.map(csum)).size<3);const more=!h||r()<.5,best=L.reduce((x,y)=>(more?csum(y)>csum(x):csum(y)<csum(x))?y:x);return MC(`Which is worth ${more?'more':'less'}?`,ctext(best),L.map(ctext),{ex:L.map(s=>`${ctext(s)} = ${csum(s)}¢`).join('. ')+'.'})},
 (r,h)=>{const pool=h?SETS.filter(s=>s.length>=3):SETS,good=pick(r,pool),T=csum(good),bads=shuf(SETS.filter(s=>csum(s)!==T),r).slice(0,2);return MC(`Which coins make ${T}¢?`,ctext(good),shuf([good,...bads].map(ctext),r),{ex:`${ctext(good)} is worth ${T}¢.`})},
 (r,h)=>{const[p,v,x]=pick(r,h?[['How many cents are in 2 dollars?',200,'1 dollar is 100¢, so 2 dollars is 200¢.'],['How many quarters make 2 dollars?',8,'4 quarters make 1 dollar, so 8 make 2 dollars.'],['How many nickels make 1 dollar?',20,'A nickel is 5¢, and 100 ÷ 5 = 20.']]:[['How many cents are in 1 dollar?',100,'1 dollar is 100¢.'],['How many dimes make 1 dollar?',10,'A dime is 10¢, and 10 × 10 = 100.'],['How many quarters make 1 dollar?',4,'A quarter is 25¢, and 4 × 25 = 100.']]);return QQ(h)(p,v,mk(v,r,Math.max(2,v/8|0),1),{ex:x})},
 (r,h)=>{const c=ri(r,h?11:3,h?44:9),pay=h?pick(r,[50,100]):10,it=pick(r,['snack','pencil','eraser','balloon']);return QQ(h)(`You buy ${aOrAn(it)} ${it} for ${c}¢. You pay with ${pay}¢. How many cents do you get back?`,pay-c,mk(pay-c,r,3,1),{ex:`${pay} − ${c} = ${pay-c}¢.`})}
];

/* ---- Measuring length ---- */
const OBJ_LEN=['pencil','crayon','ribbon','stick','rope','strip of paper','pen','straw'];
const EST=[['a new pencil','19 cm',['190 cm','2 cm']],['a paper clip','3 cm',['30 cm','3 m']],['a bed','2 m',['20 m','20 cm']],['a school bus','10 m',['1 m','100 m']],['your hand','12 cm',['120 cm','1 cm']],['a shoe','25 cm',['2 cm','250 cm']]];
const GROWS=[['snake','long'],['plant','tall'],['caterpillar','long'],['bean sprout','tall']];
QT.measure=[
 (r,h)=>{const s=h||r()<.3?ri(r,1,5):0,len=ri(r,2,h?9:10);return MC(s?'The pencil does not start at 0. How many centimeters long is it?':'How many centimeters long is the pencil?',len,mk(len,r,3,1),{art:ruler(s,len),ex:s?`It goes from ${s} to ${s+len}, and ${s+len} − ${s} = ${len} cm.`:`It ends at ${len}, so it is ${len} cm long.`})},
 (r,h)=>{const[A,B]=shuf(NAMES.slice(),r),o=pick(r,OBJ_LEN),a=ri(r,5,h?30:15),b=ri(r,2,a-1);return QQ(h)(`${A}'s ${o} is ${a} cm long. ${B}'s ${o} is ${b} cm long. How much longer is ${A}'s ${o}?`,a-b,mk(a-b,r,3,1),{unit:'cm',ex:`${a} − ${b} = ${a-b} cm.`})},
 (r,h)=>{const[o,ans]=pick(r,[['a pencil','centimeters'],['your thumb','centimeters'],['a paper clip','centimeters'],['a classroom','meters'],['a swimming pool','meters'],['a school bus','meters'],['a playground','meters']]);return MC(`Which unit is best for measuring the length of ${o}?`,ans,shuf(['centimeters','meters','kilometers'],r),{ex:`${o[0].toUpperCase()+o.slice(1)} is ${ans==='centimeters'?'small':'big'}, so use ${ans}.`})},
 (r,h)=>{const a=ri(r,3,h?25:12),b=ri(r,2,h?25:12),[c1,c2]=shuf(['red','blue','green','yellow'],r);return QQ(h)(`A ${c1} ribbon is ${a} cm long. A ${c2} ribbon is ${b} cm long. Put them end to end. How long is it now?`,a+b,mk(a+b,r,3,1),{unit:'cm',ex:`${a} + ${b} = ${a+b} cm.`})},
 (r,h)=>{const[A,B]=shuf(OBJ_LEN.slice(),r).slice(0,2);let a,b;do{a=ri(r,3,h?30:15);b=ri(r,3,h?30:15)}while(a===b);const ans=a>b?A:B;return MC(`A ${A} is ${a} cm long. A ${B} is ${b} cm long. Which is longer?`,ans,shuf([A,B,'They are the same length'],r),{ex:`${Math.max(a,b)} is more than ${Math.min(a,b)}, so the ${ans} is longer.`})},
 (r,h)=>{const[o,ans,w]=pick(r,EST);return MC(`About how long is ${o}?`,ans,shuf([ans,...w],r),{ex:`${ans} is a sensible length for ${o}.`})},
 (r,h)=>{const s=ri(r,1,5),len=ri(r,2,h?9:8);return QQ(h)(`A pencil starts at ${s} cm and is ${len} cm long. Where does it end?`,s+len,mk(s+len,r,3,1),{art:ruler(s,len),unit:'cm',ex:`${s} + ${len} = ${s+len}, so it ends at ${s+len} cm.`})},
 (r,h)=>{const c=pick(r,h?[2,3,4,5]:[2,3,5]),k=ri(r,2,h?8:6);return QQ(h)(`A paper clip is ${c} cm long. How many paper clips fit along a ${c*k} cm ribbon?`,k,mk(k,r,2,1),{ex:`${c*k} ÷ ${c} = ${k}, or count by ${c}s ${k} times.`})},
 (r,h)=>{const a=ri(r,0,8),b=a+ri(r,2,h?9:6);return QQ(h)(`On a ruler, how many centimeters are from the ${a} mark to the ${b} mark?`,b-a,mk(b-a,r,2,1),{unit:'cm',ex:`${b} − ${a} = ${b-a} cm.`})},
 (r,h)=>{const[o,w]=pick(r,GROWS),a=ri(r,3,h?30:15),b=ri(r,2,h?20:9);return QQ(h)(`A ${o} is ${a} cm ${w}. It grows ${b} cm. How ${w} is it now?`,a+b,mk(a+b,r,3,1),{unit:'cm',ex:`${a} + ${b} = ${a+b} cm.`})}
];

/* ---------- WORLD 1: Shallow Reef, kindergarten to 2nd grade ---------- */
const W1=[
{id:'count',t:'Counting to 120',d:'Count, count on and skip count',sym:'123',
 learn:'Counting means saying numbers in order. After 9 comes 10, after 19 comes 20, and after 99 comes 100. <b>Skip counting</b> means jumping by the same amount every time, like 2, 4, 6, 8.',
 ex:'Skip count by 5s: 5, 10, 15, 20, 25. Each jump adds 5, so the next number is 30.',
 g:mix(QT.count)},
{id:'place',t:'Place value',d:'Hundreds, tens and ones',sym:'10',
 learn:'Every digit in a number has a place. In <b>47</b>, the 4 is in the <b>tens</b> place, so it means 4 tens, or 40. The 7 is in the <b>ones</b> place. A long blue rod is 1 ten, a small yellow square is 1 one.',
 ex:'352 = 3 hundreds + 5 tens + 2 ones = 300 + 50 + 2.',
 g:mix(QT.place)},
{id:'add20',t:'Adding within 20',d:'Add numbers up to 20',sym:'+',
 learn:'Adding puts groups together. Start with the bigger number and <b>count on</b>. A trick: make a 10 first. For 8 + 5, take 2 from the 5 to make 8 + 2 = 10, then add the 3 left over.',
 ex:'8 + 5 = 8 + 2 + 3 = 10 + 3 = 13.',
 g:mix(QT.add20)},
{id:'sub20',t:'Subtracting within 20',d:'Take away numbers up to 20',sym:'−',
 learn:'Subtracting takes some away. You can <b>count back</b>, or think of the addition fact: 13 − 5 asks "5 plus what makes 13?"',
 ex:'13 − 5: 5 + 8 = 13, so 13 − 5 = 8.',
 g:mix(QT.sub20)},
{id:'add100',t:'Two-digit numbers',d:'Add and subtract within 100',sym:'47',
 learn:'Line the numbers up by place. Add or subtract the <b>ones</b> first, then the <b>tens</b>. If the ones add up to 10 or more, carry 1 ten. If you can\'t take away the ones, borrow 1 ten.',
 ex:'38 + 27: 8 + 7 = 15, write 5 and carry 1. Then 3 + 2 + 1 = 6. Answer: 65.',
 g:mix(QT.add100)},
{id:'shapes',t:'Shapes, flat and solid',d:'2D and 3D shapes',sym:'△',
 learn:'Flat (2D) shapes have <b>sides</b> and <b>corners</b>. A triangle has 3 sides, a square 4, a pentagon 5, a hexagon 6 and an octagon 8. Solid (3D) shapes have <b>faces</b>: a cube has 6 square faces.',
 ex:'A stop sign is an octagon: 8 sides and 8 corners.',
 g:mix(QT.shapes)},
{id:'time',t:'Telling time',d:'Read a clock',sym:'⌚',
 learn:'The short hand points to the <b>hour</b>. The long hand shows the <b>minutes</b>: each number on the clock is 5 minutes. When the long hand points at 6, it is half past, or :30.',
 ex:'Short hand just past 3, long hand on 9: 9 × 5 = 45 minutes, so the time is 3:45.',
 g:mix(QT.time)},
{id:'money',t:'Counting money',d:'Pennies, nickels, dimes and quarters',sym:'¢',
 learn:'A penny is 1¢, a nickel 5¢, a dime 10¢ and a quarter 25¢. To count coins, start with the biggest coins and count on.',
 ex:'Quarter, dime, dime, penny: 25, 35, 45, 46. That is 46¢.',
 g:mix(QT.money)},
{id:'measure',t:'Measuring length',d:'Use a ruler in centimeters',sym:'cm',
 learn:'Line the object up with the <b>0</b> on the ruler, then read the number at its end. If it doesn\'t start at 0, subtract the start from the end.',
 ex:'A pencil from 2 to 9 is 9 − 2 = 7 centimeters long.',
 g:mix(QT.measure)}
];

/* ---------- WORLD 2: Coral Garden, 3rd to 5th grade ---------- */
const fact=(r,lo,known)=>{let a,b,g=0;do{a=ri(r,lo,12);b=ri(r,lo,12)}while(known&&known[a+'x'+b]&&g++<6);return[a,b]};
const W2=[
{id:'chart',t:'Times-table chart',d:'Memorize every fact to 12 × 12',sym:'×',kind:'chart',tool:'chart',
 learn:'The times-table chart holds every multiplication fact from 1 × 1 to 12 × 12. Find a <b>row</b> and a <b>column</b>; the box where they meet is the answer. Study it, then switch to <b>Memory mode</b>: the boxes you haven\'t memorized are hidden, and you fill them in. Every fact you get right turns blue on your chart.',
 ex:'Tricks: 7 × 8 is the same as 8 × 7, so you only need to learn half the chart. Anything × 10 adds a zero. The digits of the 9s add to 9 (9 × 7 = 63, and 6 + 3 = 9).',
 g:(r,h,k)=>{const[a,b]=fact(r,h?6:2,k);return QQ(h||r()<.4)(`Row ${a}, column ${b}. What goes in the red box?`,a*b,mk(a*b,r,8,1),{big:`${a} × ${b}`,art:miniChart(a,b,k),fact:[a,b],ex:`${a} × ${b} = ${a*b}. Picture ${a} groups of ${b}.`})}},
{id:'div',t:'Division facts',d:'Share equally and find missing factors',sym:'÷',
 learn:'Division is sharing equally, and it is multiplication backwards. 56 ÷ 8 asks "8 times what makes 56?" If you know your times table, you know your division facts.',
 ex:'56 ÷ 8: 8 × 7 = 56, so 56 ÷ 8 = 7.',
 g:(r,h)=>{const a=ri(r,2,h?12:10),b=ri(r,2,h?12:10),t=ri(r,0,2);
  if(t===0)return MC('Divide.',a,mk(a,r,3,1),{big:`${a*b} ÷ ${b}`,ex:`${b} × ${a} = ${a*b}, so ${a*b} ÷ ${b} = ${a}.`});
  if(t===1)return IN(`What is the missing number? ? × ${b} = ${a*b}`,a,{ex:`${a*b} ÷ ${b} = ${a}.`});
  return MC(`${a*b} cookies are shared equally by ${b} friends. How many does each friend get?`,a,mk(a,r,3,1),{ex:`${a*b} ÷ ${b} = ${a} each.`})}},
{id:'mult2',t:'Bigger multiplication',d:'Multiply 2- and 3-digit numbers',sym:'34×',
 learn:'Break the bigger number into parts, multiply each part, then add. This is called the <b>distributive property</b>.',
 ex:'34 × 6 = (30 × 6) + (4 × 6) = 180 + 24 = 204.',
 g:(r,h)=>{const a=h?ri(r,12,99):ri(r,12,99),b=h?ri(r,11,25):ri(r,3,9);const tens=Math.floor(a/10)*10;return QQ(h)('Multiply.',a*b,mk(a*b,r,20,1),{big:`${a} × ${b}`,ex:b<10?`(${tens} × ${b}) + (${a%10} × ${b}) = ${tens*b} + ${a%10*b} = ${a*b}.`:`${a} × ${b} = ${a} × ${Math.floor(b/10)*10} + ${a} × ${b%10} = ${a*Math.floor(b/10)*10} + ${a*(b%10)} = ${a*b}.`})}},
{id:'longdiv',t:'Division with remainders',d:'Long division',sym:'R',
 learn:'When a number doesn\'t share evenly, the amount left over is the <b>remainder</b>. Find the biggest multiple that fits, then see what is left.',
 ex:'47 ÷ 5: 5 × 9 = 45 fits, and 47 − 45 = 2 is left. So 47 ÷ 5 = 9 R 2.',
 g:(r,h)=>{const b=ri(r,3,9),q=ri(r,h?11:3,h?40:12),rem=ri(r,1,b-1),n=b*q+rem,f=(x,y)=>`${x} R ${y}`;return MC('Divide. Give the answer with its remainder.',f(q,rem),mkS(f(q,rem),[f(q+1,rem),f(q,(rem+1)%b||b-1),f(q-1,rem+b>9?rem:rem+b),f(q,b-rem)],r),{big:`${n} ÷ ${b}`,ex:`${b} × ${q} = ${b*q}, and ${n} − ${b*q} = ${rem}. So ${q} R ${rem}.`})}},
{id:'fracs',t:'Fractions',d:'Name, compare and find equal fractions',sym:'½',tool:'pizza',
 learn:'A fraction is part of a whole. The <b>bottom</b> number (denominator) is how many equal pieces, the <b>top</b> number (numerator) is how many you have. Multiply top and bottom by the same number to get an <b>equivalent</b> fraction.',
 ex:'1/2 = 2/4 = 4/8. To compare 3/4 and 2/3, cross-multiply: 3 × 3 = 9 and 2 × 4 = 8, so 3/4 is bigger.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const d=ri(r,2,h?12:8),n=ri(r,1,d-1),a=`${n}/${d}`;return MC('What fraction of the pizza is yellow?',a,mkS(a,[`${d-n}/${d}`,`${n}/${d+1}`,`${n+1}/${d}`,`${d}/${n}`,`${n}/${d-1||2}`],r),{art:pizza(n,d),ex:`${n} of ${d} equal slices are yellow: ${a}.`})}
  if(t===1){const d=ri(r,2,6),n=ri(r,1,d-1),k=ri(r,2,h?6:4);return IN(`Fill in the blank: ${n}/${d} = ?/${d*k}`,n*k,{ex:`The bottom was multiplied by ${k}, so multiply the top by ${k} too: ${n} × ${k} = ${n*k}.`})}
  let a,b,c,d;do{b=ri(r,2,9);a=ri(r,1,b-1);d=ri(r,2,9);c=ri(r,1,d-1)}while(a*d===b*c);const big=a*d>b*c?`${a}/${b}`:`${c}/${d}`;return MC(`Which fraction is bigger: ${a}/${b} or ${c}/${d}?`,big,shuf([`${a}/${b}`,`${c}/${d}`,'They are equal'],r),{ex:`Cross-multiply: ${a} × ${d} = ${a*d} and ${c} × ${b} = ${c*b}. ${big} is bigger.`})}},
{id:'fracadd',t:'Adding fractions',d:'Add and subtract fractions',sym:'⅓+',
 learn:'If the bottoms match, add or subtract the tops and keep the bottom. If they don\'t match, change them to a <b>common denominator</b> first. Always simplify at the end.',
 ex:'1/3 + 1/4: common bottom 12. 4/12 + 3/12 = 7/12.',
 g:(r,h)=>{if(!h&&r()<.6){const d=ri(r,3,12),a=ri(r,1,d-2),b=ri(r,1,d-a-1),add=r()<.6,n=add?a+b:Math.max(a,b)-Math.min(a,b),ans=fr(n,d);return MC(add?'Add.':'Subtract.',ans,mkS(ans,[`${n}/${d*2}`,fr(n+1,d),fr(Math.max(1,n-1),d),`${a+b}/${d+d}`],r),{big:add?`${a}/${d} + ${b}/${d}`:`${Math.max(a,b)}/${d} − ${Math.min(a,b)}/${d}`,ex:`Keep the bottom: ${n}/${d}${ans!==n+'/'+d?' = '+ans:''}.`})}
  const b=ri(r,2,6),d=ri(r,2,6),a=ri(r,1,b-1),c=ri(r,1,d-1),N=a*d+c*b,D=b*d,ans=fr(N,D);return MC('Add. Simplify if you can.',ans,mkS(ans,[fr(a+c,b+d),fr(N+1,D),fr(a*c,D),fr(N,D*2)],r),{big:`${a}/${b} + ${c}/${d}`,ex:`Common bottom ${D}: ${a*d}/${D} + ${c*b}/${D} = ${N}/${D}${ans!==N+'/'+D?' = '+ans:''}.`})}},
{id:'dec',t:'Decimals',d:'Tenths, hundredths and money',sym:'0.5',
 learn:'Decimals are another way to write fractions with 10 or 100 on the bottom. 0.7 means 7 tenths; 0.65 means 65 hundredths. To compare decimals, line up the decimal points and compare place by place.',
 ex:'0.7 vs 0.65: write 0.70 vs 0.65. 70 hundredths is more, so 0.7 is bigger.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const a=ri(r,1,9)/10,b=ri(r,11,99)/100;if(a===b)return MC('Which is bigger?','0.5',['0.5','0.45','0.05','0.40'],{});const big=String(a>b?a:b);return MC(`Which is bigger: ${a} or ${b}?`,big,shuf([String(a),String(b),'They are equal'],r),{ex:`Write both with two places: ${a.toFixed(2)} and ${b.toFixed(2)}.`})}
  if(t===1){const a=ri(r,100,999)/100,b=ri(r,100,999)/100,ans=money(a+b);return MC(`A snack costs ${money(a)} and a drink costs ${money(b)}. What is the total?`,ans,mkS(ans,[money(a+b+1),money(a+b-.1),money(a+b+.1),money(Math.abs(a-b))],r),{ex:`Line up the points: ${money(a)} + ${money(b)} = ${ans}.`})}
  const d=pick(r,[10,100]),n=ri(r,1,d-1),ans=String(n/d);return MC(`Write ${n}/${d} as a decimal.`,ans,mkS(ans,[String(n/(d*10)),String(n/d*10),'0.'+String(n).split('').reverse().join(''),String(n)],r),{ex:`${n}/${d} = ${n} ${d===10?'tenths':'hundredths'} = ${ans}.`})}},
{id:'area',t:'Area, perimeter and volume',d:'Measure flat and solid shapes',sym:'□',
 learn:'<b>Perimeter</b> is the distance all the way around: add every side. <b>Area</b> is the space inside: length × width, in square units. <b>Volume</b> is the space inside a box: length × width × height, in cubic units.',
 ex:'A 6 cm by 4 cm rectangle: perimeter 6 + 4 + 6 + 4 = 20 cm, area 6 × 4 = 24 cm².',
 g:(r,h)=>{const t=ri(r,0,2),w=ri(r,2,h?11:8),l=ri(r,2,h?8:6);
  if(t===0)return MC('What is the area of this rectangle in square centimeters?',w*l,mk(w*l,r,6,1),{art:rectArt(w,l),ex:`${w} × ${l} = ${w*l} cm².`});
  if(t===1)return MC('What is the perimeter (the distance all the way round) in centimeters?',2*(w+l),mk(2*(w+l),r,4,4),{art:rectArt(w,l),ex:`${w} + ${l} + ${w} + ${l} = ${2*(w+l)} cm.`});
  const z=ri(r,2,6);return IN('What is the volume of this box in cubic centimeters?',w*l*z,{art:boxArt(w,l,z),ex:`${w} × ${l} × ${z} = ${w*l*z} cm³.`})}},
{id:'round',t:'Rounding',d:'Round to the nearest 10, 100 or 1,000',sym:'≈',
 learn:'To round, look at the digit just to the <b>right</b> of the place you are rounding to. If it is 5 or more, round up. If it is 4 or less, round down.',
 ex:'Round 467 to the nearest 10: the ones digit is 7, so round up to 470.',
 g:(r,h)=>{const p=h?pick(r,[10,100,1000]):pick(r,[10,100]),n=ri(r,p+1,p*(h?99:20)),a=Math.round(n/p)*p;return MC(`Round ${n.toLocaleString('en-US')} to the nearest ${p.toLocaleString('en-US')}.`,a,mkS(a,[a+p,a-p,Math.floor(n/p)*p===a?a+p:Math.floor(n/p)*p,n-n%(p/10||1)].filter(x=>x>=0&&x!==n),r),{ex:`Look at the digit right of the ${p}s place in ${n}: it rounds to ${a}.`})}}
];

/* ---------- WORLD 3: Kelp Forest, 6th to 8th grade ---------- */
/* ---------- Kelp Forest question templates (engine: see the top of the file) ---------- */

/* ---- Level 1: negative numbers ---- */
const COLD=['Anchorage','Duluth','Fargo','Reykjavik','Calgary','Oslo','Winnipeg','Helsinki'];
const lineArt=(lo,hi,m)=>hi-lo<=26?numLine(lo,hi,m):undefined;
QT.int=[
 (r,h)=>{const a=ri(r,h?-24:-9,5),b=ri(r,3,h?22:10),e=a+b;return QQ(h)(`It is ${neg(a)}°C in ${pick(r,COLD)} at night. By noon it warms up ${b} degrees. What is the temperature at noon?`,e,mk(e,r,4),{art:lineArt(Math.floor((Math.min(a,e)-2)/2)*2,Math.ceil((Math.max(a,e)+2)/2)*2,a),unit:'°C',ex:`${neg(a)} + ${b} = ${neg(e)}.`})},
 (r,h)=>{const a=ri(r,h?-6:-2,14),b=ri(r,3,h?24:12),e=a-b;return QQ(h)(`At noon in ${pick(r,COLD)} it is ${neg(a)}°C. By midnight it drops ${b} degrees. What is the temperature at midnight?`,e,mk(e,r,4),{unit:'°C',ex:`${neg(a)} − ${b} = ${neg(e)}.`})},
 (r,h)=>{const R=h?18:12,a=ri(r,-R,R),b=ri(r,-R,R);return QQ(h)('Add.',a+b,mk(a+b,r,5),{big:`${neg(a)} + ${b<0?'('+neg(b)+')':b}`,ex:`${neg(a)} + ${pn(b)} = ${neg(a+b)}.`})},
 (r,h)=>{const R=h?18:10,a=ri(r,-R,R),b=ri(r,-R,R);return QQ(h)('Subtract.',a-b,mk(a-b,r,5),{big:`${neg(a)} − ${b<0?'('+neg(b)+')':b}`,ex:b<0?`Subtracting a negative means adding: ${neg(a)} + ${-b} = ${neg(a-b)}.`:`${neg(a)} − ${b} = ${neg(a-b)}.`})},
 (r,h)=>{const a=-ri(r,h?20:5,h?90:40),b=ri(r,5,h?70:30),up=r()<.5,e=up?a+b:a-b;return QQ(h)(`${pick(r,['A submarine','A diver','A research robot','A dolphin'])} is at ${neg(a)} m, where 0 m is sea level. It ${up?'rises':'dives'} ${b} m. What is its new position, in meters?`,e,mk(e,r,6),{unit:'m',ex:`${neg(a)} ${up?'+':'−'} ${b} = ${neg(e)} m.`})},
 (r,h)=>{const n=pick(r,PEOPLE),a=ri(r,5,h?60:30),b=ri(r,5,h?80:40),dep=r()<.5,e=dep?b-a:-a-b;return QQ(h)(`${n}'s account balance is −$${a} (money owed). ${dep?`A deposit of $${b} is made`:`A withdrawal of $${b} is made`}. What is the balance now, in dollars?`,e,mk(e,r,6),{ex:`${neg(-a)} ${dep?'+':'−'} ${b} = ${neg(e)}.`})},
 (r,h)=>{const s=new Set(),most=r()<.5;while(s.size<4)s.add(h?ri(r,-20,-1):ri(r,-15,15));const v=[...s],a=most?Math.max(...v):Math.min(...v);return MC(`Which number is the ${most?'greatest':'least'}?`,a,shuf(v.slice(),r),{ex:`On a number line, numbers farther ${most?'right':'left'} are ${most?'greater':'less'}. So ${neg(a)} is the ${most?'greatest':'least'}.`})},
 (r,h)=>{const both=h&&r()<.4;let a=-ri(r,2,h?20:9),b=both?-ri(r,2,20):ri(r,2,h?20:9);if(a===b)b=both?b-1:b+1;if(!both&&r()<.5)[a,b]=[b,a];const d=Math.abs(a-b);return QQ(h)(`On a number line, how far apart are ${neg(a)} and ${neg(b)}?`,d,mk(d,r,4,1),{ex:`The distance is the bigger number minus the smaller one: ${neg(Math.max(a,b))} − ${pn(Math.min(a,b))} = ${d}.`})},
 (r,h)=>{const hi=ri(r,h?-2:2,h?12:14),lo=-ri(r,3,h?25:12),d=hi-lo;return QQ(h)(`The highest temperature in ${pick(r,COLD)} this week was ${neg(hi)}°C and the lowest was ${neg(lo)}°C. How many degrees warmer was the high than the low?`,d,mk(d,r,4,1),{unit:'degrees',ex:`${neg(hi)} − ${pn(lo)} = ${neg(hi)} + ${-lo} = ${d}.`})},
 (r,h)=>{const n=pick(r,PEOPLE),R=h?15:9;let a,b,c;do{a=ri(r,-R,R);b=ri(r,-R,R);c=ri(r,-R,R)}while(!a||!b||!c||[a,b,c].every(x=>x>0)||[a,b,c].every(x=>x<0));const t=a+b+c;return QQ(h)(`In a game, ${n} scores ${neg(a)} points in round 1, ${neg(b)} in round 2 and ${neg(c)} in round 3. What is the total score?`,t,mk(t,r,5),{ex:`${neg(a)} + ${pn(b)} = ${neg(a+b)}, then ${neg(a+b)} + ${pn(c)} = ${neg(t)}.`})},
 (r,h)=>{const R=h?15:9,a=ri(r,-R,R)||3,b=ri(r,-R,R)||-4,minus=h&&r()<.5,v=Math.abs(a)+(minus?-1:1)*Math.abs(b);return QQ(h)('Work it out. The bars | | mean absolute value, the distance from zero.',v,mk(v,r,4),{big:`|${neg(a)}| ${minus?'−':'+'} |${neg(b)}|`,ex:`|${neg(a)}| = ${Math.abs(a)} and |${neg(b)}| = ${Math.abs(b)}, so ${Math.abs(a)} ${minus?'−':'+'} ${Math.abs(b)} = ${neg(v)}.`})}
];

/* ---- Level 2: order of operations ---- */
const OPS_P='Work it out in the right order.';
const STUFF=[['boxes','pencils','loose pencils'],['packs','stickers','extra stickers'],['trays','muffins','extra muffins'],['bags','marbles','extra marbles'],['rows','chairs','extra chairs'],['crates','oranges','extra oranges']];
QT.ops=[
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,2,6),d=h?ri(r,1,a+b*c-1):0,v=a+b*c-d;return QQ(h)(OPS_P,v,near(v,[(a+b)*c-d,a*b+c-d,v+d,a+b+c-d,v+a],r,0),{big:`${a} + ${b} × ${c}${h?` − ${d}`:''}`,ex:`${b} × ${c} = ${b*c} first. Then ${a} + ${b*c}${h?` − ${d}`:''} = ${v}.`})},
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,h?4:2,h?9:6),d=h?ri(r,1,c-2):0,v=h?(a+b)*(c-d):(a+b)*c;return QQ(h)(OPS_P,v,near(v,h?[a+b*(c-d),(a+b)*c-d,(a+b)*c,a+b*c-d]:[a+b*c,(a+b)*c-a,v+c,v-c],r,0),{big:h?`(${a} + ${b}) × (${c} − ${d})`:`(${a} + ${b}) × ${c}`,ex:h?`Brackets first: ${a+b} and ${c-d}. Then ${a+b} × ${c-d} = ${v}.`:`Brackets first: ${a+b}. Then ${a+b} × ${c} = ${v}.`})},
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,2,6),d=ri(r,2,5),e=h?ri(r,1,a+b*c-1):0,v=a+b*c-e;return QQ(h)(OPS_P,v,near(v,[a*d+b*c-e,(a+b)*c-e,a+b*c,v+e],r,0),{big:`${a*d} ÷ ${d} + ${b} × ${c}${h?` − ${e}`:''}`,ex:`${a*d} ÷ ${d} = ${a} and ${b} × ${c} = ${b*c}. Then ${a} + ${b*c}${h?` − ${e}`:''} = ${v}.`})},
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,2,6),v=h?a+c*c*b:a+c*c;return QQ(h)(OPS_P,v,near(v,h?[(a+c)*(a+c)*b,a+c*c+b,(a+c*c)*b,a+c*b]:[(a+c)*(a+c),a+2*c,a*c+c,a+c*c+c],r,0),{big:h?`${a} + ${c}${sup(2)} × ${b}`:`${a} + ${c}${sup(2)}`,ex:h?`Power first: ${c}${sup(2)} = ${c*c}. Then × ${b} = ${c*c*b}. Then + ${a} = ${v}.`:`Power first: ${c}${sup(2)} = ${c*c}. Then + ${a} = ${v}.`})},
 (r,h)=>{const b=ri(r,2,9),c=ri(r,2,6),a=b*c+ri(r,1,12),d=h?ri(r,2,9):0,v=a-b*c+d;return QQ(h)(OPS_P,v,near(v,[(a-b)*c+d,a-b*c-d,a-b+c+d,v+b],r,0),{big:`${a} − ${b} × ${c}${h?` + ${d}`:''}`,ex:`${b} × ${c} = ${b*c} first. Then ${a} − ${b*c}${h?` + ${d}`:''} = ${v}.`})},
 (r,h)=>{const n=pick(r,PEOPLE),[g,it,xt]=pick(r,STUFF),b=ri(r,3,9),c=ri(r,2,7),a=ri(r,2,15),d=h?ri(r,1,a+b*c-1):0,v=a+b*c-d;return QQ(h)(`${n} has ${c} ${g} with ${b} ${it} in each, plus ${a} ${xt}.${h?` Then ${d} ${it} are given away.`:''} How many ${it} does ${n} have${h?' left':' in all'}?`,v,near(v,[(a+b)*c-d,b*c-d,a+b+c-d,v+d],r,0),{ex:`${c} × ${b} = ${b*c}. Add ${a}: ${b*c+a}.${h?` Take away ${d}: ${v}.`:''}`})},
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,2,6),E=[[`${a} + ${b} × ${c}`,'The multiplication'],[`(${a} + ${b}) × ${c}`,'The addition inside the brackets'],[`${a} + ${b*c} ÷ ${c}`,'The division'],[`${a} + ${b}${sup(2)}`,'The power'],[`${a} + ${b} × ${c}${sup(2)}`,'The power'],[`(${a} + ${b})${sup(2)} ÷ ${c}`,'The addition inside the brackets']],[e,ans]=h?pick(r,E.slice(3)):pick(r,E.slice(0,4)),L=['The addition','The subtraction','The multiplication','The division','The power','The addition inside the brackets'].filter(x=>x!==ans&&!(ans==='The addition inside the brackets'&&x==='The addition'));return MC('Which step do you do first?',ans,shuf([ans,...shuf(L,r).slice(0,3)],r),{big:e,ex:`${ans==='The power'?'Powers':ans==='The multiplication'?'Multiplication':ans==='The division'?'Division':'Brackets'} come before addition and subtraction, so ${ans.toLowerCase()} is first.`})},
 (r,h)=>{const c=ri(r,1,5),b=c+ri(r,2,6),a=ri(r,2,h?9:6),d=ri(r,2,h?20:9),v=a*(b-c)+d;return QQ(h)(OPS_P,v,near(v,[a*b-c+d,v+a,a*b-c*d,a*(b-c+d)],r,0),{big:`${a} × (${b} − ${c}) + ${d}`,ex:`Brackets first: ${b} − ${c} = ${b-c}. Then ${a} × ${b-c} = ${a*(b-c)}. Then + ${d} = ${v}.`})},
 (r,h)=>{if(h){const a=ri(r,1,6),b=ri(r,1,6),s=(a+b)**2,c=ri(r,1,s-1),v=s-c;return IN(OPS_P,v,{big:`(${a} + ${b})${sup(2)} − ${c}`,ex:`Brackets first: ${a+b}. Power: ${a+b}${sup(2)} = ${s}. Then − ${c} = ${v}.`})}const a=ri(r,5,9),b=ri(r,4,9),c=ri(r,2,4),d=ri(r,2,4),v=a*b-c*d;return MC(OPS_P,v,near(v,[(a*b-c)*d,a*(b-c)*d,a*b-c-d,v+c*d],r,0),{big:`${a} × ${b} − ${c} × ${d}`,ex:`${a} × ${b} = ${a*b} and ${c} × ${d} = ${c*d}. Then ${a*b} − ${c*d} = ${v}.`})},
 (r,h)=>{const a=ri(r,2,9),b=ri(r,2,9),c=ri(r,2,6),n=pick(r,PEOPLE);if(h)return MC(`${n} worked out ${a} × ${b}${sup(2)} and got ${(a*b)**2}. What mistake did ${n} make?`,'Multiplied before applying the power',shuf(['Multiplied before applying the power','Applied the power before multiplying','Forgot to multiply','Added instead of multiplying'],r),{ex:`The power comes first: ${b}${sup(2)} = ${b*b}, then ${a} × ${b*b} = ${a*b*b}. ${n} did ${a} × ${b} = ${a*b} first and squared that.`});return MC(`${n} worked out ${a} + ${b} × ${c} and got ${(a+b)*c}. What mistake did ${n} make?`,'Added before multiplying',shuf(['Added before multiplying','Multiplied before adding','Forgot to add','Used the wrong numbers'],r),{ex:`Multiplication comes first: ${b} × ${c} = ${b*c}, then ${a} + ${b*c} = ${a+b*c}. ${n} added ${a} + ${b} first.`})},
 (r,h)=>{const b=ri(r,2,6),k=ri(r,2,9),a=b*k,c=ri(r,2,h?9:5),d=h?ri(r,1,9):0,v=k*c+d;return QQ(h)('Work it out. Division and multiplication are on the same level, so go left to right.',v,near(v,[a/(b*c)+d,a/b+c+d,v-d,v+b].filter(Number.isInteger),r,0),{big:`${a} ÷ ${b} × ${c}${h?` + ${d}`:''}`,ex:`${a} ÷ ${b} = ${k}, then ${k} × ${c} = ${k*c}${h?`, then + ${d} = ${v}`:''}.`})}
];

/* ---- Level 3: ratios and rates ---- */
const MOVE=[['car',35,75],['bus',30,60],['train',60,110],['cyclist',8,18],['runner',6,12],['boat',10,28],['plane',400,520]];
const RECIPE=[['flour','cups','cookies'],['milk','cups','pancakes'],['rice','cups','servings'],['paint','liters','fence panels'],['sand','buckets','sandcastles'],['dough','kilograms','pizzas']];
const PAIRS=[['clownfish','tangs'],['crabs','starfish'],['seals','otters'],['turtles','rays'],['kayaks','canoes'],['guitars','drums'],['cats','dogs'],['red tiles','blue tiles']];
const BUYS=['notebooks','juice boxes','granola bars','pencils','sticker sheets','apples','batteries'];
const BEADS=['beads','balloons','ribbons','tiles','cards'],COLS=['red','blue','green','yellow'];
QT.ratio=[
 (r,h)=>{const[v,lo,hi]=pick(r,MOVE);let u=ri(r,lo,hi),t=ri(r,2,6);if(h){t=pick(r,[1.5,2.5,3.5]);u=2*ri(r,Math.ceil(lo/2),Math.floor(hi/2))}const d=u*t;return QQ(h)(`A ${v} covers ${d} miles in ${t} hours. How many miles per hour is that?`,u,mk(u,r,Math.max(4,u/8|0),1),{ex:`${d} ÷ ${t} = ${u} miles per hour.`})},
 (r,h)=>{const[ing,u,pr]=pick(r,RECIPE),c=ri(r,2,5),base=2*ri(r,2,6),k=ri(r,2,5),m=h?k+.5:k,tar=base*m,v=c*m;return IN(`To make ${base} ${pr} you need ${c} ${u} of ${ing}. How many ${u} of ${ing} do you need to make ${tar} ${pr}?`,v,{ex:`${tar} ${pr} is ${m} times ${base}, so you need ${c} × ${m} = ${v} ${u}.`})},
 (r,h)=>{const[A,B]=pick(r,PAIRS);let a,b;do{a=ri(r,1,h?11:5);b=ri(r,1,h?11:9)}while(a===b||gcd(a,b)!==1);const g=ri(r,2,h?12:6),ans=`${a} : ${b}`;return MC(`A display has ${a*g} ${A} and ${b*g} ${B}. What is the ratio of ${A} to ${B} in simplest form?`,ans,mkS(ans,[`${b} : ${a}`,`${a*g} : ${b}`,`${a} : ${b*g}`,`${a+1} : ${b}`,`${a} : ${b+1}`],r),{ex:`Divide both numbers by ${g}: ${a*g} : ${b*g} = ${a} : ${b}.`})},
 (r,h)=>{const it=pick(r,BUYS),same=h&&r()<.3,U=[50,60,75,80,100,120,125,150,200];let n1=ri(r,2,6),n2=ri(r,2,8);while(n2===n1)n2=ri(r,2,8);const u1=pick(r,U);let u2=same?u1:pick(r,U);while(!same&&u2===u1)u2=pick(r,U);const ans=u1===u2?'They cost the same per item':u1<u2?'Store A':'Store B';return MC(`Store A sells ${n1} ${it} for ${money(n1*u1/100)}. Store B sells ${n2} ${it} for ${money(n2*u2/100)}. Which store has the better price per item?`,ans,shuf(['Store A','Store B','They cost the same per item'],r),{ex:`Store A: ${money(n1*u1/100)} ÷ ${n1} = ${money(u1/100)} each. Store B: ${money(n2*u2/100)} ÷ ${n2} = ${money(u2/100)} each.`})},
 (r,h)=>{const th=pick(r,BEADS),[cA,cB]=shuf(COLS.slice(),r),g=ri(r,2,h?5:4);let a,b;do{a=ri(r,1,h?9:6);b=ri(r,1,h?9:6)}while(a===b);const R=a*g,B=b*g,tot=R+B,ans=rs(R,tot);return MC(`A bag holds ${R} ${cA} ${th} and ${B} ${cB} ${th}. What is the ratio of ${cA} ${th} to all the ${th}, in simplest form?`,ans,mkS(ans,[rs(R,B),rs(tot,R),rs(B,tot),rs(R,tot+1)],r),{ex:`There are ${R} + ${B} = ${tot} ${th} in all. ${R} : ${tot} simplifies to ${ans}.`})},
 (r,h)=>{const[A,B]=pick(r,PAIRS);let a,b;do{a=ri(r,2,6);b=ri(r,2,9)}while(a===b||gcd(a,b)!==1);const k=ri(r,2,h?9:6),rev=h&&r()<.5,v=rev?a*k:b*k,known=rev?b*k:a*k;return QQ(h)(`The ratio of ${A} to ${B} is ${a} : ${b}. If there are ${known} ${rev?B:A}, how many ${rev?A:B} are there?`,v,mk(v,r,Math.max(3,k),1),{ex:`${known} is ${k} times ${rev?b:a}, so multiply ${rev?a:b} by ${k}: ${v}.`})},
 (r,h)=>{const[v,lo,hi]=pick(r,MOVE.filter(x=>x[0]!=='plane')),u=2*ri(r,Math.ceil(lo/2),Math.floor(hi/2)),t=h?pick(r,[.5,1.5,2.5]):ri(r,2,5),d=u*t;return h?IN(`A ${v} travels at ${u} miles per hour. How many minutes does it take to go ${d} miles?`,t*60,{ex:`${d} ÷ ${u} = ${t} hours, and ${t} × 60 = ${t*60} minutes.`}):MC(`A ${v} travels at ${u} miles per hour. How many hours does it take to go ${d} miles?`,t,mk(t,r,2,1),{ex:`${d} ÷ ${u} = ${t} hours.`})},
 (r,h)=>{const it=pick(r,BUYS),n=ri(r,3,h?12:8),u=pick(r,[25,50,75,125,150,175,225,250]),tot=n*u;return h?IN(`${n} ${it} cost ${money(tot/100)}. How many dollars does one cost?`,u/100,{ex:`${money(tot/100)} ÷ ${n} = ${money(u/100)}.`}):MC(`${n} ${it} cost ${money(tot/100)}. How much does one cost?`,money(u/100),mkS(money(u/100),[...new Set([u+25,u+50,u+100,u-25,u*2,u*3,n*u/2,tot/n*2].filter(x=>x>0&&x!==u))].map(x=>money(x/100)),r),{ex:`${money(tot/100)} ÷ ${n} = ${money(u/100)}.`})},
 (r,h)=>{const k=pick(r,[2,5,10,20,25,50]),d=ri(r,3,h?18:9),a=pick(r,['hiking trail','ferry route','coast road']);return h?IN(`On a map, 1 cm stands for ${k} km. A ${a} is ${d*k} km long in real life. How long is it on the map, in cm?`,d,{ex:`${d*k} ÷ ${k} = ${d} cm.`}):MC(`On a map, 1 cm stands for ${k} km. On the map a ${a} is ${d} cm long. How long is it in real life, in km?`,d*k,mk(d*k,r,Math.max(4,k),1),{ex:`${d} × ${k} = ${d*k} km.`})},
 (r,h)=>{const[x,y]=shuf(PEOPLE.slice(),r),a=ri(r,1,5);let b;do{b=ri(r,2,7)}while(b===a);const u=pick(r,[2,3,4,5,10]),tot=(a+b)*u,v=h?Math.abs(a-b)*u:a*u;return QQ(h)(`${x} and ${y} share $${tot} in the ratio ${a} : ${b}. ${h?'How many more dollars does the bigger share get than the smaller share?':`How many dollars does ${x} get?`}`,v,mk(v,r,Math.max(3,u),1),{ex:`${a} + ${b} = ${a+b} parts. $${tot} ÷ ${a+b} = $${u} per part. ${h?`The shares are ${a*u} and ${b*u}, which differ by $${v}.`:`${x} gets ${a} × ${u} = $${v}.`}`})}
];

/* ---- Level 4: percents ---- */
const ITEMS=[['pair of sneakers',[40,60,80,120]],['hoodie',[20,40,60,80]],['backpack',[20,40,60]],['pair of headphones',[40,60,80,100,120]],['skateboard',[60,80,100,120]],['video game',[40,60]],['jacket',[60,80,100,120,140]],['scooter',[80,100,120,160,200]]];
const PLACES=[['town','people'],['school','students'],['aquarium','visitors a day'],['video','views']];
const FALLS=[['pond','fish'],['store','customers a day'],['team','fans at each game'],['library','books']];
const pcs=(r,h)=>pick(r,h?[15,35,45,55,65,85]:[10,20,25,30,40,50]);
QT.pct=[
 (r,h)=>{const[it,P]=pick(r,ITEMS),p=pcs(r,h),pr=pick(r,P),off=p*pr/100,sale=pr-off;return h?IN(`A ${it} costs $${pr} and is ${p}% off. What is the sale price, in dollars?`,sale,{ex:`${p}% of $${pr} is $${off}. $${pr} − $${off} = $${sale}.`}):MC(`A ${it} costs $${pr} and is ${p}% off. What is the sale price?`,`$${sale}`,mkS(`$${sale}`,[`$${off}`,`$${pr-p}`,`$${pr+off}`,`$${sale+5}`],r),{ex:`${p}% of $${pr} is $${off}. $${pr} − $${off} = $${sale}.`})},
 (r,h)=>{const p=pick(r,[15,18,20]),b=pick(r,[20,40,50,60,80]),tip=p*b/100,sv=pick(r,['meal','taxi ride','haircut','pizza delivery']);return h?IN(`Your ${sv} costs $${b}. You leave ${p===18?'an':'a'} ${p}% tip. What is the total you pay, in dollars?`,b+tip,{ex:`Tip: ${p/100} × ${b} = ${money(tip)}. Total: ${money(b)} + ${money(tip)} = ${money(b+tip)}.`}):MC(`Your ${sv} costs $${b}. You leave ${p===18?'an':'a'} ${p}% tip. How much is the tip?`,money(tip),mkS(money(tip),[money(tip*2),money(p),money(b/p),money(tip+1)],r),{ex:`${p/100} × ${b} = ${money(tip)}.`})},
 (r,h)=>{const n=pick(r,PEOPLE);let w,part,p;do{w=pick(r,[20,25,40,50,80,100,200]);part=ri(r,1,w-1);p=part*100/w}while(!Number.isInteger(p)||p<5||p>95||(h&&p%10===0));return IN(`${n} got ${part} out of ${w} questions right. What percent is that?`,p,{unit:'%',ex:`${part} ÷ ${w} = ${p/100} = ${p}%.`})},
 (r,h)=>{const[it,P]=pick(r,ITEMS),pr=pick(r,P),t=pick(r,h?[6,7.5,8,9]:[5,6,8,10]),tax=pr*t/100,tot=pr+tax;return h?IN(`A ${it} costs ${money(pr)} before tax. The sales tax is ${t}%. What is the total you pay, in dollars?`,tot,{ex:`Tax: ${t/100} × ${pr} = ${money(tax)}. Total: ${money(pr)} + ${money(tax)} = ${money(tot)}.`}):MC(`A ${it} costs ${money(pr)} before tax. The sales tax is ${t}%. What is the total you pay?`,money(tot),mkS(money(tot),[money(tax),money(pr-tax),money(pr+t),money(tot+1)],r),{ex:`Tax: ${t/100} × ${pr} = ${money(tax)}. Total: ${money(pr)} + ${money(tax)} = ${money(tot)}.`})},
 (r,h)=>{const p=pick(r,h?[15,35,45,65,85]:[10,20,25,50,75]),n=pick(r,[40,60,80,120,160,200,240]),v=p*n/100;return QQ(h)(`What is ${p}% of ${n}?`,v,mk(v,r,Math.max(3,v/4|0),1),{ex:`${p}% of ${n} = ${p/100} × ${n} = ${v}.`})},
 (r,h)=>{const[pl,u]=pick(r,PLACES),n=pick(r,[200,400,500,600,800,1000]),p=pick(r,h?[15,35,45]:[5,10,20,25,50]),v=n*(100+p)/100;return QQ(h)(`A ${pl} has ${comma(n)} ${u}. The number grows by ${p}%. How many ${u} are there now?`,v,mk(v,r,Math.max(5,n/20|0),1),{ex:`${p}% of ${comma(n)} is ${comma(n*p/100)}. ${comma(n)} + ${comma(n*p/100)} = ${comma(v)}.`})},
 (r,h)=>{const[pl,u]=pick(r,FALLS),n=pick(r,[200,400,500,600,800,1000]),p=pick(r,h?[15,35,45]:[5,10,20,25,50]),v=n*(100-p)/100;return QQ(h)(`A ${pl} had ${comma(n)} ${u}. The number falls by ${p}%. How many ${u} are there now?`,v,mk(v,r,Math.max(5,n/20|0),1),{ex:`${p}% of ${comma(n)} is ${comma(n*p/100)}. ${comma(n)} − ${comma(n*p/100)} = ${comma(v)}.`})},
 (r,h)=>{const[it]=pick(r,ITEMS),p=pick(r,h?[10,20,30,40,60]:[25,50]),o=pick(r,h?[40,50,60,80,90,120,150,200]:[40,60,80,100,120,200]),sale=o*(100-p)/100;return QQ(h)(`After a ${p}% discount, a ${it} costs $${sale}. What was the original price, in dollars?`,o,near(o,[sale,sale+sale*p/100,o-p,sale+p],r,1),{ex:`The sale price is ${100-p}% of the original, so ${(100-p)/100} × original = ${sale}. Original = ${sale} ÷ ${(100-p)/100} = ${o}.`})},
 (r,h)=>{const b=pick(r,h?[8,40,200]:[2,4,5,10,20,25,50]),a=ri(r,1,b-1),p=a*100/b;return h?IN(`What percent is ${a}/${b}?`,p,{tol:.06,unit:'%',ex:`${a} ÷ ${b} = ${+(a/b).toFixed(4)}, and ${+(a/b).toFixed(4)} × 100 = ${p}%.`}):MC(`What percent is ${a}/${b}?`,`${p}%`,near(p,[100/b,a,100-p,p+10],r,1).map(x=>`${x}%`),{ex:`${a} ÷ ${b} = ${p/100}, which is ${p}%.`})},
 (r,h)=>{const pool=[40,60,80,100,120,160,200];let A,B,p,q,L,R;do{A=pick(r,pool);B=pick(r,pool);p=pcs(r,h);q=pcs(r,h);L=`${p}% of ${A}`;R=`${q}% of ${B}`}while(L===R);const x=p*A/100,y=q*B/100,ans=x===y?'They are equal':x>y?L:R;return MC('Which is greater?',ans,shuf([L,R,'They are equal'],r),{ex:`${L} = ${x} and ${R} = ${y}.`})},
 (r,h)=>{const p=pick(r,h?[125,150,175,240,0.5,2.5,4.5]:[5,8,15,25,30,45,60,75,90]),ans=String(+(p/100).toFixed(4)),wr=[String(+(p/10).toFixed(3)),String(+(p/1000).toFixed(5)),String(p)].filter(x=>x!==ans);return MC(`Write ${p}% as a decimal.`,ans,mkS(ans,wr,r),{ex:`Divide by 100: ${p} ÷ 100 = ${ans}.`})}
];

/* ---- Level 5: solving equations ---- */
const THINGS=['stickers','trading cards','shells','coins','marbles','books'];
const RENT=[['taxi','mile','miles'],['scooter rental','minute','minutes'],['kayak rental','hour','hours'],['bike rental','hour','hours']];
const EQ='Solve for x:  ';
QT.eq=[
 (r,h)=>{const x=ri(r,-6,12),b=ri(r,1,15);return IN(`${EQ}x + ${b} = ${neg(x+b)}`,x,{ex:`Subtract ${b} from both sides: x = ${neg(x)}.`})},
 (r,h)=>{const x=ri(r,-6,12),b=ri(r,1,15);return IN(`${EQ}x − ${b} = ${neg(x-b)}`,x,{ex:`Add ${b} to both sides: x = ${neg(x)}.`})},
 (r,h)=>{const x=ri(r,-6,12),a=ri(r,2,9);return IN(`${EQ}${a}x = ${neg(a*x)}`,x,{ex:`Divide both sides by ${a}: x = ${neg(x)}.`})},
 (r,h)=>{const a=ri(r,2,h?9:6),c=ri(r,-5,10),b=ri(r,1,12);return h?IN(`${EQ}x ÷ ${a} + ${b} = ${neg(c+b)}`,a*c,{ex:`Subtract ${b}: x ÷ ${a} = ${neg(c)}. Multiply by ${a}: x = ${neg(a*c)}.`}):IN(`${EQ}x ÷ ${a} = ${neg(c)}`,a*c,{ex:`Multiply both sides by ${a}: x = ${neg(a*c)}.`})},
 (r,h)=>{const x=ri(r,-6,h?15:12),a=ri(r,2,9),b=ri(r,1,h?25:15);return IN(`${EQ}${a}x + ${b} = ${neg(a*x+b)}`,x,{ex:`Subtract ${b}: ${a}x = ${neg(a*x)}. Divide by ${a}: x = ${neg(x)}.`})},
 (r,h)=>{const x=ri(r,-6,h?15:12),a=ri(r,2,9),b=ri(r,1,h?25:15);return IN(`${EQ}${a}x − ${b} = ${neg(a*x-b)}`,x,{ex:`Add ${b}: ${a}x = ${neg(a*x)}. Divide by ${a}: x = ${neg(x)}.`})},
 (r,h)=>{const x=ri(r,-4,10),a=ri(r,2,h?9:4),b=ri(r,1,h?9:6);return IN(`${EQ}${a}(x + ${b}) = ${neg(a*(x+b))}`,x,{ex:`Divide both sides by ${a}: x + ${b} = ${neg(x+b)}. Subtract ${b}: x = ${neg(x)}.`})},
 (r,h)=>{const n=pick(r,PEOPLE),th=pick(r,THINGS),gain=r()<.5,b=ri(r,3,20),x=ri(r,gain?5:b+3,40);return IN(`${n} had some ${th}. After ${gain?`getting ${b} more`:`giving away ${b}`}, ${n} has ${gain?x+b:x-b} ${th}. How many ${th} did ${n} start with?`,x,{ex:gain?`x + ${b} = ${x+b}, so x = ${x+b} − ${b} = ${x}.`:`x − ${b} = ${x-b}, so x = ${x-b} + ${b} = ${x}.`})},
 (r,h)=>{const[sv,un,uns]=pick(r,RENT),n=pick(r,PEOPLE),a=ri(r,2,h?9:5),b=ri(r,3,h?20:12),x=ri(r,2,h?15:10),c=b+a*x;return IN(`A ${sv} costs $${b} to start plus $${a} per ${un}. ${n} paid $${c} in total. How many ${uns} did ${n} use?`,x,{ex:`Subtract the starting fee: ${c} − ${b} = ${c-b}. Divide by ${a}: ${c-b} ÷ ${a} = ${x} ${uns}.`})},
 (r,h)=>{const x=ri(r,-5,12),a=ri(r,2,h?9:6),b=ri(r,1,12);return h?MC(`Which value of x makes ${a}(x + ${b}) = ${neg(a*(x+b))} true?`,x,near(x,[x+1,x-1,-x,x+b].filter(Number.isInteger),r),{ex:`Try x = ${neg(x)}: ${a} × (${neg(x)} + ${b}) = ${a} × ${pn(x+b)} = ${neg(a*(x+b))}. It works.`}):MC(`Which value of x makes ${a}x + ${b} = ${neg(a*x+b)} true?`,x,near(x,[x+1,x-1,-x,a*x+b-b].filter(z=>Number.isInteger(z)&&z!==x),r),{ex:`Try x = ${neg(x)}: ${a} × ${pn(x)} + ${b} = ${neg(a*x)} + ${b} = ${neg(a*x+b)}. It works.`})},
 (r,h)=>{const k=ri(r,2,6);let a;do{a=ri(r,2,9)}while(a===k);const c=ri(r,10,40),ty=ri(r,0,2),ph=[`${a} more than ${k} times a number is ${c}`,`${k} times the sum of a number and ${a} is ${c}`,`${a} less than ${k} times a number is ${c}`][ty],F=[`${k}x + ${a} = ${c}`,`${k}(x + ${a}) = ${c}`,`${k}x − ${a} = ${c}`],ans=F[ty],xs=['"more than" means add after multiplying: kx + a.','"times the sum" means add first, inside brackets: k(x + a).','"less than" means subtract after multiplying: kx − a.'][ty];return MC(`Which equation matches this sentence? "${ph[0].toUpperCase()+ph.slice(1)}."`,ans,shuf([ans,...F.filter(f=>f!==ans),`${a}x + ${k} = ${c}`],r),{ex:`${xs} So the equation is ${ans}.`})},
 (r,h)=>{const x=ri(r,-8,10)||3,a=ri(r,2,9),b=ri(r,1,15);return h?IN(`${EQ}−${a}x = ${neg(-a*x)}`,x,{ex:`Divide both sides by −${a}: x = ${neg(-a*x)} ÷ (−${a}) = ${neg(x)}.`}):IN(`${EQ}${b} + x = ${neg(x+b)}`,x,{ex:`Subtract ${b} from both sides: x = ${neg(x)}.`})}
];
QT.eqH=[3,4,5,6,8,9,10,11];

/* ---- Level 6: circles, triangles and prisms ---- */
const OBJ_TRI=[['triangular sail','m'],['triangular flag','cm'],['triangular garden bed','m'],['triangular pennant','cm']];
const OBJ_CIRC=[['circular pool','m'],['round trampoline','m'],['pizza','in'],['clock face','cm'],['round rug','m'],['drum top','cm']];
const PI=3.14;
QT.geo2=[
 (r,h)=>{const[o,u]=pick(r,OBJ_TRI),b=h?ri(r,5,25):2*ri(r,2,9),hh=ri(r,2,h?18:10),v=b*hh/2;return QQ(h)(`A ${o} has a base of ${b} ${u} and a height of ${hh} ${u}. What is its area?`,v,mk(v,r,8,1),{unit:`${u}²`,tol:.01,ex:`½ × ${b} × ${hh} = ${v} ${u}².`})},
 (r,h)=>{const[o,u]=pick(r,OBJ_CIRC),rr=ri(r,1,h?15:10),a=+(PI*rr*rr).toFixed(2);return IN(`A ${o} has radius ${rr} ${u}. What is its area? Use π = 3.14.`,a,{tol:.6,unit:`${u}²`,ex:`3.14 × ${rr}² = 3.14 × ${rr*rr} = ${a} ${u}².`})},
 (r,h)=>{const[o,u]=pick(r,[['bike wheel','in'],['round table','m'],['circular track','m'],['frisbee','cm']]),rr=h?ri(r,5,30):ri(r,2,15),c=+(2*PI*rr).toFixed(2);return h?IN(`A ${o} has diameter ${2*rr} ${u}. What is its circumference? Use π = 3.14.`,c,{tol:.6,unit:u,ex:`Circumference = π × diameter = 3.14 × ${2*rr} = ${c} ${u}.`}):IN(`A ${o} has radius ${rr} ${u}. What is its circumference? Use π = 3.14.`,c,{tol:.6,unit:u,ex:`2 × 3.14 × ${rr} = ${c} ${u}.`})},
 (r,h)=>{if(h){const[l,w,hh]=shuf(pick(r,[[50,40,30],[60,30,40],[80,50,40],[100,40,50],[50,30,40],[40,25,30]]).slice(),r),v=l*w*hh/1000;return IN(`A fish tank is ${l} cm long, ${w} cm wide and ${hh} cm tall. How many liters of water can it hold? (1 liter = 1,000 cm³)`,v,{art:boxArt(l,w,hh),unit:'liters',ex:`${l} × ${w} × ${hh} = ${comma(l*w*hh)} cm³. ${comma(l*w*hh)} ÷ 1,000 = ${v} liters.`})}const l=ri(r,3,12),w=ri(r,2,9),hh=ri(r,2,8),v=l*w*hh;return MC(`A box is ${l} cm long, ${w} cm wide and ${hh} cm tall. What is its volume?`,v,mk(v,r,Math.max(6,v/6|0),1),{art:boxArt(l,w,hh),unit:'cm³',ex:`${l} × ${w} × ${hh} = ${v} cm³.`})},
 (r,h)=>{const L=ri(r,3,12),b=2*ri(r,2,6),t=ri(r,2,9),A=b*t/2;if(h)return IN(`A tent is a triangular prism. Its triangular end has a base of ${b} m and a height of ${t} m, and the tent is ${L} m long. What is its volume?`,A*L,{unit:'m³',ex:`Area of the end: ½ × ${b} × ${t} = ${A} m². Volume = ${A} × ${L} = ${A*L} m³.`});return MC(`A prism has a triangular end with an area of ${A} m² and it is ${L} m long. What is its volume?`,A*L,mk(A*L,r,Math.max(5,A),1),{unit:'m³',ex:`Volume = area of the base × length = ${A} × ${L} = ${A*L} m³.`})},
 (r,h)=>{const d=2*ri(r,h?5:2,h?20:10),a=+(PI*(d/2)**2).toFixed(2);return IN(`A round table has diameter ${d} m. What is its area? Use π = 3.14.`,a,{tol:.6,unit:'m²',ex:`The radius is half the diameter: ${d} ÷ 2 = ${d/2} m. Area = 3.14 × ${d/2}² = ${a} m².`})},
 (r,h)=>{const b=2*ri(r,h?4:2,h?12:8),hh=ri(r,3,h?20:12),A=b*hh/2;return QQ(h)(`A triangle has an area of ${A} cm² and a base of ${b} cm. How tall is it?`,hh,mk(hh,r,3,1),{unit:'cm',ex:`Area = ½ × base × height, so ${A} = ½ × ${b} × height. ${A} × 2 = ${A*2}, and ${A*2} ÷ ${b} = ${hh} cm.`})},
 (r,h)=>{const w=2*ri(r,2,h?8:5),hh=ri(r,2,h?9:6),t=ri(r,2,h?8:5),v=w*hh+w*t/2;return QQ(h)(`A house wall is a rectangle ${w} m wide and ${hh} m tall with a triangle on top for the roof. The triangle is ${w} m wide and ${t} m tall. What is the total area of the wall?`,v,mk(v,r,6,1),{unit:'m²',ex:`Rectangle: ${w} × ${hh} = ${w*hh}. Triangle: ½ × ${w} × ${t} = ${w*t/2}. Total: ${v} m².`})},
 (r,h)=>{const rr=ri(r,2,h?12:8),a=+(PI*rr*rr/2).toFixed(2);return IN(`A semicircular pond has a radius of ${rr} m. What is its area? Use π = 3.14.`,a,{tol:.6,unit:'m²',ex:`A full circle: 3.14 × ${rr}² = ${+(PI*rr*rr).toFixed(2)}. Half of that is ${a} m².`})},
 (r,h)=>{const d=pick(r,[20,30,40,50,60,80,100]),n=h?ri(r,3,8):1,lap=+(PI*d).toFixed(2),v=+(lap*n).toFixed(2);return IN(`A circular running track has a diameter of ${d} m. How far does a runner go ${n===1?'in one lap':`in ${n} laps`}? Use π = 3.14.`,v,{tol:.6,unit:'m',ex:`One lap: 3.14 × ${d} = ${lap} m.${n>1?` ${n} laps: ${lap} × ${n} = ${v} m.`:''}`})}
];

/* ---- Level 7: Pythagorean theorem ---- */
const TRIP=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]],TRIP2=[...TRIP,[20,21,29],[9,40,41]];
const tri=(r,h)=>{const t=pick(r,h?TRIP2:TRIP),s=h&&t[2]<=25?ri(r,1,3):1;return t.map(x=>x*s)};
const LEG=[(c,a)=>`A ${c} ft ladder leans on a wall. Its foot is ${a} ft from the wall. How high up the wall does it reach, in feet?`,(c,a)=>`A ${c} m wire runs from the top of a pole to the ground ${a} m from the base of the pole. How tall is the pole, in meters?`,(c,a)=>`A kite string is ${c} m long and the kite is ${a} m away horizontally from the person flying it. How high is the kite, in meters?`,(c,a)=>`A ramp is ${c} ft long and stretches ${a} ft across the ground. How high is the top of the ramp, in feet?`];
const DIAG=[['TV','inches wide','inches tall','inches'],['window','feet wide','feet tall','feet'],['picture frame','cm wide','cm tall','cm'],['tablet','cm wide','cm tall','cm']];
QT.pyth=[
 (r,h)=>{const[a,b,c]=tri(r,h);return IN('How long is the longest side (the hypotenuse)?',c,{art:rightTri(a,b,'?'),ex:`${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}. √${c*c} = ${c}.`})},
 (r,h)=>{const[a,b,c]=tri(r,h),sw=r()<.5,leg=sw?a:b,oth=sw?b:a;return IN(pick(r,LEG)(c,leg),oth,{art:rightTri(leg,'?',c),ex:`${c}² − ${leg}² = ${c*c} − ${leg*leg} = ${oth*oth}. √${oth*oth} = ${oth}.`})},
 (r,h)=>{const[o,wu,hu,u]=pick(r,DIAG),t=pick(r,[[3,4,5],[5,12,13],[8,15,17]]),s=pick(r,h?[4,5,6,8,10]:[2,3,4]),[a,b,c]=t.map(x=>x*s);return IN(`A ${o} is ${a} ${wu} and ${b} ${hu}. How long is its diagonal, in ${u}?`,c,{unit:u,ex:`${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}. √${c*c} = ${c} ${u}.`})},
 (r,h)=>{const[a,b,c]=tri(r,h),ty=pick(r,[0,0,1,2]);let z=c;if(ty===1)z=c+ri(r,1,2);if(ty===2)z=c-1;const S=a*a+b*b,Z=z*z,less='No, the two shorter sides squared add up to less than the longest side squared',more='No, the two shorter sides squared add up to more than the longest side squared',yes='Yes, it is a right triangle',ans=S===Z?yes:S<Z?less:more;return MC(`A triangle has sides of ${a}, ${b} and ${z} cm. Is it a right triangle?`,ans,shuf([yes,less,more],r),{ex:`${a}² + ${b}² = ${S} and ${z}² = ${Z}. ${S===Z?'They are equal, so it is a right triangle.':'They are not equal, so it is not a right triangle.'}`})},
 (r,h)=>{const[dx,dy,d]=pick(r,h?TRIP2:TRIP),x1=ri(r,-6,6),y1=ri(r,-6,6),sx=r()<.5?1:-1,sy=r()<.5?1:-1,x2=x1+sx*dx,y2=y1+sy*dy;return IN(`On a coordinate grid, point A is at (${neg(x1)}, ${neg(y1)}) and point B is at (${neg(x2)}, ${neg(y2)}). How far apart are A and B in a straight line?`,d,{ex:`The points are ${dx} apart across and ${dy} apart up or down. ${dx}² + ${dy}² = ${dx*dx+dy*dy}, and √${dx*dx+dy*dy} = ${d}.`})},
 (r,h)=>{const[a,b,c]=tri(r,h);return h?IN(`A right triangle has squares drawn on its sides. The two smaller squares have areas ${a*a} and ${b*b}. How long is the side of the biggest square (the hypotenuse of the triangle)?`,c,{ex:`The biggest square has area ${a*a} + ${b*b} = ${c*c}, so its side is √${c*c} = ${c}.`}):IN(`A right triangle has squares drawn on its sides. The two smaller squares have areas ${a*a} and ${b*b}. What is the area of the biggest square?`,c*c,{ex:`The areas add up: ${a*a} + ${b*b} = ${c*c}.`})},
 (r,h)=>{const[a,b,c]=tri(r,h),[who,verb,u]=pick(r,[['A ship','sails','km'],['A hiker','walks','km'],['A drone','flies','m'],['A runner','jogs','blocks']]),[d1,d2]=pick(r,[['east','north'],['west','south'],['north','west'],['south','east']]);return IN(`${who} ${verb} ${a} ${u} ${d1} and then ${b} ${u} ${d2}. How far is it from where it started, in a straight line?`,c,{unit:u,ex:`${a}² + ${b}² = ${a*a+b*b}, and √${a*a+b*b} = ${c}.`})},
 (r,h)=>{if(h){let a,b;do{a=ri(r,2,12);b=ri(r,2,12)}while(Number.isInteger(Math.sqrt(a*a+b*b)));const s=a*a+b*b,c=+Math.sqrt(s).toFixed(1);return IN(`A right triangle has legs of ${a} cm and ${b} cm. How long is the hypotenuse, to the nearest tenth?`,c,{tol:.06,unit:'cm',art:rightTri(a,b,'?'),ex:`${a}² + ${b}² = ${a*a} + ${b*b} = ${s}. √${s} ≈ ${c} cm.`})}const[a,b,c]=tri(r,false);return IN(`A right triangle has legs of ${a} cm and ${b} cm. What is its perimeter?`,a+b+c,{unit:'cm',ex:`Hypotenuse: ${a}² + ${b}² = ${a*a+b*b}, √${a*a+b*b} = ${c}. Perimeter: ${a} + ${b} + ${c} = ${a+b+c} cm.`})},
 (r,h)=>{const[a,b,c]=tri(r,h),isR=(x,y,z)=>x*x+y*y===z*z,srt=s=>s.slice().sort((p,q)=>p-q),good=[a,b,c],bad=[],seen=new Set([good.join(', ')]);for(const s of shuf([[a,b,c+1],[a+1,b,c],[a,b+1,c+1],[a,b,c+2],[a+2,b,c],[a+1,b+1,c]],r)){const t=srt(s);if(!isR(...t)&&!seen.has(t.join(', '))){seen.add(t.join(', '));bad.push(t.join(', '))}if(bad.length===3)break}return MC('Which set of side lengths makes a right triangle?',good.join(', '),shuf([good.join(', '),...bad],r),{ex:`${a}² + ${b}² = ${a*a+b*b} and ${c}² = ${c*c}. They match, so ${good.join(', ')} makes a right triangle. The other sets do not fit a² + b² = c².`})},
 (r,h)=>{const[a,b,c]=tri(r,h);return r()<.5?IN('How long is the missing side?',a,{art:rightTri('?',b,c),ex:`${c}² − ${b}² = ${c*c} − ${b*b} = ${a*a}. √${a*a} = ${a}.`}):IN('How long is the missing side?',b,{art:rightTri(a,'?',c),ex:`${c}² − ${a}² = ${c*c} − ${a*a} = ${b*b}. √${b*b} = ${b}.`})}
];

/* ---- Level 8: probability ---- */
/* wrong answers for a probability question: never 1 or an improper fraction, and always enough of them */
const okF=x=>{const m=/^(\d+)\/(\d+)$/.exec(x);return x!=='1'&&(!m||+m[1]<+m[2])};
const pw=(a,w,r)=>{const g=[...new Set(w.filter(okF))].filter(x=>x!==a);const pool=['1/2','1/3','2/3','1/4','3/4','1/5','2/5','3/5','1/6','5/6','1/8','3/8'].filter(x=>x!==a&&!g.includes(x));return mkS(a,g.length>=3?g:[...g,...shuf(pool,r)],r)};
const isPrime=n=>n>1&&Array.from({length:n-2},(_,i)=>i+2).every(d=>n%d);
const CARDS_N=[['a heart',13],['a red card',26],['a king',4],['an ace',4],['a black card',26],['a club',13]],CARDS_H=[['a face card (a jack, queen or king)',12],['a red face card',6],['a card that is not a heart',39],['a 5 or a 6',8],['a queen or a heart',16]];
const EVT=[['rolling a 6 on a die',1,6],['rolling a number less than 5 on a die',2,3],['flipping heads on a coin',1,2],['picking a heart from a deck of cards',1,4],['picking a red marble when 3 of the 10 marbles in the bag are red',3,10],['a spinner with 8 equal sections landing on one of its 3 shaded sections',3,8],['picking the winning ticket out of 5 tickets',1,5],['rolling a 1 or a 2 on a die',1,3]];
const fx=(k,n)=>{const a=fr(k,n);return a!==`${k}/${n}`?` = ${a}`:''};
QT.prob=[
 (r,h)=>{const k=ri(r,1,5),E=h?[['an even number greater than 2',x=>x%2===0&&x>2],['a prime number',isPrime],['a multiple of 3',x=>x%3===0],['neither a 1 nor a 6',x=>x>1&&x<6],['a number less than 3 or greater than 4',x=>x<3||x>4]]:[[`a number greater than ${k}`,x=>x>k],[`a number less than ${k+1}`,x=>x<k+1],['an even number',x=>x%2===0],['an odd number',x=>x%2===1]],[d,f]=pick(r,E),n=[1,2,3,4,5,6].filter(f).length,a=fr(n,6);return MC(`You roll a fair six-sided die. What is the probability of rolling ${d}?`,a,pw(a,[fr(6-n,6),`${n}/${6-n}`,'1/6',fr(n+1,6),fr(n,5)].filter(x=>x!=='1'),r),{ex:`Count the numbers that work: ${n}. There are 6 numbers in all, so the probability is ${n}/6${fx(n,6)}.`})},
 (r,h)=>{const[c1,c2,c3]=shuf(['red','blue','green','yellow','purple','orange'],r);if(!h){const R=ri(r,1,8),B=ri(r,1,8),a=fr(R,R+B);return MC(`A bag has ${R} ${c1} and ${B} ${c2} marbles. What is the chance of picking ${c1}?`,a,pw(a,[`${R}/${B}`,fr(B,R+B),`1/${R+B}`,fr(R+1,R+B+1)],r),{ex:`${R} ${c1} out of ${R+B} marbles in all: ${a}.`})}const R=ri(r,1,6),B=ri(r,1,6),G=ri(r,1,6),T=R+B+G,a=fr(B+G,T);return MC(`A bag has ${R} ${c1}, ${B} ${c2} and ${G} ${c3} marbles. What is the probability of picking a marble that is NOT ${c1}?`,a,pw(a,[fr(R,T),`${B+G}/${R}`,fr(B,T),fr(G,T)],r),{ex:`${B} + ${G} = ${B+G} marbles are not ${c1}, out of ${T} in all: ${a}.`})},
 (r,h)=>{const n=pick(r,h?[8,10,12]:[4,5,6,8]),j=ri(r,1,n-1),E=h?[['a multiple of 3',x=>x%3===0],['a prime number',isPrime],['a number that is not a multiple of 2 or 3',x=>x%2&&x%3]]:[['an even number',x=>x%2===0],['an odd number',x=>x%2===1],[`a number greater than ${j}`,x=>x>j],[`a number less than ${j+1}`,x=>x<j+1]],[d,f]=pick(r,E),k=Array.from({length:n},(_,i)=>i+1).filter(f).length,a=fr(k,n);return MC(`A spinner has ${n} equal sections numbered 1 to ${n}. What is the probability that it lands on ${d}?`,a,pw(a,[fr(n-k,n),`${k}/${n-k}`,`1/${n}`,fr(k+1,n)].filter(x=>x!=='1'),r),{ex:`Count the sections that work: ${k}. There are ${n} sections in all, so the probability is ${k}/${n}${fx(k,n)}.`})},
 (r,h)=>{const[d,k]=pick(r,h?CARDS_H:CARDS_N),a=fr(k,52);return MC(`A standard deck has 52 cards. One card is picked at random. What is the probability of picking ${d}?`,a,pw(a,[fr(52-k,52),`${k}/${52-k}`,fr(k,51),fr(k+1,52),k>1?`1/${k}`:'1/13'].filter(x=>x!=='1'),r),{ex:`Count the cards that work: ${k}. There are 52 cards in all, so the probability is ${k}/52${fx(k,52)}.`})},
 (r,h)=>{const g=ri(r,2,12),b=ri(r,2,12),t=ri(r,2,6);if(h){const T=g+b+t,a=fr(g+b,T);return MC(`A group has ${g} girls, ${b} boys and ${t} teachers. One person is picked at random. What is the probability that the person is a student (a girl or a boy)?`,a,pw(a,[fr(t,T),`${g+b}/${t}`,fr(g,T),fr(b,T)],r),{ex:`${g} + ${b} = ${g+b} students out of ${T} people: ${g+b}/${T}${fx(g+b,T)}.`})}const girl=r()<.5,k=girl?g:b,T=g+b,a=fr(k,T);return MC(`A class has ${g} girls and ${b} boys. One student is picked at random. What is the probability that it is a ${girl?'girl':'boy'}?`,a,pw(a,[fr(T-k,T),`${k}/${T-k}`,`1/${T}`,fr(k+1,T+1)],r),{ex:`${k} of the ${T} students: ${k}/${T}${fx(k,T)}.`})},
 (r,h)=>{if(h){const p=pick(r,[5,15,20,35,45,65,85]);return IN(`The chance of rain tomorrow is ${p}%. What is the chance that it does NOT rain?`,100-p,{unit:'%',ex:`The chances of rain and no rain add up to 100%. 100% − ${p}% = ${100-p}%.`})}const d=pick(r,[5,8,10,20]),n=ri(r,1,d-1),a=fr(d-n,d);return MC(`The probability of winning a raffle prize is ${n}/${d}. What is the probability of NOT winning?`,a,pw(a,[fr(n,d),`${d}/${n}`,`1/${d}`,fr(d-n+1,d)].filter(x=>x!=='1'),r),{ex:`Winning and not winning add up to 1. 1 − ${n}/${d} = ${d-n}/${d}${fx(d-n,d)}.`})},
 (r,h)=>{const n=h?3:2,E=h?[['three heads',c=>c===3],['exactly two heads',c=>c===2],['at least one head',c=>c>=1],['exactly one tail',c=>c===2],['at least two heads',c=>c>=2],['no heads',c=>c===0]]:[['two heads',c=>c===2],['exactly one head',c=>c===1],['at least one head',c=>c>=1],['two tails',c=>c===0]],[d,f]=pick(r,E);let k=0;for(let m=0;m<2**n;m++){let hd=0;for(let i=0;i<n;i++)hd+=(m>>i)&1;if(f(hd))k++}const a=fr(k,2**n),all=['1/3','2/3'];for(let i=1;i<2**n;i++)all.push(fr(i,2**n));return MC(`You flip a coin ${n===2?'twice':'three times'}. What is the probability of getting ${d}?`,a,pw(a,all.filter(x=>x!==a),r),{ex:`There are ${2**n} equally likely outcomes. ${k} ${k===1?'outcome gives':'outcomes give'} ${d}, so the probability is ${k}/${2**n}${fx(k,2**n)}.`})},
 (r,h)=>{const E=h?[()=>{const n=pick(r,[30,60,90,120]);return[`You roll a fair die ${n} times. About how many times do you expect to roll a number greater than 4?`,n/3,`2 of the 6 numbers are greater than 4, so the chance is 1/3. ${n} × 1/3 = ${n/3}.`]},()=>{const n=pick(r,[16,40,80,160]);return[`A spinner has 8 equal sections numbered 1 to 8. You spin it ${n} times. About how many times do you expect it to land on a number greater than 5?`,n*3/8,`3 of the 8 sections (6, 7 and 8) are greater than 5, so the chance is 3/8. ${n} × 3/8 = ${n*3/8}.`]}]:[()=>{const n=pick(r,[20,40,50,100,200]);return[`You flip a fair coin ${n} times. About how many heads do you expect?`,n/2,`Heads has a 1/2 chance. ${n} × 1/2 = ${n/2}.`]},()=>{const n=pick(r,[12,24,30,60,120]);return[`You roll a fair die ${n} times. About how many times do you expect to roll a 6?`,n/6,`A 6 has a 1/6 chance. ${n} × 1/6 = ${n/6}.`]}],[p,v,x]=pick(r,E)();return IN(p,v,{ex:x})},
 (r,h)=>{const t=pick(r,h?[5,6,7,8,9]:[2,3,4,10,11,12]),ways=[];for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)if(i+j===t)ways.push(`(${i}, ${j})`);const c=ways.length,a=fr(c,36);return MC(`You roll two fair dice and add the numbers. What is the probability that the sum is ${t}?`,a,pw(a,[fr(1,36),fr(c,6),fr(c+1,36),fr(1,12),fr(c,12)].filter(x=>x!=='1'),r),{ex:`There are 36 equally likely rolls. A sum of ${t} happens ${c} way${c>1?'s':''}: ${ways.join(', ')}. So ${c}/36${fx(c,36)}.`})},
 (r,h)=>{const k=h?4:3,S=shuf(EVT.slice(),r).slice(0,k),most=!h||r()<.5,val=e=>e[1]/e[2],best=S.reduce((a,b)=>(most?val(b)>val(a):val(b)<val(a))?b:a);return MC(`Which event is ${most?'most':'least'} likely?`,best[0],S.map(e=>e[0]),{ex:S.map(e=>`${e[0]}: ${fr(e[1],e[2])}`).join('; ')+`. The ${most?'biggest':'smallest'} is ${fr(best[1],best[2])}.`})},
 (r,h)=>{if(h){const ok=shuf(['0','1/3','0.8','2/5','100%','0.05','7/10'],r).slice(0,3),bad=pick(r,['1.5','5/4','−0.2','150%','3/2','−1/4']);return MC('Which of these can NOT be a probability?',bad,shuf([...ok,bad],r),{ex:`A probability is always between 0 and 1 (or between 0% and 100%). ${bad} is outside that range.`})}const imp=r()<.5,I=['rolling a 7 on a standard die','picking a green card from a standard deck of playing cards','drawing a purple marble from a bag that has only red and blue marbles'],C=['rolling a number less than 7 on a standard die','flipping a coin and getting heads or tails','picking a card that is red or black from a standard deck'],ev=pick(r,imp?I:C);return MC(`What is the probability of ${ev}?`,imp?'0':'1',shuf(['0','1','1/2','1/6'],r),{ex:imp?'It cannot happen, so the probability is 0.':'It always happens, so the probability is 1.'})}
];

/* ---- Level 9: powers and roots ---- */
const GROW=[['pond','frogs','month'],['lab dish','bacteria','hour'],['chat group','members','week']];
const AREAS=[['patio','square feet','ft'],['garden','square meters','m'],['floor tile','square centimeters','cm'],['poster','square inches','in']];
QT.expo=[
 (r,h)=>{const b=h?ri(r,2,9):ri(r,2,5),e=h?ri(r,2,b>5?3:4):ri(r,2,b>3?3:5),v=b**e;return QQ(h)('Work it out.',v,mk(v,r,Math.max(3,v/4|0),1),{big:`${b}${sup(e)}`,ex:`${Array(e).fill(b).join(' × ')} = ${v}.`})},
 (r,h)=>{const n=ri(r,2,h?20:12);return IN('Find the square root.',n,{big:`√${n*n}`,ex:`${n} × ${n} = ${n*n}.`})},
 (r,h)=>{const m=ri(r,11,99)/10,e=ri(r,3,h?8:6),v=Math.round(m*10**e);return MC(`Write ${m} × 10${sup(e)} as a normal number.`,comma(v),mkS(comma(v),[comma(v*10),comma(v/10),comma(v*100),comma(v/100)],r),{ex:`Move the decimal point ${e} places right.`})},
 (r,h)=>{const m=ri(r,11,99)/10,e=ri(r,h?5:3,h?9:6),v=Math.round(m*10**e),ans=`${m} × 10${sup(e)}`;return MC(`Write ${comma(v)} in scientific notation (a number from 1 to 10 times a power of 10).`,ans,mkS(ans,[`${m} × 10${sup(e+1)}`,`${m} × 10${sup(e-1)}`,`${+(m*10).toFixed(1)} × 10${sup(e-1)}`,`${+(m/10).toFixed(2)} × 10${sup(e+1)}`],r),{ex:`Write it as a number between 1 and 10 times a power of 10. The decimal point moves ${e} places, so ${comma(v)} = ${ans}.`})},
 (r,h)=>{const n=ri(r,2,h?20:12),sq=n*n,w=new Set();while(w.size<3){const x=ri(r,Math.max(2,sq-12),sq+12);if(x!==sq&&!Number.isInteger(Math.sqrt(x)))w.add(x)}return MC('Which of these numbers is a perfect square?',sq,shuf([sq,...w],r),{ex:`${n} × ${n} = ${sq}, so ${sq} is a perfect square. The other numbers are not the square of a whole number.`})},
 (r,h)=>{const[a,b]=pick(r,h?[[2,3],[2,4],[2,5],[3,4],[3,5],[2,6],[4,2],[3,6]]:[[2,3],[2,5],[3,4],[2,6]]),x=a**b,y=b**a,L=`${a}${sup(b)}`,R=`${b}${sup(a)}`,ans=x===y?'They are equal':x>y?L:R;return MC(`Which is larger, ${L} or ${R}?`,ans,shuf([L,R,'They are equal'],r),{ex:`${L} = ${x} and ${R} = ${y}.`})},
 (r,h)=>{const[o,u,s]=pick(r,AREAS),n=ri(r,2,h?25:12);return IN(`A square ${o} has an area of ${comma(n*n)} ${u}. How long is each side?`,n,{unit:s,ex:`The side length is the square root of the area: √${n*n} = ${n} ${s}.`})},
 (r,h)=>{let k;do{k=ri(r,3,h?150:50)}while(Number.isInteger(Math.sqrt(k)));const n=Math.floor(Math.sqrt(k)),ans=`${n} and ${n+1}`;return MC(`The number √${k} is between which two whole numbers?`,ans,mkS(ans,[`${n-1} and ${n}`,`${n+1} and ${n+2}`,`${n-2} and ${n-1}`,`${n+2} and ${n+3}`].filter(x=>!x.includes('-')),r),{ex:`${n}² = ${n*n} and ${n+1}² = ${(n+1)**2}. ${k} is between ${n*n} and ${(n+1)**2}, so √${k} is between ${n} and ${n+1}.`})},
 (r,h)=>{if(h){const b=ri(r,2,9),e1=ri(r,2,6),e2=ri(r,2,6);return IN(`Write ${b}${sup(e1)} × ${b}${sup(e2)} as one power of ${b}. What is the new exponent?`,e1+e2,{ex:`${b}${sup(e1)} has ${e1} factors of ${b} and ${b}${sup(e2)} has ${e2} more, so there are ${e1} + ${e2} = ${e1+e2} factors. The exponent is ${e1+e2}.`})}const e=ri(r,2,7);return MC(`Write 10${sup(e)} as a normal number.`,comma(10**e),mkS(comma(10**e),[comma(10**(e-1)),comma(10**(e+1)),comma(10*e)],r),{ex:`10${sup(e)} is 1 followed by ${e} zeros: ${comma(10**e)}.`})},
 (r,h)=>{if(h){let a,b,v;do{a=ri(r,3,6);b=ri(r,2,9);v=a**3-b*b}while(v<0);return IN('Work it out.',v,{big:`${a}${sup(3)} − ${b}${sup(2)}`,ex:`${a}${sup(3)} = ${a**3} and ${b}${sup(2)} = ${b*b}. ${a**3} − ${b*b} = ${v}.`})}const a=ri(r,2,9),b=ri(r,2,9),v=a*a+b*b;return MC('Work it out.',v,near(v,[(a+b)*(a+b),2*a+2*b,a*b,v+a],r,0),{big:`${a}${sup(2)} + ${b}${sup(2)}`,ex:`${a}${sup(2)} = ${a*a} and ${b}${sup(2)} = ${b*b}. ${a*a} + ${b*b} = ${v}.`})},
 (r,h)=>{const[th,un,per]=pick(r,GROW),m=h?3:2,s=pick(r,h?[2,3,5]:[1,2,3,5]),e=ri(r,2,h?4:5),v=s*m**e;return IN(`A ${th} starts with ${s} ${un}. The number ${m===2?'doubles':'triples'} every ${per}. How many ${un} are there after ${e} ${per}s?`,v,{ex:`Multiply by ${m} each ${per}: ${s} × ${m}${sup(e)} = ${s} × ${m**e} = ${v}.`})}
];

const W3=[
{id:'int',t:'Negative numbers',d:'Add and subtract integers',sym:'±',
 learn:'Numbers below zero are <b>negative</b>. On a number line, adding moves right and subtracting moves left. Subtracting a negative is the same as adding a positive.',
 ex:'−4 + 9: start at −4 and move 9 right, landing on 5. And 3 − (−2) = 3 + 2 = 5.',
 g:mix(QT.int)},
{id:'ops',t:'Order of operations',d:'Brackets, powers, × ÷, + −',sym:'( )',
 learn:'Work in this order: <b>brackets</b> first, then <b>powers</b>, then <b>× and ÷</b> from left to right, then <b>+ and −</b> from left to right.',
 ex:'3 + 4 × 2 = 3 + 8 = 11, not 14. But (3 + 4) × 2 = 14.',
 g:mix(QT.ops)},
{id:'ratio',t:'Ratios and rates',d:'Unit rates, recipes and scaling',sym:':',
 learn:'A <b>ratio</b> compares two amounts, like 2 : 5. A <b>unit rate</b> tells you how much for one, like 60 miles per hour. Divide to find the unit rate, then multiply to scale up.',
 ex:'240 miles in 4 hours: 240 ÷ 4 = 60 miles per hour. In 7 hours that is 60 × 7 = 420 miles.',
 g:mix(QT.ratio)},
{id:'pct',t:'Percents',d:'Discounts, tips and tax',sym:'%',
 learn:'Percent means "out of 100". To find 30% of a number, multiply by 0.30. A discount is subtracted from the price; a tip or tax is added.',
 ex:'30% off a $60 pair of shoes: 0.30 × 60 = $18 off, so you pay $42.',
 g:mix(QT.pct)},
{id:'eq',t:'Solving equations',d:'One-step and two-step equations',sym:'x=',
 learn:'An equation is a balance. To find x, undo what was done to it, doing the <b>same thing to both sides</b>. Undo adding and subtracting first, then multiplying and dividing.',
 ex:'3x + 5 = 20. Subtract 5: 3x = 15. Divide by 3: x = 5.',
 g:mix(QT.eq,QT.eqH)},
{id:'geo2',t:'Circles, triangles and prisms',d:'Area and volume formulas',sym:'π',
 learn:'Triangle area = ½ × base × height. Circle area = π × r², where π ≈ 3.14. Circumference = 2 × π × r. Prism volume = area of base × height.',
 ex:'A pizza with radius 10 cm has area 3.14 × 10 × 10 = 314 cm².',
 g:mix(QT.geo2)},
{id:'pyth',t:'Pythagorean theorem',d:'Find a missing side of a right triangle',sym:'a²',
 learn:'In a right triangle, the two short sides (legs) <b>a</b> and <b>b</b> and the long side (hypotenuse) <b>c</b> always fit <b>a² + b² = c²</b>.',
 ex:'Legs 6 and 8: 36 + 64 = 100, and √100 = 10. The hypotenuse is 10.',
 g:mix(QT.pyth)},
{id:'prob',t:'Probability',d:'Chance as a fraction',sym:'⚄',
 learn:'Probability = <b>ways it can happen ÷ all possible outcomes</b>. It is always between 0 (impossible) and 1 (certain).',
 ex:'Rolling a 5 or 6 on a die: 2 good outcomes out of 6, so 2/6 = 1/3.',
 g:mix(QT.prob)},
{id:'expo',t:'Powers and roots',d:'Exponents, square roots and big numbers',sym:'√',
 learn:'2⁵ means 2 × 2 × 2 × 2 × 2 = 32. A <b>square root</b> undoes squaring: √144 = 12 because 12 × 12 = 144. Scientific notation writes huge numbers as a number times a power of 10.',
 ex:'3.2 × 10⁴ = 3.2 × 10,000 = 32,000.',
 g:mix(QT.expo)}
];

/* ---------- WORLD 4: Open Ocean, Algebra 1 and Geometry ---------- */
const W4=[
{id:'slope',t:'Slope',d:'Rate of change from graphs and data',sym:'m',tool:'slope',
 learn:'Slope tells you how steep a line is: <b>rise ÷ run</b>, or the change in y divided by the change in x. Positive slope goes up, negative goes down. In real life it is a rate, like dollars per hour or percent per hour.',
 ex:'Points (2, 3) and (6, 11): rise 11 − 3 = 8, run 6 − 2 = 4, slope 8 ÷ 4 = 2.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const x1=ri(r,-4,0),y1=ri(r,-4,1),dx=ri(r,1,4),dy=ri(r,-4,4)||2,m=fr(dy,dx);return MC('What is the slope of this line?',m,mkS(m,[fr(dx,dy),fr(-dy,dx),String(dy),fr(dy+1,dx)],r),{art:plot({fns:[{f:x=>y1+dy/dx*(x-x1)}],pts:[[x1,y1],[x1+dx,y1+dy]]}),ex:`Rise ${neg(dy)}, run ${dx}: slope ${neg(dy)} ÷ ${dx} = ${m}.`})}
  if(t===1){const x1=ri(r,-5,5),y1=ri(r,-5,5),m=ri(r,-4,4)||3,dx=ri(r,1,5);return IN(`What is the slope of the line through (${neg(x1)}, ${neg(y1)}) and (${neg(x1+dx)}, ${neg(y1+m*dx)})?`,m,{ex:`(${neg(y1+m*dx)} − ${neg(y1)}) ÷ (${neg(x1+dx)} − ${neg(x1)}) = ${neg(m*dx)} ÷ ${dx} = ${neg(m)}.`})}
  const s=pick(r,[80,90,100]),hr=ri(r,2,5),d=pick(r,[5,10,15]);return IN(`Your phone battery is at ${s}% and drops to ${s-d*hr}% after ${hr} hours of gaming. What is the slope, in percent per hour?`,-d,{ex:`(${s-d*hr} − ${s}) ÷ ${hr} = ${neg(-d)}% per hour. Negative because it goes down.`})}},
{id:'linear',t:'Linear models',d:'y = mx + b in real life',sym:'y=',
 learn:'A linear model has a <b>starting value b</b> and a <b>constant rate m</b>: y = mx + b. Plans, subscriptions and rides with a base fee plus a cost per unit are all linear.',
 ex:'A rideshare charges $2.50 plus $1.50 per mile. For 8 miles: 1.50 × 8 + 2.50 = $14.50.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const b=pick(r,[8,10,12,15]),m=pick(r,[2,3,4,5]),x=ri(r,3,12);return IN(`A streaming service costs $${b} a month plus $${m} for each movie you rent. How much do you pay in a month with ${x} rentals?`,m*x+b,{unit:'$',ex:`${m} × ${x} + ${b} = $${m*x+b}.`})}
  if(t===1){const b=2.5,m=1.5,x=ri(r,4,16),c=m*x+b;return IN(`A rideshare charges $2.50 plus $1.50 per mile. Your ride cost ${money(c)}. How many miles was it?`,x,{ex:`${money(c)} − $2.50 = ${money(c-2.5)}. Divide by $1.50: ${x} miles.`})}
  const m=ri(r,-3,3)||1,b=ri(r,-3,3),eqs=(mm,bb)=>`y = ${mm===1?'':mm===-1?'−':neg(mm)}x${bb?(bb<0?' − '+(-bb):' + '+bb):''}`;const a=eqs(m,b);return MC('Which equation matches this line?',a,mkS(a,[eqs(-m,b),eqs(m,-b||1),eqs(b||2,m),eqs(m+1,b)],r),{art:plot({fns:[{f:x=>m*x+b}],pts:[[0,b,'(0, '+neg(b)+')']]}),ex:`It crosses the y-axis at ${neg(b)} and rises ${neg(m)} for every 1 step right.`})}},
{id:'solve',t:'Multi-step equations',d:'Variables on both sides',sym:'⇌',
 learn:'Get all the x terms on one side and the numbers on the other. Then divide by the coefficient of x.',
 ex:'5x − 4 = 2x + 11. Subtract 2x: 3x − 4 = 11. Add 4: 3x = 15. Divide: x = 5.',
 g:(r,h)=>{const x=ri(r,-8,10),a=ri(r,3,9),c=ri(r,1,a-1),b=ri(r,-12,12),d=a*x+b-c*x;const s=(k,v)=>`${k===1?'':k}x ${v<0?'− '+(-v):'+ '+v}`;return IN(`Solve for x:  ${s(a,b)} = ${s(c,d)}`,x,{ex:`Subtract ${c===1?'':c}x: ${poly([[a-c,1]])} ${b<0?'− '+(-b):'+ '+b} = ${neg(d)}. So ${poly([[a-c,1]])} = ${neg(d-b)} and x = ${neg(x)}.`})}},
{id:'sys',t:'Systems of equations',d:'When do two plans cost the same?',sym:'∩',
 learn:'A system is two equations at once. The solution is where the two lines <b>cross</b>. To compare two plans, set their costs equal and solve.',
 ex:'Gym A: 30 + 10m. Gym B: 60 + 5m. Set equal: 30 + 10m = 60 + 5m, so 5m = 30 and m = 6 months.',
 g:(r,h)=>{if(r()<.6){const m=ri(r,3,12),pa=pick(r,[8,10,12,15]),pb=pa-pick(r,[3,4,5]),fa=pick(r,[0,10,20]),fb=fa+(pa-pb)*m;return IN(`Gym A charges $${fa} to join plus $${pa} a month. Gym B charges $${fb} to join plus $${pb} a month. After how many months do they cost the same?`,m,{ex:`${fa} + ${pa}m = ${fb} + ${pb}m, so ${pa-pb}m = ${fb-fa} and m = ${m}.`})}
  const x=ri(r,-5,9),y=ri(r,-5,9);return IN(`Solve the system for x:  x + y = ${neg(x+y)}  and  x − y = ${neg(x-y)}`,x,{ex:`Add the equations: 2x = ${neg(2*x)}, so x = ${neg(x)} (and y = ${neg(y)}).`})}},
{id:'expr',t:'Exponent rules',d:'Multiply, divide and power up powers',sym:'xⁿ',
 learn:'When you multiply powers with the same base, <b>add</b> the exponents. When you divide, <b>subtract</b> them. A power of a power <b>multiplies</b> them. Anything to the power 0 is 1.',
 ex:'x³ · x⁴ = x⁷.  x⁹ ÷ x² = x⁷.  (x²)⁵ = x¹⁰.',
 g:(r,h)=>{const a=ri(r,2,9),b=ri(r,2,6),t=ri(r,0,2);
  if(t===0)return IN(`Simplify x${sup(a)} · x${sup(b)} = x^?  What is the exponent?`,a+b,{big:`x${sup(a)} · x${sup(b)}`,ex:`Add the exponents: ${a} + ${b} = ${a+b}.`});
  if(t===1)return IN(`Simplify x${sup(a+b)} ÷ x${sup(b)} = x^?  What is the exponent?`,a,{big:`x${sup(a+b)} ÷ x${sup(b)}`,ex:`Subtract: ${a+b} − ${b} = ${a}.`});
  return IN(`Simplify (x${sup(a)})${sup(b)} = x^?  What is the exponent?`,a*b,{big:`(x${sup(a)})${sup(b)}`,ex:`Multiply: ${a} × ${b} = ${a*b}.`})}},
{id:'factor',t:'Factoring quadratics',d:'Turn x² + bx + c into brackets',sym:'( )²',
 learn:'To factor x² + bx + c, find two numbers that <b>multiply to c</b> and <b>add to b</b>. Then write (x + p)(x + q).',
 ex:'x² + 7x + 12: 3 × 4 = 12 and 3 + 4 = 7, so it is (x + 3)(x + 4).',
 g:(r,h)=>{let p=ri(r,-7,8)||1,q=ri(r,-7,8)||2;if(p===q)q++;const br=v=>`(x ${v<0?'− '+(-v):'+ '+v})`,a=br(p)+br(q);return MC('Factor this.',a,mkS(a,[br(-p)+br(-q),br(p)+br(-q),br(p+q)+br(p*q===0?1:1),br(p*q)+br(1)],r),{big:poly([[1,2],[p+q,1],[p*q,0]]),ex:`${neg(p)} × ${neg(q)} = ${neg(p*q)} and ${neg(p)} + ${neg(q)} = ${neg(p+q)}.`})}},
{id:'angles',t:'Angles and triangles',d:'Angle sums and geometry facts',sym:'∠',
 learn:'Angles in a triangle add to <b>180°</b>. Angles on a straight line add to 180°. Angles around a point add to 360°. An isosceles triangle has two equal base angles.',
 ex:'A triangle with angles 50° and 60° has a third angle of 180 − 50 − 60 = 70°.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const a=ri(r,25,80),b=ri(r,25,150-a);return IN('Find the missing angle in degrees.',180-a-b,{art:triAngles(a+'°',b+'°','?'),unit:'°',ex:`180 − ${a} − ${b} = ${180-a-b}°.`})}
  if(t===1){const a=ri(r,20,160);return MC(`Two angles sit on a straight line. One is ${a}°. What is the other?`,180-a,mk(180-a,r,15,1),{ex:`180 − ${a} = ${180-a}°.`})}
  const top=2*ri(r,10,70);return IN(`An isosceles triangle has a top angle of ${top}°. How big is each base angle?`,(180-top)/2,{art:triAngles('?','?',top+'°'),ex:`(180 − ${top}) ÷ 2 = ${(180-top)/2}°.`})}},
{id:'stats',t:'Statistics',d:'Mean, median and range of real data',sym:'x̄',
 learn:'The <b>mean</b> is the total divided by how many. The <b>median</b> is the middle value when sorted. The <b>range</b> is biggest minus smallest. The median is better when there is one extreme value.',
 ex:'Points in 5 games: 12, 18, 9, 22, 14. Sorted: 9, 12, 14, 18, 22. Median 14, mean 75 ÷ 5 = 15, range 13.',
 g:(r,h)=>{const n=pick(r,[5,7]),d=Array.from({length:n},()=>ri(r,4,30));const s=d.slice().sort((a,b)=>a-b),sum=d.reduce((a,b)=>a+b,0),t=ri(r,0,2);
  if(sum%n)d[0]+=n-sum%n;const s2=d.slice().sort((a,b)=>a-b),sum2=d.reduce((a,b)=>a+b,0);const txt=`A basketball player scored ${d.join(', ')} points in her last ${n} games.`;
  if(t===0)return IN(txt+' What is her mean (average) score?',sum2/n,{ex:`Total ${sum2} ÷ ${n} = ${sum2/n}.`});
  if(t===1)return IN(txt+' What is the median?',s2[(n-1)/2],{ex:`Sorted: ${s2.join(', ')}. The middle value is ${s2[(n-1)/2]}.`});
  return IN(txt+' What is the range?',s2[n-1]-s2[0],{ex:`${s2[n-1]} − ${s2[0]} = ${s2[n-1]-s2[0]}.`})}}
];

/* ---------- WORLD 5: Deep Trench, Algebra 2, Trig and Pre-calc ---------- */
const W5=[
{id:'quad',t:'Parabolas',d:'Vertex, roots and projectiles',sym:'∪',tool:'parabola',
 learn:'A quadratic graph is a <b>parabola</b>. In vertex form y = a(x − h)² + k, the turning point is (h, k). The <b>roots</b> are where it crosses the x-axis. Anything thrown through the air follows a parabola.',
 ex:'h(t) = −5t² + 20t is a ball\'s height. It lands when h = 0: −5t(t − 4) = 0, so t = 4 seconds.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const H=ri(r,-4,4)||2,K=ri(r,-4,4)||-1,a=`(${neg(H)}, ${neg(K)})`;return MC(`What is the vertex of y = (x ${H<0?'+ '+(-H):'− '+H})² ${K<0?'− '+(-K):'+ '+K}?`,a,mkS(a,[`(${neg(-H)}, ${neg(K)})`,`(${neg(K)}, ${neg(H)})`,`(${neg(H)}, ${neg(-K)})`,`(${neg(-H)}, ${neg(-K)})`],r),{art:plot({fns:[{f:x=>(x-H)**2+K}],pts:[[H,K]]}),ex:`In y = (x − h)² + k the vertex is (h, k) = ${a}.`})}
  if(t===1){const v=pick(r,[10,15,20,25,30]);return IN(`A basketball is thrown up with height h(t) = −5t² + ${v}t meters. After how many seconds does it come back down to the ground?`,v/5,{ex:`−5t² + ${v}t = 0 → −5t(t − ${v/5}) = 0, so t = ${v/5} s.`})}
  let p=ri(r,-6,6),q=ri(r,-6,6);if(p===q)q++;const lo=Math.min(p,q),hi=Math.max(p,q),a=`x = ${neg(lo)} and x = ${neg(hi)}`;return MC(`Where does y = ${poly([[1,2],[-(p+q),1],[p*q,0]])} cross the x-axis?`,a,mkS(a,[`x = ${neg(-hi)} and x = ${neg(-lo)}`,`x = ${neg(lo)} and x = ${neg(-hi)}`,`x = ${neg(p*q)} and x = ${neg(p+q)}`],r),{ex:`It factors as (x ${p<0?'+ '+(-p):'− '+p})(x ${q<0?'+ '+(-q):'− '+q}), so x = ${neg(p)} or ${neg(q)}.`})}},
{id:'disc',t:'Quadratic formula',d:'The discriminant and real solutions',sym:'Δ',
 learn:'For ax² + bx + c = 0, x = (−b ± √(b² − 4ac)) ÷ 2a. The part under the root, <b>b² − 4ac</b>, is the discriminant. Positive: 2 solutions. Zero: 1 solution. Negative: no real solutions.',
 ex:'x² − 6x + 9: b² − 4ac = 36 − 36 = 0, so there is exactly 1 solution, x = 3.',
 g:(r,h)=>{const a=ri(r,1,3),b=ri(r,-8,8),c=ri(r,-6,8),D=b*b-4*a*c;if(r()<.5)return IN(`What is the discriminant of ${poly([[a,2],[b,1],[c,0]])} = 0?`,D,{ex:`b² − 4ac = ${b*b} − ${4*a*c} = ${neg(D)}.`});return MC(`How many real solutions does ${poly([[a,2],[b,1],[c,0]])} = 0 have?`,D>0?'2':D===0?'1':'0',['0','1','2'],{ex:`b² − 4ac = ${neg(D)}, which is ${D>0?'positive':D===0?'zero':'negative'}.`})}},
{id:'growth',t:'Exponential growth',d:'Followers, money and decay',sym:'eˣ',tool:'growth',
 learn:'When something grows by the same <b>percent</b> each step, it is exponential: A = P(1 + r)ᵗ. Doubling, compound interest and viral posts grow this way. Losing a percent each step is decay.',
 ex:'500 followers doubling every month: 500 × 2⁴ = 8,000 after 4 months.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const p=pick(r,[100,250,500,1000]),n=ri(r,2,6);return IN(`Your channel has ${p} followers, and the number doubles every month. How many followers after ${n} months?`,p*2**n,{ex:`${p} × 2${sup(n)} = ${p} × ${2**n} = ${(p*2**n).toLocaleString('en-US')}.`})}
  if(t===1){const v=pick(r,[500,800,1000,1200]),y=ri(r,1,3),val=v*0.8**y;return IN(`A new phone costs $${v} and loses 20% of its value each year. What is it worth after ${y} year${y>1?'s':''}?`,+val.toFixed(2),{tol:.5,unit:'$',ex:`$${v} × 0.8${sup(y)} = ${money(val)}.`})}
  const P=pick(r,[1000,2000,5000]),rt=pick(r,[5,10]),y=2,A=P*(1+rt/100)**y;return IN(`You invest $${P} at ${rt}% interest compounded yearly. How much do you have after ${y} years?`,+A.toFixed(2),{tol:.5,unit:'$',ex:`$${P} × ${1+rt/100}² = ${money(A)}.`})}},
{id:'log',t:'Logarithms',d:'How many times do you multiply?',sym:'log',
 learn:'A logarithm answers "what power?" <b>log₂ 32 = 5</b> because 2⁵ = 32. Logs measure things that grow by multiplying: earthquakes, sound in decibels, and the pH of liquids.',
 ex:'log₁₀ 1000 = 3 because 10³ = 1000.',
 g:(r,h)=>{const b=pick(r,[2,3,10]),e=ri(r,2,b===10?6:b===3?4:8),v=b**e,s={2:'₂',3:'₃',10:'₁₀'}[b];if(r()<.7)return MC(`What is log${s} ${v.toLocaleString('en-US')}?`,e,mk(e,r,2,1),{ex:`${b}${sup(e)} = ${v.toLocaleString('en-US')}, so the log is ${e}.`});
  return IN(`A video's views double every day, starting at 1. After how many days does it reach ${(2**e).toLocaleString('en-US')} views?`,e,{ex:`log₂ ${2**e} = ${e}.`})}},
{id:'trig',t:'Right-triangle trig',d:'SOH CAH TOA',sym:'sin',
 learn:'For an angle in a right triangle: <b>sin</b> = opposite ÷ hypotenuse, <b>cos</b> = adjacent ÷ hypotenuse, <b>tan</b> = opposite ÷ adjacent. Remember SOH CAH TOA.',
 ex:'A 10 m skate ramp at 30°: height = 10 × sin 30° = 10 × 0.5 = 5 m.',
 g:(r,h)=>{const t=ri(r,0,1);
  if(t===0){const k=ri(r,1,3),[o,a,hy]=[3*k,4*k,5*k],f=pick(r,['sin','cos','tan']),ans=f==='sin'?fr(3,5):f==='cos'?fr(4,5):fr(3,4);return MC(`In this triangle, the angle θ is at the bottom left. What is ${f} θ?`,ans,mkS(ans,['3/5','4/5','3/4','4/3','5/3'],r),{art:rightTri(a,o,hy).replace('<path d="M222','<text x="78" y="134" font-size="16" font-weight="800" fill="currentColor">θ</text><path d="M222'),ex:`Opposite ${o}, adjacent ${a}, hypotenuse ${hy}. ${f} = ${f==='sin'?o+'/'+hy:f==='cos'?a+'/'+hy:o+'/'+a} = ${ans}.`})}
  const L=pick(r,[4,6,8,10,12,20]);return IN(`A skate ramp is ${L} m long and rises at 30°. How high is the top of the ramp? (sin 30° = 0.5)`,L/2,{unit:'m',ex:`${L} × sin 30° = ${L} × 0.5 = ${L/2} m.`})}},
{id:'unit',t:'Unit circle and waves',d:'Sine, cosine and sound waves',sym:'∿',tool:'sine',
 learn:'On the unit circle, cos θ is the x-coordinate and sin θ is the y-coordinate. Sine waves describe sound, light and tides. In y = A sin(Bx), <b>A</b> is the amplitude (how loud) and the period 2π ÷ B is how long one wave takes.',
 ex:'sin 30° = 1/2, cos 60° = 1/2, sin 90° = 1. For y = 3 sin(2x): amplitude 3, period π.',
 g:(r,h)=>{const t=ri(r,0,1);
  if(t===0){const T=[['sin 30°','1/2'],['sin 90°','1'],['cos 0°','1'],['cos 60°','1/2'],['sin 45°','√2/2'],['cos 30°','√3/2'],['sin 0°','0'],['cos 90°','0'],['sin 60°','√3/2']],[q,a]=pick(r,T);return MC(`What is ${q}?`,a,mkS(a,['1/2','√3/2','√2/2','0','1'],r),{big:q,ex:`From the unit circle, ${q} = ${a}.`})}
  const A=ri(r,1,5),B=pick(r,[1,2,4]),ask=r()<.5;return MC(`A sound wave is y = ${A} sin(${B===1?'':B}x). What is its ${ask?'amplitude':'period'}?`,ask?String(A):(B===1?'2π':B===2?'π':'π/2'),ask?mk(A,r,2,1).map(String):['2π','π','π/2','4π'],{art:plot({fns:[{f:x=>A*Math.sin(B*x)}],xr:[0,6.3],yr:[-6,6]}),ex:ask?`The amplitude is the number in front: ${A}.`:`Period = 2π ÷ ${B} = ${B===1?'2π':B===2?'π':'π/2'}.`})}},
{id:'func',t:'Functions',d:'Composition and inverses',sym:'f(x)',
 learn:'f(g(x)) means put x into g first, then put the answer into f. The <b>inverse</b> function undoes f: if f doubles and adds 3, the inverse subtracts 3 and halves.',
 ex:'f(x) = 2x + 3, g(x) = x². f(g(2)) = f(4) = 11.',
 g:(r,h)=>{const a=ri(r,2,5),b=ri(r,-5,6),x=ri(r,-3,4);if(r()<.6)return IN(`f(x) = ${a}x ${b<0?'− '+(-b):'+ '+b} and g(x) = x². What is f(g(${neg(x)}))?`,a*x*x+b,{ex:`g(${neg(x)}) = ${x*x}, then f(${x*x}) = ${a} × ${x*x} ${b<0?'− '+(-b):'+ '+b} = ${neg(a*x*x+b)}.`});
  const ans=`(x ${b<0?'+ '+(-b):'− '+b}) / ${a}`;return MC(`What is the inverse of f(x) = ${a}x ${b<0?'− '+(-b):'+ '+b}?`,ans,mkS(ans,[`(x ${b<0?'− '+(-b):'+ '+b}) / ${a}`,`${a}x ${b<0?'+ '+(-b):'− '+b}`,`x / ${a} ${b<0?'+ '+(-b):'− '+b}`],r),{ex:'Undo in reverse order: subtract first, then divide.'})}},
{id:'seq',t:'Sequences and series',d:'Arithmetic and geometric patterns',sym:'Σ',
 learn:'An <b>arithmetic</b> sequence adds the same amount each time: aₙ = a₁ + (n − 1)d. A <b>geometric</b> sequence multiplies: aₙ = a₁ · rⁿ⁻¹. The sum of an arithmetic series is n × (first + last) ÷ 2.',
 ex:'Save $20, then $5 more each week: week 10 you save 20 + 9 × 5 = $65.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const a=pick(r,[10,15,20,25]),d=pick(r,[2,5,10]),n=ri(r,6,15);return IN(`You save $${a} in week 1, then $${d} more than the week before each week. How much do you save in week ${n}?`,a+(n-1)*d,{ex:`${a} + (${n} − 1) × ${d} = $${a+(n-1)*d}.`})}
  if(t===1){const a=ri(r,1,5),q=pick(r,[2,3]),n=ri(r,4,7);return IN(`A geometric sequence starts ${a}, ${a*q}, ${a*q*q}, ... What is term number ${n}?`,a*q**(n-1),{ex:`${a} × ${q}${sup(n-1)} = ${a*q**(n-1)}.`})}
  const n=pick(r,[10,20,50,100]);return IN(`What is 1 + 2 + 3 + ... + ${n}?`,n*(n+1)/2,{ex:`${n} × (1 + ${n}) ÷ 2 = ${n*(n+1)/2}.`})}}
];

/* ---------- WORLD 6: The Abyss, Calculus ---------- */
const W6=[
{id:'limit',t:'Limits',d:'What value does it approach?',sym:'lim',
 learn:'A limit asks what f(x) gets close to as x gets close to a number. For smooth functions, just plug in. If you get 0/0, simplify first. As x → ∞, compare the highest powers.',
 ex:'lim (x² − 9)/(x − 3) as x → 3: factor to (x + 3), then plug in 3. The limit is 6.',
 g:(r,h)=>{const t=ri(r,0,2);
  if(t===0){const a=ri(r,-3,4),b=ri(r,-5,5),c=ri(r,1,3);return IN(`Find the limit as x → ${neg(a)} of ${poly([[c,2],[b,1],[3,0]])}`,c*a*a+b*a+3,{ex:`Smooth function, so plug in: ${neg(c*a*a+b*a+3)}.`})}
  if(t===1){const a=ri(r,1,8);return IN(`Find the limit as x → ${a} of (x² − ${a*a}) / (x − ${a})`,2*a,{ex:`(x² − ${a*a}) = (x − ${a})(x + ${a}). Cancel to get x + ${a}, then plug in: ${2*a}.`})}
  const a=ri(r,1,9),c=ri(r,1,9),ans=fr(a,c);return MC(`What is the limit as x → ∞ of (${a}x + 5) / (${c}x − 2)?`,ans,mkS(ans,[fr(c,a),'∞','0',fr(5,2)],r),{ex:`The x terms win as x grows: ${a}x / ${c}x = ${ans}.`})}},
{id:'deriv',t:'The derivative',d:'Slope of a curve at a point',sym:"f'",tool:'tangent',
 learn:'The derivative f\'(x) is the <b>slope of the tangent line</b>: the instant rate of change. If s(t) is position, s\'(t) is speed. For f(x) = x², f\'(x) = 2x.',
 ex:'For f(x) = x², the slope at x = 3 is 2 × 3 = 6. A car at s(t) = t² meters is going 6 m/s at t = 3.',
 g:(r,h)=>{const a=ri(r,-4,5);if(r()<.5)return IN(`f(x) = x². What is the slope of the tangent line at x = ${neg(a)}?`,2*a,{graph:{f:x=>x*x,df:x=>2*x,eq:'f(x) = x²',deq:"f′(x) = 2x",xr:[-6,6],yr:[-4,38],x0:a>0?a-2:a+2,mark:a,showMark:1,run:1,steps:PT(a,'x','f',a*a,2*a),done:`Your rise for a run of 1 is the slope. Is it uphill (+) or downhill (−)? Check it with the rule f′(x) = 2x, then type it in the answer box.`,walk:WPT(a,'x','f',a*a,2*a,'2x',`f′(${nf(a)}) = 2 × ${a<0?'('+nf(a)+')':a} = ${nf(2*a)}`)},ex:`f'(x) = 2x, so f'(${neg(a)}) = ${neg(2*a)}.`});
  const t=ri(r,1,6),k=pick(r,[1,2,3]);return IN(`A drone's height is s(t) = ${k===1?'':k}t² meters. How fast is it rising at t = ${t} seconds?`,2*k*t,{unit:'m/s',graph:{f:x=>k*x*x,df:x=>2*k*x,eq:`s(t) = ${k===1?'':k}t²`,deq:`s′(t) = ${2*k}t`,v:'t',fn:'s',unit:'m/s',xr:[0,7],x0:t>3?1:5,mark:t,showMark:1,run:1,steps:PT(t,'t','s',k*t*t,2*k*t),done:`The rise for 1 second is the speed in m/s. Check your count with s′(t) = ${2*k}t.`,walk:WPT(t,'t','s',k*t*t,2*k*t,`${2*k}t`,`s′(${t}) = ${2*k} × ${t} = ${2*k*t} m/s`)},ex:`s'(t) = ${2*k}t, so s'(${t}) = ${2*k*t} m/s.`})}},
{id:'power',t:'Power rule',d:'Differentiate polynomials',sym:'nxⁿ⁻¹',
 learn:'To differentiate x to a power: <b>bring the power down</b> in front and <b>subtract 1</b> from the power. The derivative of a constant is 0. Do each term separately.',
 ex:'f(x) = 3x⁴ + 2x² − 5x + 7 → f\'(x) = 12x³ + 4x − 5.',
 g:(r,h)=>{const n=ri(r,2,5),a=ri(r,1,6),b=ri(r,-6,6),c=ri(r,-9,9);const f=[[a,n],[b,1],[c,0]],d=[[a*n,n-1],[b,0]];const ans=poly(d);return MC(`Find the derivative of f(x) = ${poly(f)}`,ans,mkS(ans,[poly([[a*n,n],[b,0]]),poly([[a,n-1],[b,0]]),poly([[a*n,n-1],[b,1]]),poly([[a*(n-1),n-1],[b,0]]),poly([[a*n,n-1],[b,0],[c,0]])],r),{graph:{f:x=>a*x**n+b*x+c,df:x=>a*n*x**(n-1)+b,eq:`f(x) = ${poly(f)}`,deq:`f′(x) = ${ans}`,xr:n>3?[-1.6,1.6]:[-2.5,2.5],x0:.5,steps:[{k:'toggle',t:'Tick "Show f′(x) graph". The orange graph shows the slope of the blue curve at every point.'},{k:'mc',t:'Drag the dot to a spot where the blue curve goes uphill. Where is the orange dot?',o:['Above 0','Exactly 0','Below 0'],a:0,hint:'Uphill means positive slope.',ok:'Yes! Uphill means positive slope, so f′ is above 0.'},{k:'num',t:`Power rule: bring the power down, then subtract 1 from it. The biggest power in f is ${n}. What is the biggest power in f′?`,a:n-1,hint:`Subtract 1 from ${n}.`},...(c?[{k:'mc',t:`What happens to the plain number ${neg(c)} when you differentiate?`,o:['It stays the same','It becomes 0','It gets multiplied by x'],a:1,hint:'A plain number is a flat line. What is the slope of a flat line?',ok:'Right: a constant never changes, so its slope is 0.'}]:[])],done:'Now do the power rule on each term and pick the matching answer.',walk:[{x:.5,d:0,t:'**Split it into terms.** Differentiate each piece on its own, then add them up.',calc:`f(x) = ${poly(f)}`},{x:.5,t:`**First term: ${poly([[a,n]])}.** Bring the power ${n} down in front and multiply, then take 1 off the power.`,calc:`${poly([[a,n]])} → ${a===1?'':a+' × '}${n}x${n-1>1?sup(n-1):''} = ${poly([[a*n,n-1]])}`},...(b?[{x:.5,t:`**Next term: ${poly([[b,1]])}.** x has power 1. Bring the 1 down and x⁰ = 1, so only the number is left.`,calc:`${poly([[b,1]])} → ${neg(b)}`}]:[]),...(c?[{x:.5,t:`**The number ${neg(c)}.** A plain number is a flat line, so its slope is 0. It disappears.`,calc:`${neg(c)} → 0`}]:[]),{x:1,d:1,t:'**Put it together, then check on the graph.** The orange graph is f′. Drag the dot: the orange dot is always the slope of the blue curve.',calc:`f′(x) = ${ans}`}]},ex:`${poly([[a,n]])} → ${poly([[a*n,n-1]])}${b?`; ${poly([[b,1]])} → ${neg(b)}`:''}${c?`; ${neg(c)} → 0`:''}.`})}},
{id:'rates',t:'Motion and rates',d:'Velocity and max height of a rocket',sym:'v',
 learn:'If h(t) is height, then h\'(t) is <b>velocity</b>. At the very top of a flight the velocity is 0, so set h\'(t) = 0 to find when it peaks.',
 ex:'A model rocket: h(t) = −5t² + 40t. h\'(t) = −10t + 40 = 0 at t = 4 s. Max height h(4) = 80 m.',
 g:(r,h)=>{const v=pick(r,[20,30,40,50,60]),t=ri(r,0,2);
  if(t===0){const s=ri(r,1,v/10-1);return IN(`A model rocket's height is h(t) = −5t² + ${v}t meters. What is its velocity at t = ${s} s?`,v-10*s,{unit:'m/s',graph:RG(v,{mark:s,showMark:1,run:1,steps:PT(s,'t','h',-5*s*s+v*s,v-10*s),done:'Velocity is the slope of the height graph. Check your count with h′(t) = −10t + '+v+'.',walk:WPT(s,'t','h',-5*s*s+v*s,v-10*s,`−10t + ${v}`,`h′(${s}) = −10 × ${s} + ${v} = ${nf(v-10*s)} m/s`)}),ex:`h'(t) = −10t + ${v}. At t = ${s}: ${v-10*s} m/s.`})}
  if(t===1)return IN(`A model rocket's height is h(t) = −5t² + ${v}t meters. At what time does it reach its highest point?`,v/10,{unit:'s',graph:RG(v,{openEq:1,steps:PK('t','h','The rocket rises, stops for an instant, then falls.',`Velocity h′(t) = −10t + ${v}. At the top, −10t + ${v} = 0.`,v/10).slice(0,3),done:`Now solve −10t + ${v} = 0 to find the time of the top.`,walk:WPK('t','h',v/10,`h′(t) = −10t + ${v}`,`−10t + ${v} = 0\n${v} = 10t\nt = ${v} ÷ 10 = ${v/10} s`)}),ex:`h'(t) = −10t + ${v} = 0 → t = ${v/10} s.`});
  return IN(`A model rocket's height is h(t) = −5t² + ${v}t meters. What is its maximum height?`,v*v/20,{unit:'m',graph:RG(v,{mark:v/10,hide:'y',openEq:1,steps:PK('t','h','The rocket rises, stops for an instant, then falls.',`Solve h′(t) = −10t + ${v} = 0.`,v/10),done:'You found WHEN it peaks. Now put that time into h(t) to find HOW HIGH.',walk:WPK('t','h',v/10,`h′(t) = −10t + ${v}`,`−10t + ${v} = 0  →  t = ${v/10} s`,`h(${v/10}) = −5(${v/10})² + ${v}(${v/10})\n= −${5*v*v/100} + ${v*v/10}\n= ${v*v/20} m`)}),ex:`It peaks at t = ${v/10}. h(${v/10}) = −5(${v*v/100}) + ${v*v/10} = ${v*v/20} m.`})}},
{id:'chain',t:'Chain and product rules',d:'Derivatives of combined functions',sym:'∘',
 learn:'<b>Chain rule</b>: the derivative of f(g(x)) is f\'(g(x)) · g\'(x). Differentiate the outside, keep the inside, then multiply by the inside\'s derivative. <b>Product rule</b>: (uv)\' = u\'v + uv\'.',
 ex:'d/dx (2x + 1)³ = 3(2x + 1)² · 2 = 6(2x + 1)². d/dx sin(3x) = 3 cos(3x).',
 g:(r,h)=>{const t=ri(r,0,2),k=ri(r,2,6);
  if(t===0){const a=`${k} cos(${k}x)`;return MC(`Differentiate sin(${k}x).`,a,mkS(a,[`cos(${k}x)`,`−${k} cos(${k}x)`,`${k} sin(${k}x)`,`cos(${k}x) / ${k}`],r),{graph:{f:x=>Math.sin(k*x),df:x=>k*Math.cos(k*x),eq:`f(x) = sin(${k}x)`,deq:`f′(x) = ${a}`,xr:[-3,3],yr:[-1.6,1.6],x0:.4,steps:[{k:'drag',at:0,t:'Drag the dot to x = 0.'},{k:'num',t:'Read the slope at x = 0 from the line under the graph. What is it?',a:k,hint:'It says slope f′(x) = … under the graph.'},{k:'num',t:'A plain sin(x) wave has slope 1 at x = 0. How many times steeper is your wave there?',a:k,hint:'Divide your slope by 1.',ok:`Yes! Squeezing the wave by ${k} makes it ${k} times steeper. That is the chain rule: multiply by the inside's derivative.`}],done:'Outside: sin becomes cos. Inside: what is the derivative of the inside part? Multiply them.',walk:[{x:0,d:0,t:`**Spot the inside and outside.** sin(${k}x) is sin of something. Outside = sin( ), inside = ${k}x.`},{x:0,t:`**Look at the slope at 0.** The wave is squeezed ${k} times, so it climbs ${k} times faster than plain sin(x).`,calc:`slope at 0 = ${k}`},{x:0,d:1,t:'**Chain rule.** Derivative of the outside (keep the inside), times derivative of the inside.',calc:`outside: sin(□) → cos(□)\ninside: ${k}x → ${k}\nf′(x) = cos(${k}x) × ${k} = ${a}`},{x:.6,d:1,t:'**Check on the graph.** The orange wave is the derivative. It goes up to '+k+' and down to −'+k+', not just 1.'}]},ex:`Outside: sin → cos. Inside ${k}x has derivative ${k}.`})}
  if(t===1){const a=`${k}e${sup(k)}ˣ`.replace(sup(k)+'ˣ','^('+k+'x)');return MC(`Differentiate e^(${k}x).`,`${k}e^(${k}x)`,mkS(`${k}e^(${k}x)`,[`e^(${k}x)`,`${k}xe^(${k-1}x)`,`e^(${k}x) / ${k}`],r),{graph:{f:x=>Math.exp(k*x),df:x=>k*Math.exp(k*x),eq:`f(x) = e^(${k}x)`,deq:`f′(x) = ${k}e^(${k}x)`,xr:[-3/k,1/k],x0:-1/k,steps:[{k:'drag',at:0,t:'Drag the dot to x = 0.'},{k:'num',t:'Read the slope at x = 0 from the line under the graph. What is it?',a:k,hint:'It says slope f′(x) = … under the graph.'},{k:'num',t:'Plain eˣ has slope 1 at x = 0. What number did the inside part multiply the slope by?',a:k,hint:'Compare your slope with 1.',ok:`Yes! That extra factor is the derivative of the inside, ${k}x.`}],done:'e to a power stays the same, then multiply by the inside\'s derivative.',walk:[{x:0,d:0,t:`**Spot the inside and outside.** Outside = e^(□), inside = ${k}x.`},{x:0,t:`**Look at the slope at 0.** Plain eˣ has slope 1 at 0. This curve rises ${k} times faster.`,calc:`slope at 0 = ${k}`},{x:0,d:1,t:'**Chain rule.** e^(□) is its own derivative, then multiply by the inside\'s derivative.',calc:`outside: e^(□) → e^(□)\ninside: ${k}x → ${k}\nf′(x) = ${k}e^(${k}x)`}]},ex:`e^u stays e^u; multiply by u' = ${k}.`})}
  const a=ri(r,1,3),n=pick(r,[2,3]),x=pick(r,[0,1]);const v=n*(a*x+1)**(n-1)*a;return IN(`If f(x) = (${a===1?'':a}x + 1)${sup(n)}, what is f'(${x})?`,v,{graph:{f:t=>(a*t+1)**n,df:t=>n*a*(a*t+1)**(n-1),eq:`f(x) = (${a===1?'':a}x + 1)${sup(n)}`,deq:`f′(x) = ${n}(${a===1?'':a}x + 1)${n-1>1?sup(n-1):''} · ${a}`,xr:[-1.5,1.5],x0:x?-.5:.8,mark:x,showMark:1,steps:[{k:'drag',at:x,t:`Drag the dot to x = ${x}. Is the tangent steep there? Keep that in mind to check your answer.`},{k:'num',t:`Chain rule, step 1: the inside is ${a===1?'':a}x + 1. What is it at x = ${x}?`,a:a*x+1,hint:`Put ${x} in place of x.`},{k:'num',t:`Step 2: the outside derivative is ${n} × (inside)${n-1>1?sup(n-1):''}. What do you get?`,a:n*(a*x+1)**(n-1),hint:`${n} × ${a*x+1}${n-1>1?sup(n-1):''}`}],done:`Step 3: multiply by the derivative of the inside (${a===1?'':a}x + 1). Then type your answer.`,walk:[{x,d:0,t:`**Inside and outside.** f(x) = (□)${sup(n)} with the inside □ = ${a===1?'':a}x + 1.`},{x,t:`**Chain rule.** Power rule on the outside, keep the inside, then multiply by the inside's derivative (${a}).`,calc:`f′(x) = ${n}(${a===1?'':a}x + 1)${n-1>1?sup(n-1):''} × ${a}`},{x,d:1,t:`**Plug in x = ${x}.** Do the inside first.`,calc:`inside: ${a===1?'':a+' × '}${x} + 1 = ${a*x+1}\n${n} × ${a*x+1}${n-1>1?sup(n-1):''} × ${a} = ${v}`},{x,d:1,t:`**Check on the graph.** The orange dot under x = ${x} is at height ${v}: that's the slope of the tangent.`}]},ex:`f'(x) = ${n}(${a===1?'':a}x + 1)${n-1>1?sup(n-1):''} · ${a}. At x = ${x}: ${v}.`})}},
{id:'opt',t:'Optimization',d:'Find the biggest or best',sym:'max',
 learn:'To find a maximum or minimum, write a formula for what you want, take its derivative, set it to 0 and solve. Real uses: biggest area, least material, most profit.',
 ex:'40 m of fence for a rectangle: A = x(20 − x). A\' = 20 − 2x = 0 → x = 10. Max area 10 × 10 = 100 m².',
 g:(r,h)=>{const t=ri(r,0,1);
  if(t===0){const P=4*ri(r,5,30);return IN(`You have ${P} m of fence to build a rectangular dog run. What is the largest area you can enclose?`,(P/4)**2,{unit:'m²',graph:{f:x=>x*(P/2-x),df:x=>P/2-2*x,eq:`A(x) = x(${P/2} − x)   (x = one side in m)`,deq:`A′(x) = ${P/2} − 2x`,v:'x',fn:'A',xr:[0,P/2],x0:P/10,mark:P/4,hide:'y',openEq:1,steps:PK('x','A','Thin rectangles have tiny areas at both ends.',`Solve A′(x) = ${P/2} − 2x = 0.`,P/4),done:'You found the best side length. Now put it into A(x) to find the area.',walk:WPK('x','A',P/4,`A′(x) = ${P/2} − 2x`,`${P/2} − 2x = 0\n2x = ${P/2}\nx = ${P/4} m`,`A(${P/4}) = ${P/4} × (${P/2} − ${P/4})\n= ${P/4} × ${P/4} = ${(P/4)**2} m²\nIt's a square!`)},ex:`A square is best: side ${P/4} m, area ${(P/4)**2} m².`})}
  const s=2*ri(r,5,30);return IN(`Two numbers add up to ${s}. What is the biggest their product can be?`,(s/2)**2,{graph:{f:x=>x*(s-x),df:x=>s-2*x,eq:`P(x) = x(${s} − x)`,deq:`P′(x) = ${s} − 2x`,v:'x',fn:'P',xr:[0,s],x0:s/5,mark:s/2,hide:'y',openEq:1,steps:PK('x','P','The product is small at both ends.',`Solve P′(x) = ${s} − 2x = 0.`,s/2),done:'Now put that x into P(x) = x('+s+' − x) for the biggest product.',walk:WPK('x','P',s/2,`P′(x) = ${s} − 2x`,`${s} − 2x = 0  →  x = ${s/2}`,`P(${s/2}) = ${s/2} × (${s} − ${s/2})\n= ${s/2} × ${s/2} = ${(s/2)**2}`)},ex:`P = x(${s} − x). P' = ${s} − 2x = 0 → x = ${s/2}. Product ${s/2} × ${s/2} = ${(s/2)**2}.`})}},
{id:'integral',t:'Area under a curve',d:'Integrals and Riemann sums',sym:'∫',tool:'riemann',
 learn:'The definite integral ∫ₐᵇ f(x) dx is the <b>area under the curve</b> from a to b. You can estimate it with thin rectangles (a Riemann sum); more rectangles get closer to the exact answer.',
 ex:'Speed 2t m/s from t = 0 to 5: the area is a triangle, ½ × 5 × 10 = 25 m traveled.',
 g:(r,h)=>{const t=ri(r,0,1);
  if(t===0){const k=ri(r,1,4),b=ri(r,2,6);return IN(`Find ∫₀^${b} ${k===1?'':k}x dx, the shaded area.`,k*b*b/2,{art:plot({fns:[{f:x=>k*x}],shade:{f:x=>k*x,a:0,b},xr:[-1,8],yr:[-2,k*b+4],step:k*b>12?2:1}),ex:`It is a triangle: ½ × ${b} × ${k*b} = ${k*b*b/2}.`})}
  const v=ri(r,2,6),tt=ri(r,3,10);return IN(`A cyclist rides at a steady ${v} m/s for ${tt} seconds. Using the area under the speed graph, how far do they go?`,v*tt,{unit:'m',art:plot({fns:[{f:()=>v}],shade:{f:()=>v,a:0,b:tt},xr:[-1,12],yr:[-1,8]}),ex:`A rectangle: ${v} × ${tt} = ${v*tt} m.`})}},
{id:'anti',t:'Antiderivatives',d:'The Fundamental Theorem of Calculus',sym:'F(x)',
 learn:'Integration undoes differentiation. ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C. The <b>Fundamental Theorem</b>: ∫ₐᵇ f(x) dx = F(b) − F(a), where F is an antiderivative.',
 ex:'∫₀² 3x² dx = [x³]₀² = 8 − 0 = 8.',
 g:(r,h)=>{const t=ri(r,0,1);
  if(t===0){const n=ri(r,2,5),a=`x${sup(n+1)}/${n+1} + C`;return MC(`Find ∫ x${sup(n)} dx.`,a,mkS(a,[`${n}x${sup(n-1)} + C`,`x${sup(n+1)} + C`,`x${sup(n-1)}/${n-1} + C`,`${n+1}x${sup(n+1)} + C`],r),{ex:`Add 1 to the power (${n+1}) and divide by it.`})}
  const b=ri(r,1,4);return IN(`Find ∫₀^${b} 3x² dx.`,b**3,{ex:`An antiderivative is x³. ${b}³ − 0³ = ${b**3}.`})}}
];

const WORLDS=[
 {n:'Shallow Reef',band:'Kindergarten to 2nd grade',depth:'0 m',style:'kid',d:'Counting, place value, adding, subtracting, shapes, time, money and measuring.',lv:W1,boss:{n:'Crab King',hp:8,time:90}},
 {n:'Coral Garden',band:'3rd to 5th grade',depth:'30 m',style:'kid',d:'The times-table chart, division, fractions, decimals, area and volume.',lv:W2,boss:{n:'Times Table Shark',hp:12,time:100,chart:true}},
 {n:'Kelp Forest',band:'6th to 8th grade',depth:'200 m',style:'kid',d:'Negative numbers, ratios, percents, equations, the Pythagorean theorem and probability.',lv:W3,boss:{n:'Giant Squid',hp:10,time:110}},
 {n:'Open Ocean',band:'Algebra 1 and Geometry',depth:'1,000 m',style:'teen',d:'Slope, linear models, systems, exponents, factoring, angles and statistics, using real data.',lv:W4,boss:{n:'Hammerhead',hp:10,time:120}},
 {n:'Deep Trench',band:'Algebra 2, Trig and Pre-calc',depth:'4,000 m',style:'teen',d:'Parabolas, the quadratic formula, exponential growth, logs, trigonometry and sequences.',lv:W5,boss:{n:'Anglerfish',hp:10,time:130}},
 {n:'The Abyss',band:'Calculus',depth:'11,000 m',style:'teen',d:'Limits, derivatives, rates of change, optimization and integrals.',lv:W6,boss:{n:'The Leviathan',hp:12,time:150}}];

function mul(r){const a=ri(r,2,12),b=ri(r,2,12);return MC('Multiply.',a*b,mk(a*b,r,6,1),{big:`${a} × ${b}`,fact:[a,b]})}
return{WORLDS,ri,pick,shuf,mk,mkS,neg,fr,plot,pizza,miniChart,mul};
})();
