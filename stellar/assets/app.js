'use strict';
/* =====================================================================
   绝地虚拟学院 — 引擎与界面（无外部依赖）
   结构：assets/data.js 数据 → 状态 → 世界渲染 → 输入与移动 → 界面与各区域活动
   ===================================================================== */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;

/* ---------------------------- 状态 ---------------------------- */
const DEF={v:1,started:false,name:'',path:2,xp:0,intro:false,met:false,breath:false,lastQuiet:'',regions:[],quiz:-1,joint:-1,balance:-1,shards:[],grad:false,rehab:[],rehabMet:false};
let S=Object.assign({},DEF);
try{const r=JSON.parse(localStorage.getItem('academy_b_jva_v1')||'null');if(r&&r.v===1)S=Object.assign({},DEF,r)}catch(e){}
let storeOK=true;try{localStorage.setItem('academy_b_jva_t','1');localStorage.removeItem('academy_b_jva_t')}catch(e){storeOK=false}
S.rehab=(S.rehab||[]).slice();
const save=()=>{try{localStorage.setItem('academy_b_jva_v1',JSON.stringify(S))}catch(e){storeOK=false}};
const rankOf=xp=>{let i=0;RANKS.forEach((r,j)=>{if(xp>=r.xp)i=j});return i};
const hallOK=()=>S.quiz>=3, trainOK=()=>S.joint>=4||S.balance>=50;

let mode='title',scene=AcademyAtlas.campus,transitioning=false;
const inRehab=()=>scene===AcademyAtlas.rehab;
const hotspots=()=>inRehab()?scene.hotspots:HS;
const P={...ws.gate,tx:null,ty:null,face:1,moving:false};
const cam={...ws.plaza};
let pending=null,near=null,ripple=null,T=0;
const keys={};

let waypoints=[];
const motionPad={x:0,y:0};
const NPCS=[
  {...ws.wellLeft,path:2,face:1,ph:0,legs:[ws.west,ws.wellLeft,ws.wellSW,ws.wellFront,ws.south]},
  {...ws.westBridge,path:0,face:-1,ph:1,legs:[ws.spine,ws.westBridge,ws.breath]},
  {...ws.eastBridge,path:1,face:1,ph:2,legs:[ws.wellBack,ws.wellNE,ws.wellRight,ws.east,ws.eastBridge,ws.train]},
  {...ws.rehab,path:0,face:-1,ph:3,legs:[ws.rehab,ws.shard0,ws.stairs]},
];

/* ---------------------------- 画布 ---------------------------- */
const cv=$('#world'),G0=cv.getContext('2d');let g=G0;
let vw=0,vh=0,dpr=1,Z=1;
const MOBILE=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
let dirty=true;
function resize(){dirty=true;dpr=Math.min(window.devicePixelRatio||1,MOBILE?2:2.5);vw=window.innerWidth;vh=window.innerHeight;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,250));if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);resize();
const zoom=()=>Math.max(
  inRehab()?clamp(vh/1100,.62,.94):clamp(Math.max(vw,vh)/1100,.62,1.22),
  vw/scene.width,vh/(scene.height*K),
);
const w2s=(x,y)=>[(x-cam.x)*Z+vw/2,(y-cam.y)*K*Z+vh/2];
const s2w=(x,y)=>[(x-vw/2)/Z+cam.x,(y-vh/2)/(K*Z)+cam.y];
const ground=()=>g.setTransform(dpr*Z,0,0,dpr*Z*K,dpr*(vw/2-cam.x*Z),dpr*(vh/2-cam.y*K*Z));
const upright=(x,y)=>{const [sx,sy]=w2s(x,y);g.setTransform(dpr*Z,0,0,dpr*Z,dpr*sx,dpr*sy)};
const screen=()=>g.setTransform(dpr,0,0,dpr,0,0);
function ell(x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU)}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function glow(x,y,r,c,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1}

/* ---- 立体物件（原点在脚底） ---- */
const SERIF='"Songti SC","STSong","Noto Serif SC",serif';
function zlabel(zh,en,y,c){g.textAlign='center';g.font='700 22px '+SERIF;const w=Math.max(g.measureText(zh).width,en.length*8.2)+36;
  g.fillStyle='rgba(7,22,29,.84)';rr(-w/2,y-25,w,46,5);g.fill();
  g.strokeStyle=c;g.globalAlpha=.49;g.lineWidth=.8;g.stroke();
  g.fillStyle=c;g.fillRect(-w/2+7,y+20,w-14,1);g.globalAlpha=1;
  g.fillStyle=c;g.fillText(zh,0,y);if(!en)return;g.font='600 9px -apple-system,"PingFang SC",sans-serif';g.fillStyle='rgba(255,255,255,.62)';g.fillText(en.split('').join(' '),0,y+15)}
function nameTag(t,y,c,a){g.textAlign='center';g.font='600 12px -apple-system,"PingFang SC",sans-serif';const w=g.measureText(t).width+14;g.globalAlpha=a*.7;g.fillStyle='#050a16';rr(-w/2,y-12,w,17,8);g.fill();g.globalAlpha=a;g.fillStyle=c;g.fillText(t,0,y+1);g.globalAlpha=1}

function drawShard(i){
  if(S.shards.includes(i))return;
  const y=-46+Math.sin(T*2+i)*6,w=Math.abs(Math.cos(T*1.3+i))*11+3;glow(0,y,34,'#c9c0ff',.55);
  g.fillStyle='#efeaff';g.beginPath();g.moveTo(0,y-20);g.lineTo(w,y);g.lineTo(0,y+20);g.lineTo(-w,y);g.closePath();g.fill();
  g.fillStyle='#a99bff';g.beginPath();g.moveTo(0,y-20);g.lineTo(w,y);g.lineTo(0,y+20);g.closePath();g.fill();
}
function drawMarker(h){ // 当前指引标记
  const y=-h-36+Math.sin(T*4)*7;g.fillStyle='#ffc46b';g.beginPath();g.moveTo(0,y+16);g.lineTo(-11,y);g.lineTo(11,y);g.closePath();g.fill();glow(0,y+4,22,'#ffc46b',.5);
}

const reduceWellMotion=matchMedia('(prefers-reduced-motion: reduce)');
function drawForceWell(){
  const t=reduceWellMotion.matches?0:T;
  const coreY=-43;
  g.save();
  g.globalCompositeOperation='screen';
  glow(0,coreY,39,'#aaf0da',.24+.06*Math.sin(t*1.8));
  g.lineWidth=1.25;
  for(let ring=0;ring<2;ring++){
    const turn=t*(ring ? .46 : -.64)+ring*Math.PI;
    g.beginPath();g.ellipse(0,coreY+ring*3,40+ring*12,13+ring*6,ring ? .27 : -.27,turn,turn+.92);
    g.strokeStyle=ring?'#a0bbd5':'#bbf5df';g.globalAlpha=.5-ring*.16;g.stroke();
  }
  for(let i=0;i<5;i++){
    const phase=t*.57+i*TAU/5;
    const radius=31+4*Math.sin(i*2.3);
    ell(Math.cos(phase)*radius,coreY+Math.sin(phase)*12,1.2,1.2);
    g.fillStyle='#d4ffe8';
    g.globalAlpha=.19+.28*(1+Math.sin(phase))*.5;g.fill();
  }
  g.restore();
}

function objective(){
  if(!S.intro)return HS[0];
  if(!S.breath)return HS.find(h=>h.id==='breath');
  if(!hallOK())return HS[2];
  if(!trainOK())return HS[3];
  return null;
}
function guideText(){
  if(inRehab())return '靠近导师或展台互动';
  if(!S.intro)return '前往 <b>原力之井</b>，聆听学院缘起';
  if(!S.breath)return '前往 <b>静息庭</b>，完成第一次修习';
  if(!hallOK())return '前往 <b>脊骨神经殿堂</b>，探索身体结构';
  if(!trainOK())return '前往 <b>绝地特训场</b>，完成一次特训';
  return '自由修习 · 已收集 <b>'+S.shards.length+'/'+SHARDS.length+'</b> 枚知识晶石';
}

function draw(){
  if(mode!=='play')return;
  Z=zoom();
  const halfWidth=vw/(2*Z),halfHeight=vh/(2*K*Z);
  cam.x=clamp(cam.x,halfWidth,scene.width-halfWidth);
  cam.y=clamp(cam.y,halfHeight,scene.height-halfHeight);
  screen();g.fillStyle='#0a141a';g.fillRect(0,0,vw,vh);
  ground();
  scene.paint(g);
  if(ripple){
    const progress=(T-ripple.t)/.72;
    if(progress>1)ripple=null;
    else{ell(ripple.x,ripple.y,10+36*progress,10+36*progress);g.strokeStyle='rgba(202,247,229,'+(.8*(1-progress))+')';g.lineWidth=2;g.stroke()}
  }
  const labels=inRehab()?scene.hotspots.map(h=>({p:h,zh:h.label,en:'',color:'#dfdbad',offset:h.id==='rehab-desk'?-106:-48})):[
    {p:ws.core,zh:'原力之井',en:'FORCE WELL',color:'#9fe3d0',offset:-102},
    {p:ws.spine,zh:'脊骨神经殿堂',en:'HALL OF SPINE & NERVE',color:'#d1bdf1',offset:-55},
    {p:ws.train,zh:'绝地特训场',en:'TRAINING GROUND',color:'#ffe0ab',offset:-63},
    {p:ws.rehab,zh:'运动复健馆',en:'MOVEMENT LAB',color:'#a9dff2',offset:-75},
    {p:ws.shoreCourt,zh:'静海观景台',en:'STILLWATER TERRACE',color:'#ffe0ab',offset:-55},
    {p:ws.northWestCourt,zh:'北湖西庭',en:'WEST LAKE COURT',color:'#bce0d7',offset:-50,hideWhenNear:true},
    {p:ws.northEastCourt,zh:'观澜亭',en:'LAKE PAVILION',color:'#e8cda0',offset:-52,hideWhenNear:true},
    {p:ws.northTerrace,zh:'听松前庭',en:'PINE TERRACE',color:'#efd6a2',offset:-51,hideWhenNear:true},
    {p:ws.breath,zh:'静息庭',en:'QUIET GARDEN',color:'#afe4cf',offset:-34},
  ];
  const player={p:P,paint:()=>{AcademyAtlas.actor(g,S.path,P.face,P.moving,T,77);if(S.name)nameTag(S.name,-90,'#fff',1)}};
  const list=inRehab()?[
    {p:scene.world.concierge,paint:()=>AcademyAtlas.actor(g,3,-1,false,T,85)},player,
  ]:[
    {p:ws.mentor,paint:()=>{AcademyAtlas.actor(g,3,-1,false,T,89);nameTag('澄一导师',-100,'#faf1cd',1)}},player,
    {p:ws.core,paint:()=>{ground();AcademyAtlas.wellCover(g);upright(ws.core.x,ws.core.y);drawForceWell()}},
    ...NPCS.map(n=>({p:n,paint:()=>AcademyAtlas.actor(g,n.path,n.face,n.moving,T+n.ph,66,.8)})),
    ...SHARDS.map((s,i)=>({p:s,paint:()=>drawShard(i)})),
  ];
  for(const entry of list.sort((a,b)=>a.p.y-b.p.y)){
    const [x,y]=w2s(entry.p.x,entry.p.y);
    if(x< -120||x>vw+120||y< -80||y>vh+160)continue;
    upright(entry.p.x,entry.p.y);entry.paint();
  }
  if(!inRehab()&&P.y<ws.gate.y-95){ground();AcademyAtlas.gateCover(g)}
  for(const item of labels){
    if(item.hideWhenNear&&Math.hypot(P.x-item.p.x,(P.y-item.p.y)*K)<116)continue;
    const [x,y]=w2s(item.p.x,item.p.y);
    if(x< -80||x>vw+80||y+item.offset*Z<114||y>vh+80)continue;
    upright(item.p.x,item.p.y);zlabel(item.zh,item.en,item.offset,item.color);
  }
  screen();
  for(let i=0;!inRehab()&&i<13;i++){
    const [baseX,baseY]=w2s(ws.core.x-370+i*57,ws.core.y+145+Math.sin(i*2.1)*240);
    g.globalAlpha=.16+.13*Math.sin(T*1.2+i);g.fillStyle='#f4d59d';
    g.fillRect(baseX+Math.sin(T*.24+i)*11,baseY+Math.sin(T*.4+i*2)*13,2,2);
  }
  g.globalAlpha=1;
  const vignette=g.createRadialGradient(vw/2,vh*.52,Math.min(vw,vh)*.28,vw/2,vh*.52,Math.max(vw,vh)*.73);
  vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'rgba(4,12,19,.55)');
  g.fillStyle=vignette;g.fillRect(0,0,vw,vh);
  const item=!inRehab()&&objective();
  if(item){
    const [x,y]=w2s(item.x,item.y);
    if(x>40&&x<vw-40&&y>115&&y<vh-96){upright(item.x,item.y);drawMarker(item.id==='core'?135:70);screen()}
    else {
      const ex=clamp(x,42,vw-42),ey=clamp(y,143,vh-118);
      g.save();g.translate(ex,ey);g.rotate(Math.atan2(y-vh*.5,x-vw*.5));g.fillStyle='#f6d49b';
      g.beginPath();g.moveTo(9,0);g.lineTo(-6,-5.5);g.lineTo(-6,5.5);g.closePath();g.fill();g.restore();
    }
  }
}

/* ---------------------------- 更新 ---------------------------- */
const busy=()=>transitioning||!$('#dlg').hidden||!$('#panel').hidden;
function travel(next,destination){
  if(transitioning||next===scene)return;
  if(!$('#panel').hidden)closePanel();
  stopWalking();ripple=null;near=null;P.moving=false;$('#act').hidden=true;
  const fade=$('#scene-fade');
  const swap=()=>{
    scene=next;
    Object.assign(P,destination);
    start();
    $('#place').textContent=inRehab()?'绝地运动复健馆':'运动复健馆 · 外庭';
    fade.classList.remove('active');
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return}
  transitioning=true;
  fade.classList.add('active');
  setTimeout(()=>{swap();setTimeout(()=>{transitioning=false},180)},180);
}
function enterRehab(){travel(AcademyAtlas.rehab,AcademyAtlas.rehab.world.arrival)}
function leaveRehab(){travel(AcademyAtlas.campus,ws.rehabReturn)}
function setDestination(end) {
  waypoints=scene.route(P,end);
  const step=waypoints.shift();
  P.tx=step?.x??null;
  P.ty=step?.y??null;
}
function stopWalking(){P.tx=null;waypoints=[];pending=null}
function update(dt){
  T+=dt;
  let vx=0,vy=0;
  if(!busy()){
    vx=motionPad.x+(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
    vy=motionPad.y+(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
    if(vx||vy)stopWalking();
    else if(P.tx!=null){
      let dx=P.tx-P.x,dy=P.ty-P.y;
      if(Math.hypot(dx,dy)<10){
        const step=waypoints.shift();
        P.tx=step?.x??null;P.ty=step?.y??null;
        dx=step?step.x-P.x:0;dy=step?step.y-P.y:0;
      }
      vx=dx;vy=dy;
    }
  }
  const m=Math.hypot(vx,vy);
  P.moving=m>0;
  if(m>0){
    const step=P.tx!=null?Math.min(m,350*dt):350*dt;
    const nx=P.x+vx/m*step,ny=P.y+vy/m*step;
    if(scene.canWalk({x:nx,y:ny})){P.x=nx;P.y=ny}
    else if(scene.canWalk({x:nx,y:P.y})){P.x=nx}
    else if(scene.canWalk({x:P.x,y:ny})){P.y=ny}
    else stopWalking();
    if(Math.abs(vx/m)>.15)P.face=vx>0?1:-1;
    if(!hintGone){hintGone=true;setTimeout(()=>$('#hint').style.opacity=0,1500)}
  }
  for(const n of inRehab()?[]:NPCS){
    const loop=[...n.legs,...n.legs.slice(1,-1).reverse()];
    const step=(T+n.ph*2.1)/6.5,i=Math.floor(step)%loop.length,t=step%1;
    const a=loop[i],b=loop[(i+1)%loop.length];
    const progress=clamp((t-.15)/.79,0,1);
    n.x=lerp(a.x,b.x,progress);n.y=lerp(a.y,b.y,progress);
    if(a.x!==b.x)n.face=a.x>b.x?-1:1;
    n.moving=progress>0&&progress<1;
  }
  cam.x=lerp(cam.x,P.x,1-Math.pow(.001,dt));
  cam.y=lerp(cam.y,P.y-(inRehab()?70:105),1-Math.pow(.001,dt));
  let best=null,bd=Infinity;
  for(const h of hotspots()){
    if(h.shard!=null&&S.shards.includes(h.shard))continue;
    const d=Math.hypot(P.x-h.x,P.y-h.y);
    if(d<h.r&&d<bd){bd=d;best=h}
  }
  if(best!==near){
    near=best;
    const button=$('#act');
    button.hidden=!near;
    if(near)button.textContent=near.act;
  }
  if(pending&&near===pending&&!busy()){const target=pending;stopWalking();interact(target)}
  const place=!inRehab()&&Object.entries({gate:'学院之门',plaza:'原力广场',spine:'脊骨神经殿堂',train:'绝地特训场',rehab:'运动复健馆',breath:'静息庭',shoreCourt:'静海观景台',shoreCross:'静海步道',shoreWest:'西岸花庭',shoreEast:'东岸花庭',northWestCourt:'北湖西庭',northEastCourt:'观澜亭',northTerrace:'听松前庭'})
    .find(([key])=>Math.hypot(P.x-ws[key].x,(P.y-ws[key].y)*K)<126);
  if(place&&$('#place').textContent!==place[1])$('#place').textContent=place[1];
}
let hintGone=false,last=0;
function frame(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;
  // 面板打开或页面不可见时暂停世界渲染（省电；面板内的小游戏有自己的循环）
  if(mode!=='play'||document.hidden||(!$('#panel').hidden&&!dirty)){requestAnimationFrame(frame);return}
  dirty=false;update(dt);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* ---------------------------- 输入 ---------------------------- */
function goTo(h,interacting=true){
  setDestination(h.approach??h);pending=interacting?h:null;
}
let down=false;
function pointAt(e){
  const [x,y]=s2w(e.clientX,e.clientY);
  const hit=hotspots().find(h=>{
    if(h.shard!=null&&S.shards.includes(h.shard))return false;
    const [sx,sy]=w2s(h.x,h.y);
    return Math.abs(e.clientX-sx)<(h.hitWidth??32)*Z+11&&e.clientY<sy+22*Z&&e.clientY>sy-(h.h+20)*Z;
  });
  if(hit&&near===hit){interact(hit);return}
  if(hit)goTo(hit);
  else{setDestination({x,y});pending=null}
  ripple={...(hit||scene.closest({x,y})),t:T};
}
cv.addEventListener('pointerdown',e=>{
  if(mode!=='play'||busy())return;
  down=true;cv.setPointerCapture(e.pointerId);pointAt(e);
});
cv.addEventListener('pointermove',e=>{
  if(!down||mode!=='play'||busy()||pending||e.pointerType==='touch')return;
  const [x,y]=s2w(e.clientX,e.clientY);setDestination({x,y});
});
const up=()=>down=false;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.addEventListener('touchmove',e=>{if(!e.target.closest('#pbody,.screen'))e.preventDefault()},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#panel').hidden){returnPanel();return}
  if(e.target.closest('input, select, textarea')||((e.key===' '||e.key==='Enter')&&e.target.closest('button,a,summary')))return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;
  if(mode==='play'&&!busy()&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  if((k==='Enter'||k===' '||k==='e')&&!e.repeat){if(!$('#dlg').hidden)nextLine();else if(mode==='play'&&!busy()&&near)interact(near)}
});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});

/* ---------------------------- 界面基础 ---------------------------- */
function hud(){
  const p=PATHS[S.path],r=rankOf(S.xp),nx=RANKS[r+1];
  $('#meDot').textContent=p.k;$('#meDot').style.background=p.c;$('#meNm').textContent=S.name;
  $('#meRk').textContent=RANKS[r].n+' · 修习值 '+S.xp;
  $('#meBar').style.width=(nx?clamp((S.xp-RANKS[r].xp)/(nx.xp-RANKS[r].xp),0,1)*100:100)+'%';
  $('#guide').innerHTML=guideText();
  $('#hall-handbook').hidden=!inRehab();
}
function toast(html){const d=document.createElement('div');d.innerHTML=html;$('#toast').appendChild(d);setTimeout(()=>d.remove(),2900)}
function addXP(n,why){
  if(n<=0)return;const r0=rankOf(S.xp);S.xp+=n;save();hud();toast('<b>+'+n+'</b> 修习值 · '+why);
  const r1=rankOf(S.xp);if(r1>r0)setTimeout(()=>rankUp(r1),900);
}
function rankUp(r){const el=document.createElement('div');el.id='rank';el.innerHTML='<div><small>学徒晋阶</small><b>'+RANKS[r].n+'</b></div>';document.body.appendChild(el);setTimeout(()=>el.remove(),3000)}
let dq=[],dDone=null;
function say(lines,done){document.body.classList.add('talk');dq=lines.slice();dDone=done||null;$('#dlg').hidden=false;$('#act').hidden=true;nextLine(true)}
function nextLine(first){
  if(!dq.length){$('#dlg').hidden=true;document.body.classList.remove('talk');if(near)$('#act').hidden=false;const f=dDone;dDone=null;if(f)f();return}
  $('#dtxt').textContent=dq.shift();if(!first){const b=$('#dlg .box');b.style.animation='none';b.offsetWidth;b.style.animation=''}
}
$('#dlg').addEventListener('click',()=>nextLine());
let cleanup=null,returnFocus=null,panelBack=null;
function openPanel(zh,en,html,{back=null}={}){
  if(cleanup){cleanup();cleanup=null}
  if($('#panel').hidden)returnFocus=document.activeElement;
  $('#pzh').textContent=zh;$('#pen').textContent=en;$('#pbody').innerHTML=html;
  $('#pbody').scrollTop=0;$('#panel').hidden=false;
  panelBack=back;$('#panel').classList.toggle('rehab-panel',!!back);
  $('#panel-back').hidden=!back;$('#px').hidden=!!back;
  for(const section of ['#title','#choose','#hud'])$(section).inert=true;
  $(back?'#panel-back':'#px').focus({preventScroll:true});
  stopWalking();dirty=true;
}
function closePanel(){
  if(cleanup){cleanup();cleanup=null}
  $('#panel').hidden=true;$('#pbody').innerHTML='';panelBack=null;
  for(const section of ['#title','#choose','#hud'])$(section).inert=false;
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  returnFocus=null;
  hud();checkGrad();
}
const returnPanel=()=>panelBack?panelBack():closePanel();
$('#px').addEventListener('click',closePanel);
$('#panel-back').addEventListener('click',returnPanel);
$('#panel').addEventListener('click',e=>{if(e.target.id==='panel')returnPanel()});
const on=(sel,fn)=>{const el=$('#pbody').querySelector(sel);if(el)el.addEventListener('click',fn);return el};

function interact(h){
  if(busy())return;
  if(h.id==='hall-exit'){leaveRehab();return}
  if(h.id==='symptom-desk'){AcademyUI.symptoms();return}
  if(h.id==='body-desk'){AcademyUI.body();return}
  if(h.id==='rehab-desk'){
    say(['欢迎来到运动复健馆。左边按不适找动作，右边按身体部位浏览。'],AcademyUI.handbook);
    return;
  }
  if(h.id==='core')core();else if(h.id==='mentor')mentor();else if(h.id==='spine')hall();else if(h.id==='train')training();else if(h.id==='rehab')enterRehab();else if(h.id==='breath')breathing();
  else if(h.shard!=null){S.shards.push(h.shard);save();near=null;$('#act').hidden=true;
    openPanel('知识晶石','Knowledge Shard · '+S.shards.length+' / '+SHARDS.length,'<p class="lead" style="font-size:17px;line-height:1.9">'+SHARDS[h.shard].t+'</p><div class="row"><button class="btn" id="ok">收入行囊</button></div>');
    on('#ok',closePanel);addXP(10,'拾得知识晶石')}
}
$('#act').addEventListener('click',()=>{if(near)interact(near)});
$('#hall-handbook').addEventListener('click',()=>{if(!busy())AcademyUI.handbook()});

/* ---------------------------- 原力广场 ---------------------------- */
function core(){
  if(!S.intro){say([
    S.name+'，你来到了原力之井。学院的一切，从这里开始。',
    '在这座学院里，“原力”不是超能力。它是身体自我调节与适应的潜能。',
    '结构决定功能，神经驱动动作，训练重塑能力——这三句话，是学院的根基。',
    '读懂它们的人，我们称为学徒。现在，看看学院的三条修习之路吧。'
  ],()=>{S.intro=true;save();addXP(20,'聆听学院缘起');corePanel()})}else corePanel();
}
function corePanel(){
  openPanel('原力广场','Force Plaza · 学院缘起',
  '<p class="lead">学院悬浮于静海之上。这里相信：身体是一套可以被读懂的系统。</p>'+
  '<div class="cards">'+
  '<div class="card" style="--c:#a99bff"><h4>知 · 结构</h4><p>骨骼、关节与神经如何构成身体。去 <b>脊骨神经殿堂</b> 认识脊柱。</p></div>'+
  '<div class="card" style="--c:#ffc46b"><h4>行 · 动作</h4><p>身体如何控制、协调与发力。去 <b>绝地特训场</b> 亲身体验。</p></div>'+
  '<div class="card" style="--c:#5ee6c8"><h4>衡 · 整合</h4><p>让结构与动作回到平衡。从一次安静的呼吸开始。</p></div></div>'+
  '<button class="card" id="br" style="--c:#5ee6c8"><h4>静心呼吸'+(S.breath?'<span class="tagok">已完成</span>':'')+'</h4><p>井边的入门功课：跟随光球完成三次缓慢的呼吸。约半分钟。</p></button>'+
  '<div class="row"><button class="btn ghost" id="ask">请教澄一导师</button><button class="btn" id="ok">继续探索</button></div>');
  on('#br',breathing);on('#ask',askPanel);on('#ok',closePanel);
}
function quietDay(){return new Date().toLocaleDateString('sv-SE')}
function breathing(){
  openPanel('静心呼吸','Centering Breath',
  '<p class="lead">按住光球时<b>缓缓吸气</b>，松开时<b>慢慢呼气</b>。每次吸、呼各保持约 3 秒，完成 3 次。</p>'+
  '<div class="stage"><div id="breath"><i></i><span id="bt">按住</span></div></div>'+
  '<div class="meter"><span>已完成 <b id="bc">0</b> / 3 次</span><span id="bs">用鼻子吸气，肩膀放松</span></div>'+
  '<p class="note">用自己舒服的节奏即可，不要憋气。如感到头晕，请恢复自然呼吸。</p>');
  const el=$('#breath'),ball=el.querySelector('i');let hold=false,lv=0,inOK=false,cnt=0,lt=performance.now(),raf,doneFlag=false;
  const dn=e=>{e.preventDefault();hold=true},upf=()=>{hold=false};
  el.addEventListener('pointerdown',dn);window.addEventListener('pointerup',upf);window.addEventListener('pointercancel',upf);
  const kd=e=>{if(e.key===' '){hold=true}},ku=e=>{if(e.key===' ')hold=false};window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
  function tick(t){const dt=Math.min(.3,(t-lt)/1000);lt=t;
    lv=clamp(lv+(hold?dt/3:-dt/3),0,1);ball.style.setProperty('--s',1+lv*1.9);
    if(lv>=1)inOK=true;
    if(inOK&&lv<=0){inOK=false;cnt++;$('#bc').textContent=cnt;if(cnt>=3&&!doneFlag){doneFlag=true;finish();return}}
    $('#bt').textContent=hold?(lv>=1?'松开':'吸气'):(lv>0?'呼气':'按住');
    $('#bs').textContent=hold?'让气息沉到腹部和两侧肋骨':(lv>0?'慢慢地、完整地呼出去':'用鼻子吸气，肩膀放松');
    raf=requestAnimationFrame(tick)}
  raf=requestAnimationFrame(tick);
  cleanup=()=>{cancelAnimationFrame(raf);window.removeEventListener('pointerup',upf);window.removeEventListener('pointercancel',upf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku)};
  function finish(){const first=!S.breath,repeat=S.lastQuiet===quietDay();S.breath=true;S.lastQuiet=quietDay();save();
    result({c:'#5ee6c8',p:100,big:'静',title:'心已安住',xp:first?20:repeat?0:5,why:'完成静心呼吸',
      tip:'<b>学徒成长提示</b>　缓慢的呼吸能帮助身体从紧张状态中平复下来。膈肌既是主要的呼吸肌，也参与躯干的稳定——在特训场，你会再次遇到它。',
      again:breathing,next:['回到广场',corePanel]})}
}

/* ---------------------------- 脊骨神经殿堂 ---------------------------- */
function spineSVG(){
  let out='',i=0;const N=27;
  const X=t=>70+(t<.24?-13*Math.sin(Math.PI*t/.24):t<.68?17*Math.sin(Math.PI*(t-.24)/.44):t<.9?-12*Math.sin(Math.PI*(t-.68)/.22):12*Math.sin(Math.PI*(t-.9)/.1*.7));
  const seg=(reg,t0,t1,n)=>{let s='<g data-r="'+reg.id+'">';
    for(let j=0;j<n;j++){const t=t0+(t1-t0)*(j+.5)/n,y=18+t*386,x=X(t),ang=Math.atan2(X(t+.01)-X(t-.01),.02*386)*-30;
      const w=20+t*26,h=Math.min(16,(t1-t0)*386/n-3.5);
      s+='<g transform="translate('+x.toFixed(1)+','+y.toFixed(1)+') rotate('+ang.toFixed(1)+')"><rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="4" fill="'+reg.c+'"/><rect x="'+(w/2-1)+'" y="-2.5" width="'+(10+t*6)+'" height="5" rx="2.5" fill="'+reg.c+'" opacity=".55"/></g>'}
    return s+'</g>'};
  out+=seg(REGIONS[0],0,.24,7)+seg(REGIONS[1],.24,.68,12)+seg(REGIONS[2],.68,.9,5);
  const sy=18+.9*386,sx=X(.9);
  out+='<g data-r="s"><path d="M'+(sx-24)+' '+(sy+1)+' L'+(sx+24)+' '+(sy+1)+' L'+(sx+20)+' '+(sy+34)+' Q'+(sx+16)+' '+(sy+48)+' '+(sx+12)+' '+(sy+50)+' L'+(sx+2)+' '+(sy+50)+' Z" fill="'+REGIONS[3].c+'"/></g>';
  out+='<g data-r="x"><path d="M'+(sx+3)+' '+(sy+53)+' L'+(sx+13)+' '+(sy+53)+' Q'+(sx+6)+' '+(sy+70)+' '+(sx-6)+' '+(sy+72)+' Z" fill="'+REGIONS[4].c+'"/></g>';
  return '<svg id="spine" viewBox="0 0 150 500" role="img" aria-label="脊柱侧面示意图"><text x="6" y="14" fill="#93a9b8" font-size="9">← 前　　后 →</text>'+out+'</svg>';
}
function hall(){
  openPanel('脊骨神经殿堂','Hall of Spine & Nerve',
  '<p class="lead">脊柱是身体的中轴：支撑体重、保护脊髓，也让躯干得以活动。<b>点击光柱上的每一段</b>，认识它。</p>'+
  '<div class="spinewrap"><div>'+spineSVG()+'</div><div><div class="regs" id="regs">'+REGIONS.map(r=>'<button data-r="'+r.id+'" style="--c:'+r.c+'">'+r.zh+'</button>').join('')+'</div><div id="rinfo"></div></div></div>'+
  '<div class="row"><button class="btn" id="qz"></button><span id="seen" style="font-size:13px;color:var(--dim)"></span></div>'+
  '<p class="note">本殿堂为示意教学。Chiropractic（脊骨神经医学）是关注神经肌肉骨骼系统功能的健康专业；这里的内容不用于自我诊断。</p>');
  const sel=id=>{
    const r=REGIONS.find(x=>x.id===id);
    if(!S.regions.includes(id)){S.regions.push(id);save();addXP(5,'认识'+r.zh)}
    $('#rinfo').innerHTML='<h4 style="color:'+r.c+'">'+r.zh+' <span style="font-size:13px;color:var(--dim);font-family:var(--sans)">'+r.code+'</span></h4><ul>'+r.pts.map(p=>'<li>'+p+'</li>').join('')+'</ul>';
    document.querySelectorAll('#regs button').forEach(b=>{b.classList.toggle('on',b.dataset.r===id);b.classList.toggle('seen',S.regions.includes(b.dataset.r))});
    document.querySelectorAll('#spine>g').forEach(x=>x.classList.toggle('dimmed',x.dataset.r!==id));
    refresh()};
  const refresh=()=>{const n=S.regions.length,ok=n>=3;$('#qz').disabled=!ok;$('#qz').textContent=S.quiz>=0?'再次挑战殿堂试炼':'开始殿堂试炼';
    $('#seen').textContent=ok?(S.quiz>=0?'最佳成绩 '+S.quiz+' / 5':'已认识 '+n+' / 5 段，可以开始'):'先认识至少 3 段（'+n+' / 3）'};
  document.querySelectorAll('#regs button').forEach(b=>b.addEventListener('click',()=>sel(b.dataset.r)));
  document.querySelectorAll('#spine>g').forEach(x=>x.addEventListener('click',()=>sel(x.dataset.r)));
  on('#qz',hallQuiz);
  if(S.regions.length){const id=S.regions[S.regions.length-1];sel(id)}else{$('#rinfo').innerHTML='<p style="color:var(--dim)">从上到下依次是：颈椎、胸椎、腰椎、骶骨、尾骨。选一段开始。</p>';refresh()}
}
function hallQuiz(){
  const qs=QUIZ.slice().sort(()=>Math.random()-.5).slice(0,5);let i=0,score=0;const marks=[];
  const show=()=>{const q=qs[i];
    openPanel('殿堂试炼','Trial of the Hall',
    '<div class="qhead"><span>第 '+(i+1)+' / 5 题</span><span class="pips">'+qs.map((_,j)=>'<i class="'+(j<i?(marks[j]?'ok':'no'):j===i?'cur':'')+'"></i>').join('')+'</span></div>'+
    '<p class="q">'+q.q+'</p><div class="opts" id="opts">'+q.o.map((o,j)=>'<button class="opt" data-i="'+j+'">'+o+'</button>').join('')+'</div><div id="exp"></div>');
    document.querySelectorAll('#opts .opt').forEach(b=>b.addEventListener('click',()=>{
      const c=+b.dataset.i===q.a;marks[i]=c;if(c)score++;$('#opts').classList.add('locked');
      b.classList.add(c?'ok':'no');document.querySelectorAll('#opts .opt')[q.a].classList.add('ok');
      $('#exp').innerHTML='<div class="exp'+(c?'':' bad')+'"><b>'+(c?'正确。':'再想想——')+'</b>'+q.e+'</div><div class="row"><button class="btn" id="nx">'+(i<4?'下一题':'查看结果')+'</button></div>';
      on('#nx',()=>{i++;i<5?show():done()});$('#pbody').scrollTop=9999}))};
  const done=()=>{const best=Math.max(S.quiz,0),gain=Math.max(0,score-best)*10+(S.quiz<0?10:0);S.quiz=Math.max(S.quiz,score);save();const pass=score>=3;
    result({c:'#a99bff',p:score*20,big:score+'/5',title:pass?(score===5?'殿堂全通':'试炼通过'):'尚需修习',xp:gain,why:'殿堂试炼',
      tip:pass?'<b>学徒成长提示</b>　你已掌握脊柱的基本结构。记住这条主线：<b>7 颈 · 12 胸 · 5 腰</b>，前凸与后凸交替，31 对脊神经从椎骨之间穿出。带着它去特训场，看看结构如何变成动作。'
             :'<b>导师的话</b>　不必着急。回到光柱前，把每一段再看一遍——尤其是各段的块数和弯曲方向，然后再来试炼。答对 3 题即可通过。',
      again:hallQuiz,next:pass?['继续探索',closePanel]:['回到光柱',hall]})};
  show();
}

/* ---------------------------- 绝地特训场 ---------------------------- */
function training(){
  openPanel('绝地特训场','Training Ground',
  '<p class="lead">好的动作不靠蛮力，而靠控制。选择一项特训。</p>'+
  '<button class="card" id="t1" style="--c:#ffc46b"><h4>特训一 · 关节的角色'+(S.joint>=4?'<span class="tagok">已通过</span>':'')+'</h4><p>沿着身体自下而上，判断每个关节更需要“灵活”还是“稳定”。6 题。'+(S.joint>=0?'　最佳 '+S.joint+' / 6':'')+'</p></button>'+
  '<div style="height:10px"></div>'+
  '<button class="card" id="t2" style="--c:#ffc46b"><h4>特训二 · 重心控制'+(S.balance>=50?'<span class="tagok">已通过</span>':'')+'</h4><p>在 20 秒的干扰中，把重心光点稳在支撑圈内。体验“小而早”的修正。'+(S.balance>=0?'　最佳 '+S.balance+'%':'')+'</p></button>'+
  '<p class="note">特训为知识与手眼协调体验，不是运动处方。实际训练请在专业人员指导下进行；出现疼痛应立即停止。</p>');
  on('#t1',jointGame);on('#t2',balanceIntro);
}
function figSVG(k){
  const dots=JOINTS.map((j,i)=>j.p.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===k?9:4.5)+'" fill="'+(i===k?'#ffc46b':i<k?'#5ee6c8':'#42566a')+'"'+(i===k?' stroke="#fff" stroke-width="2"><animate attributeName="r" values="8;11;8" dur="1.2s" repeatCount="indefinite"/></circle>':'/>')).join('')).join('');
  return '<svg id="fig" viewBox="40 8 120 280"><g stroke="#7f95a8" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="100" cy="30" r="14"/><path d="M100 46V154M72 68H128M72 68L60 118 58 150M128 68L140 118 142 150M84 154H116M84 154L78 212 76 270M116 154L122 212 124 270M76 270H64M124 270H136"/></g>'+dots+'</svg>';
}
function jointGame(){
  let i=0,score=0;const marks=[];
  const show=()=>{const j=JOINTS[i];
    openPanel('关节的角色','Mobility or Stability',
    '<div class="qhead"><span>第 '+(i+1)+' / 6 题 · 自下而上</span><span class="pips">'+JOINTS.map((_,n)=>'<i class="'+(n<i?(marks[n]?'ok':'no'):n===i?'cur':'')+'"></i>').join('')+'</span></div>'+
    '<div class="jwrap"><div>'+figSVG(i)+'</div><div><p class="q">在这个教学模型里，<span style="color:var(--amber)">'+j.zh+'</span> 更需要的是？</p>'+
    '<div class="opts two" id="opts"><button class="opt" data-i="0">灵活性</button><button class="opt" data-i="1">稳定性</button></div></div></div><div id="exp"></div>');
    document.querySelectorAll('#opts .opt').forEach(b=>b.addEventListener('click',()=>{
      const c=+b.dataset.i===j.a;marks[i]=c;if(c)score++;$('#opts').classList.add('locked');b.classList.add(c?'ok':'no');document.querySelectorAll('#opts .opt')[j.a].classList.add('ok');
      $('#exp').innerHTML='<div class="exp'+(c?'':' bad')+'"><b>'+j.zh+' → '+(j.a?'稳定性':'灵活性')+'。</b>'+j.e+'</div><div class="row"><button class="btn amber" id="nx">'+(i<5?'下一个关节':'查看结果')+'</button></div>';
      on('#nx',()=>{i++;i<6?show():done()});$('#pbody').scrollTop=9999}))};
  const done=()=>{const best=Math.max(S.joint,0),gain=Math.max(0,score-best)*10;S.joint=Math.max(S.joint,score);save();const pass=score>=4;
    result({c:'#ffc46b',p:Math.round(score/6*100),big:score+'/6',title:pass?'特训通过':'再练一次',xp:gain,why:'关节的角色',
      tip:'<b>学徒成长提示</b>　踝灵活、膝稳定、髋灵活、腰稳定、胸椎灵活、肩胛稳定——灵活与稳定<b>交替出现</b>。这是一个帮助观察动作的简化教学模型，不是绝对规律：每个关节其实两者都需要，只是侧重不同。某一处该动的不动，相邻的部位往往会被迫代偿。',
      again:jointGame,next:['返回特训场',training]})};
  show();
}
function balanceIntro(){
  openPanel('重心控制','Center of Mass Control',
  '<p class="lead">站立时，身体的重心需要落在<b>支撑面</b>之上。神经系统一刻不停地做着微小修正——这就是平衡。</p>'+
  '<div class="cards"><div class="card" style="--c:#ffc46b"><h4>怎么玩</h4><p>光点代表重心，会被干扰推开。<b>按住圆台并拖动</b>，朝你想让它去的方向用力；电脑也可用方向键。</p></div>'+
  '<div class="card" style="--c:#ffc46b"><h4>目标</h4><p>20 秒内，让光点尽量留在中央的支撑圈里。留在圈内的时间达到 50% 即通过。</p></div></div>'+
  '<div class="row"><button class="btn amber" id="st">开始</button><button class="btn ghost" id="bk">返回</button></div>');
  on('#st',balanceGame);on('#bk',training);
}
function balanceGame(){
  openPanel('重心控制','Center of Mass Control','<div class="stage"><canvas id="bal"></canvas></div><div class="meter"><span>剩余 <b id="bt2">20.0</b> 秒</span><span>圈内 <b id="bi">100</b>%</span></div><p class="note" style="text-align:center;border:0;padding:0">按住并拖动：朝想去的方向用力　·　小幅、提前地修正</p>');
  const c=$('#bal'),x=c.getContext('2d');const size=c.getBoundingClientRect().width||260,d=Math.min(window.devicePixelRatio||1,2.5);c.width=c.height=Math.round(size*d);
  const R=size/2,ring=R*.36;let px=0,py=0,vx=0,vy=0,fx=0,fy=0,t=0,inT=0,lt=performance.now(),raf,ended=false;const ph=[Math.random()*9,Math.random()*9,Math.random()*9,Math.random()*9];
  const setF=e=>{const r=c.getBoundingClientRect();fx=clamp((e.clientX-r.left-R)/R,-1,1);fy=clamp((e.clientY-r.top-R)/R,-1,1)};
  let dn=false;const pd=e=>{e.preventDefault();dn=true;try{c.setPointerCapture(e.pointerId)}catch(_){}setF(e)},pm=e=>{if(dn)setF(e)},pu=()=>{dn=false;fx=fy=0};
  c.addEventListener('pointerdown',pd);c.addEventListener('pointermove',pm);c.addEventListener('pointerup',pu);c.addEventListener('pointercancel',pu);
  function tick(now){const dt=Math.min(.1,(now-lt)/1000);lt=now;t+=dt;
    const A=R*(.55+t*.035);
    let ax=A*(Math.sin(t*.9+ph[0])+.6*Math.sin(t*2.1+ph[1])),ay=A*(Math.cos(t*.75+ph[2])+.6*Math.sin(t*1.8+ph[3]));
    let kx=fx,ky=fy;if(!dn){kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);ky=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0)}
    ax+=kx*R*2.6;ay+=ky*R*2.6;vx=(vx+ax*dt)*Math.pow(.25,dt);vy=(vy+ay*dt)*Math.pow(.25,dt);px+=vx*dt;py+=vy*dt;
    const m=Math.hypot(px,py);if(m>R-12){px*=(R-12)/m;py*=(R-12)/m;vx*=-.3;vy*=-.3}
    const inside=m<ring;if(inside)inT+=dt;
    x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,size,size);x.translate(R,R);
    x.fillStyle='#1b1a16';x.beginPath();x.arc(0,0,R-2,0,TAU);x.fill();x.strokeStyle='rgba(255,196,107,.5)';x.lineWidth=2;x.stroke();
    x.strokeStyle='rgba(255,255,255,.08)';for(let r=.6;r<1;r+=.2){x.beginPath();x.arc(0,0,R*r,0,TAU);x.stroke()}
    x.fillStyle=inside?'rgba(94,230,200,.18)':'rgba(255,157,176,.14)';x.beginPath();x.arc(0,0,ring,0,TAU);x.fill();x.strokeStyle=inside?'#5ee6c8':'#ff9db0';x.lineWidth=3;x.stroke();
    if(kx||ky){x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;x.beginPath();x.moveTo(px,py);x.lineTo(px+kx*34,py+ky*34);x.stroke()}
    const gr=x.createRadialGradient(px,py,0,px,py,26);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#ffd691');gr.addColorStop(1,'rgba(255,196,107,0)');x.fillStyle=gr;x.beginPath();x.arc(px,py,26,0,TAU);x.fill();
    $('#bt2').textContent=Math.max(0,20-t).toFixed(1);$('#bi').textContent=Math.round(inT/Math.max(t,.01)*100);
    if(t>=20){ended=true;finish();return}raf=requestAnimationFrame(tick)}
  raf=requestAnimationFrame(tick);cleanup=()=>cancelAnimationFrame(raf);
  function finish(){const pct=Math.round(inT/20*100),first=S.balance<50,pass=pct>=50;const gain=pass&&first?40:(S.balance<0?10:0);S.balance=Math.max(S.balance,pct);save();
    result({c:'#ffc46b',p:pct,big:pct+'%',title:pass?'重心在握':'再稳一些',xp:gain,why:'重心控制',
      tip:pass?'<b>学徒成长提示</b>　你大概已经发现：等光点冲出去再猛拉，往往会来回过冲；<b>小幅、提前的修正</b>最省力。人体的平衡也是如此——它依靠视觉、前庭和本体感觉持续地做微调。'
             :'<b>导师的话</b>　不要追着光点跑。看它<b>将要</b>去的方向，提前给一点点相反的力，然后松手。再试一次。',
      again:balanceGame,next:['返回特训场',training]})}
}

/* ---------------------------- 结果 / 结业 ---------------------------- */
function result(o){
  openPanel('修习反馈','Feedback',
  '<div class="result"><div class="ring" style="--c:'+o.c+';--p:'+o.p+'"><b>'+o.big+'</b></div><h3>'+o.title+'</h3>'+
  (o.xp>0?'<div class="gain">+'+o.xp+' 修习值</div>':'<div class="gain" style="color:var(--dim);background:var(--soft)">已记录本次修习</div>')+
  '<div class="tip">'+o.tip+'</div><div class="row"><button class="btn ghost" id="ag">再来一次</button><button class="btn" id="nx">'+o.next[0]+'</button></div></div>');
  on('#ag',o.again);on('#nx',o.next[1]);if(o.xp>0)addXP(o.xp,o.why);
}
function checkGrad(){
  if(S.grad||!S.intro||!hallOK()||!trainOK()||busy())return;
  S.grad=true;save();
  say(['做得好，'+S.name+'。广场、殿堂、特训场——学院的第一阶，你已走完。','知其结构，行其动作，衡其整体。这只是开始。'],()=>{
    openPanel('第一阶修习完成','Stage One Complete',
    '<div class="result"><div class="ring" style="--c:#5ee6c8;--p:100"><b>'+PATHS[S.path].k+'</b></div><h3>'+S.name+' · '+RANKS[rankOf(S.xp)].n+'</h3>'+
    '<div class="gain">修习值 '+S.xp+'</div><div class="tip"><b>你已掌握</b><br>· 学院的根基：结构决定功能，神经驱动动作，训练重塑能力<br>· 脊柱的分段、弯曲与脊神经<br>· 灵活与稳定、重心与支撑面<br><br><b>接下来</b>　学院各处还散落着 '+(SHARDS.length-S.shards.length)+' 枚知识晶石；你也可以随时向澄一导师请教，或回去刷新试炼成绩。</div>'+
    '<div class="row"><button class="btn" id="ok">继续探索学院</button></div></div>');on('#ok',closePanel);addXP(30,'完成第一阶修习')});
}

/* ---------------------------- 导师 ---------------------------- */
function mentor(){
  if(!S.met){S.met=true;save();say(['我是澄一，学院的引路人。','关于身体、脊柱与动作，你有什么想问的，尽管开口。'],askPanel)}else askPanel();
}
function nextStepText(){
  if(!S.intro)return '先去广场中央的原力之井吧，学院的缘起在那里。';
  if(!hallOK())return '沿着西北方向的光路走，去脊骨神经殿堂，认识脊柱并完成殿堂试炼。';
  if(!trainOK())return '东北方向是绝地特训场。去完成一项特训，把知识变成身体的感觉。';
  return S.shards.length<SHARDS.length?'第一阶你已完成。学院里还有 '+(SHARDS.length-S.shards.length)+' 枚知识晶石等你发现——试试岛的边缘。也别忘了正北方的运动复健馆。':'你已走遍学院。新的殿堂正在建造中，敬请期待第二阶段。';
}
function askPanel(){
  openPanel('澄一导师','Mentor · 预设知识引导',
  '<div id="ans"><div class="sage">澄</div><div class="a"><div class="qq">导师</div>选一个问题，或在下方输入你想了解的内容。</div></div>'+
  '<form class="ask" id="askf"><input id="aski" type="text" placeholder="例如：椎间盘、核心、灵活性…" autocomplete="off" enterkeyhint="send"><button class="btn sm" type="submit">请教</button></form>'+
  '<div class="chips" id="chips"><button data-i="-1">我接下来该去哪？</button>'+QA.map((q,i)=>'<button data-i="'+i+'">'+q.q+'</button>').join('')+'</div>'+
  '<p class="note">当前版本的导师基于预设知识库回答，并非实时 AI；内容仅用于健康教育。</p>');
  const answer=(q,a)=>{$('#ans .a').innerHTML='<div class="qq">'+q.replace(/[<>&]/g,'')+'</div>'+a;$('#pbody').scrollTop=0};
  document.querySelectorAll('#chips button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;i<0?answer('我接下来该去哪？',nextStepText()):answer(QA[i].q,QA[i].a)}));
  $('#askf').addEventListener('submit',e=>{e.preventDefault();const v=$('#aski').value.trim();if(!v)return;const low=v.toLowerCase();
    if(/去哪|下一步|接下来|做什么|怎么玩/.test(low)){answer(v,nextStepText())}
    else{let best=null,bs=0;for(const q of QA){let s=0;for(const k of q.k)if(low.includes(k))s+=k.length;if(s>bs){bs=s;best=q}}
      answer(v,best?best.a:'这个问题，我的藏书里还没有答案。你可以换个说法，或从上面的问题里选一个。随着学院扩建，我能回答的会越来越多。')}
    $('#aski').value='';$('#aski').blur()});
  // iOS / 微信：键盘收起后页面可能停在偏移位置，拉回原位
  $('#aski').addEventListener('blur',()=>setTimeout(()=>{window.scrollTo(0,0);resize()},120));
}
$('#bMentor').addEventListener('click',()=>{if(!busy())askPanel()});

/* ---------------------------- 地图 ---------------------------- */
function mapPanel(){
  const sights=[['shoreCourt','静海观景台'],['northWestCourt','北湖西庭'],['northEastCourt','观澜亭'],['northTerrace','听松前庭']];
  const places=inRehab()?scene.hotspots:[HS[0],HS[1],HS[2],HS[3],HS[4],HS.at(-1),
    ...sights.map(([id,label])=>({...ws[id],id,label})),
  ];
  const name=inRehab()?'复健馆地图':'学院地图';
  openPanel(name,inRehab()?'Rehabilitation Hall Map':'Campus Map',
    '<div class="atlas-map"><canvas id="atlas-overview" role="img" aria-label="'+name+'"></canvas>'+
    places.map((p,i)=>'<button class="atlas-pin" data-go="'+i+'" style="--x:'+100*p.x/scene.width+
      '%;--y:'+100*p.y/scene.height+'%" aria-label="前往'+p.label+'"></button>').join('')+'</div>'+
    '<div class="atlas-list">'+places.map((p,i)=>'<button class="btn ghost sm" data-go="'+i+'">'+p.label+'</button>').join('')+'</div>');
  const canvas=$('#atlas-overview');
  canvas.width=576;canvas.height=Math.round(576*scene.height*K/scene.width);
  canvas.parentElement.style.maxWidth=Math.min(416,Math.round(vh*.59*canvas.width/canvas.height))+'px';
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/scene.width,0,0,canvas.height/scene.height,0,0);scene.paint(ctx);
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{
    const place=places[+b.dataset.go];closePanel();goTo(place,false);
  }));
}
$('#bMap').addEventListener('click',()=>{if(!busy())mapPanel()});

/* ---------------------------- 开场流程 ---------------------------- */
let pick=S.path,pname=NAMES[Math.floor(Math.random()*NAMES.length)];
function buildPaths(){
  const art=['structure','motion','balance'];
  $('#paths').innerHTML=PATHS.map((p,i)=>'<button class="path'+(i===pick?' on':'')+'" aria-pressed="'+(i===pick)+'" data-i="'+i+'" style="--c:'+p.c+'"><img alt="" src="'+AcademyAtlas.asset(art[i])+'"><b>'+p.k+'</b><span><em>'+p.en+'</em><br>'+p.desc+'</span></button>').join('');
  document.querySelectorAll('.path').forEach(button=>button.addEventListener('click',()=>{
    pick=+button.dataset.i;
    document.querySelectorAll('.path').forEach(x=>{x.classList.toggle('on',x===button);x.setAttribute('aria-pressed',x===button)});
  }));
  $('#nm').textContent=pname;
}
function start(){
  mode='play';$('#title').hidden=true;$('#choose').hidden=true;$('#hud').hidden=false;hud();
  dirty=true;cam.x=P.x;cam.y=P.y-(inRehab()?70:105);
  if(!storeOK)setTimeout(()=>toast('当前浏览器无法保存修习进度'),1800);
}
function entrance(){
  if(!$('#panel').hidden)closePanel();
  stopWalking();near=null;$('#act').hidden=true;
  scene=AcademyAtlas.campus;$('#place').textContent='';
  mode='title';$('#title').hidden=false;$('#choose').hidden=true;$('#hud').hidden=true;
  $('#cont').hidden=!S.started;$('#cont').textContent='继续修习 · '+S.name;
}
$('#go').addEventListener('click',()=>{
  if(S.started){Object.assign(P,ws.south);start();return}
  $('#title').hidden=true;$('#choose').hidden=false;mode='choose';buildPaths();
});
$('#reroll').addEventListener('click',()=>{
  let next;
  do{next=NAMES[Math.floor(Math.random()*NAMES.length)]}while(next===pname);
  pname=next;$('#nm').textContent=pname;
});
$('#enter').addEventListener('click',()=>{
  S=Object.assign({},DEF,{started:true,name:pname,path:pick,regions:[],shards:[],rehab:[]});
  save();Object.assign(P,ws.gate);start();setDestination(ws.landing);
  say(['欢迎，'+S.name+'。这里是静海彼岸。我是澄一。','沿石阶去原力之井。你可以点击地面行走，靠近发光标记后互动。']);
});
if(S.started&&S.name){
  $('#cont').hidden=false;$('#cont').textContent='继续修习 · '+S.name;
}
$('#cont').addEventListener('click',()=>{Object.assign(P,ws.south);start();toast('欢迎回来，'+S.name)});
$('#bHome').addEventListener('click',()=>{if(!busy())entrance()});

const stick=$('#stick');
function moveStick(e){
  const r=stick.getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const magnitude=Math.hypot(x,y), limit=24;
  motionPad.x=x/Math.max(limit,magnitude);motionPad.y=y/Math.max(limit,magnitude);
  stick.firstElementChild.style.transform='translate('+motionPad.x*limit+'px,'+motionPad.y*limit+'px)';
}
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,()=>{
  motionPad.x=motionPad.y=0;stick.firstElementChild.style.transform='';
});

/* ---------------------------- 1.0.1：微信与兼容处理 ---------------------------- */
const WX=/MicroMessenger/i.test(navigator.userAgent);
if(WX){
  const IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  const tip=document.createElement('div');tip.id='wx';
  tip.innerHTML='你正在微信中访问，可直接体验。<br>如遇画面异常、无法操作或进度丢失：点右上角 <b>···</b> → <b>'+(IOS?'在 Safari 中打开':'在浏览器打开')+'</b>。';
  $('#title .fine').before(tip);
  // 安卓微信会按系统设置放大网页字体，导致布局错位：固定为 100%
  const fix=()=>{try{WeixinJSBridge.invoke('setFontSizeCallback',{fontSize:0});WeixinJSBridge.on('menu:setfont',()=>WeixinJSBridge.invoke('setFontSizeCallback',{fontSize:0}))}catch(e){}};
  if(typeof WeixinJSBridge==='object')fix();else document.addEventListener('WeixinJSBridgeReady',fix,false);
}
