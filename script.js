const $=id=>document.getElementById(id);
let data={me:'',him:'',a:[]};
try{data={...data,...JSON.parse(localStorage.getItem('story')||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem('story',JSON.stringify(data))}catch(e){}};
let scene=0,run=0,t=0;

function show(n){scene=n;document.querySelectorAll('section').forEach((s,i)=>s.classList.toggle('on',i==n));scrollTo(0,0)}
function type(el,text,done){const r=run;let i=0;el.textContent='';el.onclick=()=>i=text.length;(function step(){if(r!=run)return;el.textContent=text.slice(0,++i);if(i<text.length)setTimeout(step,28);else done&&done()})()}

// sky: stars, clouds, floating hearts
const sky=$('sky'),S=sky.getContext('2d');let W,H,bits=[];
function size(){W=sky.width=innerWidth;H=sky.height=innerHeight}size();onresize=size;
const dots=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()*6]);
const floaters=Array.from({length:6},()=>({x:Math.random(),y:Math.random(),s:10+Math.random()*14}));
function burst(x=W/2,y=H/2,n=26){for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.5)*6,vy:(Math.random()-.7)*6,life:90,c:i%2?'♥':'✦'})}
function drawSky(){S.clearRect(0,0,W,H);
 for(const[x,y,p]of dots){S.globalAlpha=.4+.6*Math.abs(Math.sin(t/50+p));S.fillStyle='#fff';S.fillRect(x*W,y*H,p>4?3:1.5,p>4?3:1.5)}
 S.globalAlpha=.04;S.fillStyle='#f5a3c1';for(let i=0;i<4;i++){const x=(t*.25+i*W/3)%(W+400)-200,y=H*(.2+i*.22);S.beginPath();S.ellipse(x,y,150,32,0,0,7);S.ellipse(x+60,y-20,80,35,0,0,7);S.fill()}
 S.globalAlpha=.45;S.fillStyle='#f5a3c1';for(const f of floaters){f.y-=.0007;if(f.y<-.05)f.y=1.05;S.font=f.s+'px serif';S.fillText('♥',f.x*W+Math.sin(t/60+f.s)*14,f.y*H)}
 bits=bits.filter(b=>b.life-->0);for(const b of bits){b.x+=b.vx;b.y+=b.vy;b.vy+=.06;S.globalAlpha=b.life/90;S.fillStyle=b.c=='♥'?'#ff7fab':'#ffd58a';S.font='18px serif';S.fillText(b.c,b.x,b.y)}
 S.globalAlpha=1}

// music: a soft looping music box
let ac,timer,n=0;
function music(on){clearInterval(timer);$('mute').textContent=on?'♪ Mute':'♪ Music off';if(!on){ac&&ac.suspend();return}
 try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 const notes=[262,330,392,494,220,262,330,392,175,220,262,330,196,247,294,392];
 timer=setInterval(()=>{const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;o.frequency.value=notes[n++%16]*2;g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+1.4);o.connect(g).connect(ac.destination);o.start();o.stop(now+1.5)},430)}catch(e){}}
let playing=false;$('mute').onclick=()=>music(playing=!playing);

// letter
const LETTER='Hey, my favorite person. ❤️\n\nI know distance keeps us apart, and sometimes I wish I could just teleport to you, hold your hand, and tell you how much you mean to me.\n\nBut until that day comes, I made this little world just for us. Every little detail has a piece of my heart in it.\n\nSo, are you ready for a little adventure with me?';
$('env').onclick=()=>{if($('env').classList.contains('open'))return;$('env').classList.add('open');$('tap').hidden=true;music(playing=true);burst();const r=run;
 setTimeout(()=>{if(r!=run)return;$('env').hidden=true;$('letterBox').hidden=false;$('begin').hidden=true;type($('letter'),LETTER,()=>$('begin').hidden=false)},1700)};
$('begin').onclick=()=>show(1);

// names and three things
$('saveNames').onclick=()=>{const a=$('me').value.trim(),b=$('him').value.trim();if(!a||!b)return $('warn').textContent='Write both names first ♥';
 data.me=a;data.him=b;save();$('warn').textContent='';$('names').hidden=true;$('three').hidden=false;$('q').textContent=`${a}, what are the 3 things you love most about ${b}?`;burst()};
$('saveThree').onclick=()=>{const v=[...document.querySelectorAll('.a')].map(i=>i.value.trim());if(v.some(x=>!x))return $('warn').textContent='All three, please. He’s worth it ♥';
 data.a=v;save();$('warn').textContent='';$('three').hidden=true;$('loved').hidden=false;$('lovedTitle').textContent=`Why ${data.me} loves ${data.him}`;
 $('cards').replaceChildren(...v.map((x,i)=>{const d=document.createElement('div');d.className='glass hand';d.style.animationDelay=i*.5+'s';d.textContent='♥\n'+x;return d}));burst()};

// pixel art helpers
const G=$('game').getContext('2d'),E=$('end').getContext('2d');
const R=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
function person(c,x,y,girl,step=0){const hair=girl?'#6b2f45':'#2c1d18',top=girl?'#f27aa5':'#5b8de0';
 R(c,hair,x-5,y-18,10,girl?13:6);R(c,'#f7c9a5',x-4,y-15,8,8);R(c,hair,x-4,y-16,8,3);R(c,'#222',x-2,y-12,1,2);R(c,'#222',x+2,y-12,1,2);
 R(c,top,x-4,y-7,8,girl?8:7);R(c,'#2a2350',x-3,y+1-step,2,4);R(c,'#2a2350',x+1,y+step,2,4)}
function heart(c,x,y,col='#ff5f93'){R(c,col,x-3,y-2,3,3);R(c,col,x+1,y-2,3,3);R(c,col,x-2,y,5,2);R(c,col,x-1,y+2,3,1);R(c,col,x,y+3,1,1)}

// game
let p,q,hearts,together,inCafe,holding,keys={};
function newGame(){p={x:14,y:104};q={x:146,y:104};together=inCafe=holding=false;keys={};
 hearts=[[35,104],[50,80],[82,96],[112,76],[128,104]].map(([x,y])=>({x,y}));
 $('pad').hidden=false;$('cafe').hidden=true;$('after').hidden=true;$('hold').hidden=false}
$('toDate').onclick=()=>{newGame();$('gTitle').textContent=`${data.me} & ${data.him}’s little date`;show(2);goal()};
function goal(){$('goal').textContent=inCafe?'Table for two. Hold his hand?':together?'Together at last! Walk up to the café door.':`Find ${data.him} and collect hearts (${5-hearts.length}/5). Use arrows, WASD or the buttons.`}
const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
for(const ev of['keydown','keyup'])addEventListener(ev,e=>{const k=map[e.key]||map[e.key.toLowerCase()];if(k&&scene==2&&!inCafe){e.preventDefault();keys[k]=ev=='keydown'}});
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=false});
function drawGame(){
 if(!inCafe){
  const dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0),step=(dx||dy)?(t>>3)&1:0;
  p.x=Math.max(8,Math.min(152,p.x+dx*.8));p.y=Math.max(66,Math.min(112,p.y+dy*.8));
  if(together){q.x+=(p.x+(p.x>80?-12:12)-q.x)*.1;q.y+=(p.y-q.y)*.1}
  const had=hearts.length;hearts=hearts.filter(h=>Math.hypot(h.x-p.x,h.y-p.y)>9);if(had!=hearts.length){burst(W/2,H/2,8);goal()}
  if(!together&&Math.hypot(p.x-q.x,p.y-q.y)<14){together=true;burst();goal()}
  R(G,'#1b1d4a',0,0,160,60);for(let i=0;i<20;i++)R(G,'#fff',(i*47)%160,(i*13)%32,1,1);
  R(G,'#2f6b57',0,60,160,60);R(G,'#c99a72',0,94,160,18);R(G,'#c99a72',72,60,18,40);
  R(G,'#8d4a62',46,20,70,44);R(G,'#e66f8e',42,18,78,9);for(let x=42;x<120;x+=12)R(G,'#fdf0dc',x,27,6,4);
  for(const x of[52,96]){R(G,'#ffd58a',x,36,14,14);R(G,'#8d4a62',x+6,36,2,14)}
  R(G,'#4a2438',73,40,16,24);R(G,'#ffd58a',84,52,2,2);heart(G,81,12,'#ffd58a');
  for(const x of[18,142]){R(G,'#3a2a3a',x,40,2,24);R(G,'#ffd58a',x-3,34,8,8)}
  hearts.forEach(h=>heart(G,h.x,h.y+Math.sin(t/12+h.x)*2));
  person(G,q.x,q.y,false,together?step:0);person(G,p.x,p.y,true,step);
  if(together&&p.y<=68&&p.x>68&&p.x<94){inCafe=true;keys={};$('pad').hidden=true;$('cafe').hidden=false;goal();burst()}
 }else{
  R(G,'#7a3f52',0,0,160,120);R(G,'#4a2438',0,92,160,28);R(G,'#1b1d4a',56,12,48,32);R(G,'#fdf0dc',88,17,8,8);
  for(const x of[24,136]){R(G,'#2a1240',x,0,1,18);R(G,'#ffd58a',x-6,18,13,6)}
  person(G,55,78,true);person(G,105,78,false);
  R(G,'#b5754d',42,79,76,6);R(G,'#7d4a30',77,85,6,24);
  for(const x of[58,94]){R(G,'#fdf0dc',x,72,8,7);R(G,'#fdf0dc',x+(x<80?-2:8),74,2,3);R(G,'#ddd',x+3,66+Math.sin(t/9+x)*2,1,4)}
  R(G,'#8ab6d6',76,69,8,10);for(const[x,y]of[[76,62],[80,58],[84,63]]){R(G,'#4f9d69',x,y,1,8);R(G,'#ff5f93',x-2,y-2,4,4)}
  if(holding){R(G,'#f7c9a5',59,81,42,3);R(G,'#ffd58a',78,80,4,5);heart(G,80,50+Math.sin(t/10)*3)}
 }}
function holdHands(){if(!inCafe||holding)return;holding=true;burst();$('hold').hidden=true;$('after').hidden=false}
$('hold').onclick=$('game').onclick=holdHands;

// gift and rose
const Rz=$('rose').getContext('2d');let born=0;
$('toGift').onclick=()=>{show(3);$('gift').hidden=true;type($('says'),`${data.him}: “Wait… I almost forgot something.\n\nI have a little gift for you, ${data.me}. Close your eyes and open it when you’re ready.”`,()=>$('gift').hidden=false)};
const MSG='If I could give you one thing in this world, it would be the ability to see yourself through my eyes.\n\nMaybe then you’d understand how special you are to me.\n\nDistance might keep our hands apart for now, but it will never change how much you mean to me.\n\nI don’t just want the beautiful moments. I want the ordinary days, the random conversations, the silly jokes, the quiet nights, and every little moment in between.\n\nI want to meet you, hold your hand, look into your eyes, and finally say everything I’ve been trying to say through a screen.\n\nAnd until that day comes, I’ll keep choosing you.\n\nThis isn’t goodbye. It’s just a little reminder that our story is still being written.\n\nI love you. ❤️';
$('gift').onclick=()=>{if($('gift').classList.contains('go'))return;$('gift').classList.add('go');burst(W/2,H/2,60);const r=run;
 setTimeout(()=>{if(r!=run)return;$('gift').hidden=true;$('says').hidden=true;$('bloom').hidden=false;born=t;burst(W/2,H/3,50);
  setTimeout(()=>{if(r!=run)return;$('msg').hidden=false;type($('msg'),MSG+'\n\nYours, '+data.him,()=>$('toEnd').hidden=false)},3200)},1500)};
function drawRose(){const g=Math.min(1,(t-born)/200),c=Rz;c.clearRect(0,0,320,340);
 c.strokeStyle='#4f9d69';c.lineWidth=7;c.beginPath();c.moveTo(160,335);c.quadraticCurveTo(140,250,160,150);c.stroke();
 c.fillStyle='#4f9d69';for(const s of[-1,1]){c.beginPath();c.ellipse(153+s*38*g,260+s*14,38*g,14*g,-s*.4,0,7);c.fill()}
 c.shadowColor='#ff5f93';c.shadowBlur=25;
 [['#8f1236',92,7],['#b8173f',72,6],['#d92652',54,5],['#ee4369',36,4],['#ff6b88',20,3]].forEach(([col,r,num],i)=>{const rr=r*(.25+.75*g);c.fillStyle=col;for(let k=0;k<num;k++){const a=k/num*6.283+i*.7+(1-g)*3;c.beginPath();c.ellipse(160+Math.cos(a)*rr*.45,135+Math.sin(a)*rr*.38,rr*.65,rr*.5,a,0,7);c.fill();c.shadowBlur=0;c.strokeStyle='#ff9ab033';c.lineWidth=2;c.stroke()}})}

// finale
$('toEnd').onclick=()=>{show(4);$('sign').textContent=`${data.me} ♥ ${data.him}`;burst()};
function drawEnd(){E.clearRect(0,0,160,130);
 E.fillStyle='#fdf0dc';E.shadowColor='#ffd58a';E.shadowBlur=16;E.beginPath();E.arc(122,32,19,0,7);E.fill();E.shadowBlur=0;
 R(E,'#d9cbb5',113,26,5,4);R(E,'#d9cbb5',126,37,7,4);
 E.fillStyle='#1d3f46';E.beginPath();E.ellipse(80,150,120,48,0,0,7);E.fill();
 person(E,68,98,true);person(E,84,98,false);R(E,'#f7c9a5',72,93,8,2);
 E.drawImage($('rose'),38,82,28,30);
 for(let i=0;i<5;i++)heart(E,76+Math.sin(t/30+i*2)*(12+i*5),74-((t/4+i*15)%70))}

function reset(){run++;born=0;$('env').className='';$('env').hidden=false;$('tap').hidden=false;$('letterBox').hidden=true;
 $('names').hidden=false;$('three').hidden=true;$('loved').hidden=true;document.querySelectorAll('.a').forEach((e,i)=>e.value=data.a[i]||'');
 $('me').value=data.me;$('him').value=data.him;$('to').textContent='For '+(data.me||'my favorite person');
 $('says').hidden=false;$('gift').className='';$('bloom').hidden=true;$('msg').hidden=true;$('toEnd').hidden=true;show(0)}
$('replay').onclick=reset;
reset();
(function loop(){t++;drawSky();if(scene==2)drawGame();if(scene==3&&born)drawRose();if(scene==4)drawEnd();requestAnimationFrame(loop)})();
