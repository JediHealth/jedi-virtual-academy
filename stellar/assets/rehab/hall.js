'use strict';
/* 康复馆 · 界面：馆内首页 → 部位模块 → 单个动作（演示 + 教学卡）。
   依赖 app.js 提供的 S / save / say / openPanel / closePanel / on / addXP。 */
const Rehab=(function(){
const tag=src=>'<i class="src s-'+src+'" title="'+REHAB_SRC[src].full+'">'+REHAB_SRC[src].zh+'</i>';
const li=x=>'<li>'+x.t+' '+tag(x.src)+'</li>';
const banner='<div class="rv"><b>体验内容 · 专业审核中</b>　演示用于帮助理解动作，不是个体化的运动处方。</div>';
const neck=()=>REHAB_REGIONS.find(r=>r.id==='neck');
const seen=id=>S.rehab.indexOf(id)>=0;

function intro(){
  const I=REHAB_NECK_INTRO;
  return banner+
  '<div class="rstop"><b>'+I.stop.title+'</b> '+tag(I.stop.src)+'<div>'+I.stop.list.join(' · ')+'</div><small>'+I.stop.tail+'</small></div>'+
  '<details class="rintro"><summary>模块导读：先理解，再练习</summary><ul>'+I.points.map(li).join('')+'</ul>'+
  '<p><b>'+I.steps.title.replace('康复','复健')+'</b> '+tag(I.steps.src)+'<br>'+I.steps.list.map((s,i)=>(i+1)+'. '+s).join('　→　')+'</p></details>'+
  legend();
}
function legend(){return'<p class="rlegend">来源标注：'+Object.keys(REHAB_SRC).map(k=>tag(k)+' '+REHAB_SRC[k].full).join('　')+'</p>'}
function sec(title,body,extra){return body?'<section><h5 class="rh">'+title+(extra||'')+'</h5>'+body+'</section>':''}

const summaryCopy={
  'chin-retraction':['练习头部向后的水平移动。','坐稳，眼睛平视，肩放松。','下巴轻轻向后收，让整个头水平后移。','慢慢放松，回到原位。'],
  'cervical-isometrics':['练习在头部保持不动时轻柔用力。','坐稳，肩放松，按所选方向用手支撑头部。','头轻轻顶住手，保持原位和自然呼吸。','放松，再看需要的方向。'],
  'ut-stretch':['学习颈侧向对侧倾斜时的颈肩牵伸。','坐稳，一手抓椅边，让同侧肩放松。','头轻轻斜向另一侧，另一手只轻轻引导。','缓慢回到正中。'],
  'ls-stretch':['学习先转头、再低头时的颈后侧牵伸。','坐稳，一手抓椅边，让同侧肩放松。','先转头到对侧，再轻轻低头看向对侧腋窝。','慢慢回正，保持肩部放松。'],
};

function exercise(id,{onBack,onMove,professional=true}){
  const X=REHAB_LIBRARY[id],M=REHAB_MOTIONS[id],list=neck().exercises,ix=list.indexOf(id);
  const DS=professional&&['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&typeof REHAB_DOSAGE!=='undefined'?REHAB_DOSAGE[id]:null;
  const [purpose,...cues]=summaryCopy[id];
  const okV=Object.keys(M.variants).filter(k=>!M.variants[k].error),errV=Object.keys(M.variants).filter(k=>M.variants[k].error);
  const pend='<span class="rpend">待专业审核</span>';
  openPanel(X.zh,X.en,
  '<article class="exercise-lesson neck-lesson"><p class="lesson-purpose">'+purpose+'</p>'+
  '<div class="rstage"><canvas id="rc" role="img" aria-label="'+X.zh+'动作示意"></canvas><div class="rview" id="rview"></div><div class="rbad" id="rbad" hidden></div><div class="rghost" id="rghost" hidden>绿色虚影 = 正确位置</div></div>'+
  '<div class="rctl"><button id="rplay">播放</button><button id="rre">重播</button><button id="rslow">慢放 0.5×</button></div>'+
  '<div class="chips" id="rvar"></div><div id="rfix"></div>'+
  '<div id="rcap" class="rcap"'+(professional?'':' hidden')+'></div><div class="rdots" id="rdots"'+(professional?'':' hidden')+'></div>'+
  '<h3>动作要领</h3><ol class="lesson-cues">'+cues.map(cue=>'<li>'+cue+'</li>').join('')+'</ol>'+
  '<p class="lesson-parameters">训练次数、组数与时长待专业审核。</p>'+
  '<aside class="lesson-safety"><p><b>何时停止</b> '+REHAB_NECK_INTRO.stop.list.join('、')+'时，请停止并咨询专业人员。</p></aside>'+
  (professional?'<details class="rehab-extra"><summary>专业观察与原课程</summary><div class="rseg"><button data-m="ok" class="on">正确动作</button><button data-m="err">常见错误（'+errV.length+'）</button></div><div class="rcard">':'')+
  (professional?(
  sec('关键口令','<blockquote>“'+X.cue.t+'” '+tag(X.cue.src)+'</blockquote>'+(X.cue2?'<p class="rsub">'+X.cue2.t+' '+tag(X.cue2.src)+'</p>':''))+
  banner+
  sec('训练目标','<ul>'+X.goal.map(li).join('')+'</ul>')+
  sec('起始位','<ul>'+X.start.map(li).join('')+'</ul>')+
  sec('动作步骤','<ol>'+X.steps.map(li).join('')+'</ol>')+
  sec('应有的感觉','<ul>'+X.feel.map(li).join('')+'</ul>')+
  sec('常见代偿与纠正','<ul class="rerr">'+X.errors.map(e=>'<li><b>'+e.t+'</b> '+tag(e.src)+(e.v?' <button class="rsee" data-v="'+e.v+'">看演示</button>':'')+'<br><span>'+e.fix+'</span></li>').join('')+'</ul>')+
  (DS?sec('资料中的参考参数','<ul>'+DS.items.map(li).join('')+'</ul><p class="rsub">以上为内部资料中的参数，尚未作为正式运动处方发布；实际做多少应由专业人员根据个人情况决定。</p>',DS.review==='pending'?pend:''):'')+
  sec('复测',X.retest.length?'<p class="rsub">练习前后可以对比：</p><ul>'+X.retest.map(li).join('')+'</ul>':'<p class="rsub">资料中未提供此动作的复测项目，待补充。</p>')+
  sec('补充说明','<ul>'+X.notes.map(li).join('')+'</ul>')+legend()+'</div></details>'):'')+
  '<div class="row rnav"><button class="btn ghost sm" id="rprev"'+(ix>0?'':' disabled')+'>‹ 上一个</button><button class="btn sm" id="rnext"'+(ix<list.length-1?'':' disabled')+'>下一个 ›</button></div></article>',{back:onBack});

  const cap=document.getElementById('rcap'),dots=document.getElementById('rdots');let mode='ok',lastCue='',lastI=-1,curKeys=null;
  const P=RehabPlayer.create(document.getElementById('rc'),M,{
    autoplay:false,
    onFrame(s,st){
      if(curKeys!==st.v.keys){curKeys=st.v.keys;dots.innerHTML=curKeys.map((_,i)=>'<i data-i="'+i+'"></i>').join('');lastI=-1}
      const txt=s.cue+((s.key.peak&&!s.moving)?'<small>演示中的保持时间已缩短</small>':'');
      if(txt!==lastCue){lastCue=txt;cap.innerHTML=txt;cap.classList.toggle('bad',!!st.v.error&&!!s.key.peak)}
      if(s.i!==lastI){lastI=s.i;dots.querySelectorAll('i').forEach((d,i)=>d.className=i<s.i?'done':i===s.i?'cur':'')}
    },
    onState(st){const b=document.getElementById('rplay');if(!b)return;b.textContent=st.playing?'暂停':'播放';b.classList.toggle('on',st.playing);
      document.getElementById('rslow').classList.toggle('on',st.speed<1)},
    onLoop(st){if(!st.v.error&&!seen(id)){S.rehab.push(id);save();addXP(10,'观摩动作：'+X.zh)}}
  });
  api.player=P;
  cleanup=()=>{api.player=null;P.destroy();try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}};
  function chips(){const ids=mode==='ok'?(professional?okV:okV.filter(v=>!v.startsWith('rot'))):errV,box=document.getElementById('rvar');
    box.innerHTML=(ids.length>1||mode==='err')?ids.map(k=>'<button data-v="'+k+'" class="'+(k===P.st.vid?'on':'')+'">'+M.variants[k].label+'</button>').join(''):'';
    box.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.v)))}
  function pick(v){const V=M.variants[v];mode=V.error?'err':'ok';P.setVariant(v);
    document.querySelectorAll('#pbody .rseg button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));chips();
    const fr=V.frame||M.frame;document.getElementById('rview').textContent=fr.view>=60?'侧面视角':fr.view>5?'正面略偏视角':'正面视角';
    const bad=document.getElementById('rbad'),gh=document.getElementById('rghost'),fix=document.getElementById('rfix');bad.hidden=gh.hidden=!V.error;
    if(V.error){document.getElementById('rc').scrollIntoView({block:'nearest'});const e=X.errors.find(q=>q.v===v)||{t:V.label,fix:'',src:'jks'};bad.textContent='✕ 错误示范：'+V.label;
      fix.innerHTML='<div class="rfix"><b>✕ '+e.t+'</b> '+tag(e.src)+'<br><span>✓ 纠正：'+e.fix+'</span></div>'}else fix.innerHTML=''}
  pick(okV[0]);
  on('#rplay',()=>P.toggle());on('#rslow',()=>P.setSpeed(P.st.speed<1?1:.5));on('#rre',()=>P.restart());
  document.querySelectorAll('#pbody .rseg button').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.m==='ok'?okV[0]:errV[0])));
  document.querySelectorAll('#pbody .rsee').forEach(b=>b.addEventListener('click',()=>{pick(b.dataset.v);document.getElementById('pbody').scrollTop=0}));
  dots.addEventListener('click',e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!=null){if(P.st.playing)P.toggle();P.seekKey(+i)}});
  on('#rprev',()=>onMove(list[ix-1]));on('#rnext',()=>onMove(list[ix+1]));
}
const api={intro,exercise,seen,player:null};return api;
})();
