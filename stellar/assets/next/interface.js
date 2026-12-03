'use strict';
const AcademyUI=(()=>{
  const exercises=ACADEMY_EXERCISES;
  const registry=AcademyProgram.exercises;
  const lumbar=RehabCatalog.regions.find(region=>region.id==='lumbar');
  const watchKey='academy_b_academy_v2_watched';
  const rehearsalKey='academy_b_academy_v2_rehearsal';
  let watched;
  try{
    const data=JSON.parse(localStorage.getItem(watchKey)||'[]');
    watched=new Set(Array.isArray(data)?data.filter(id=>registry.has(id)):[]);
  }catch(_){watched=new Set()}
  let draft=[{id:'bridge',sets:'',reps:'',seconds:'',side:'',frequency:''}];
  const stop='请观察活动前后腿痛和麻木的变化。'+LumbarLibrary.stopCriteria;
  const urgent=LumbarScreen.urgent;
  const button=(label,id,style='ghost')=>'<button class="btn '+style+'" id="'+id+'">'+label+'</button>';
  const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const panel=(zh,en,body,back)=>openPanel(zh,en,'<div class="next-pane">'+body+'</div>',{back});
  const note=(value)=>'<p class="next-note">'+value+'</p>';
  function event(selector,handler,type='click'){
    const element=$('#pbody').querySelector(selector);
    if(element)element.addEventListener(type,handler);
  }
  function see(action){
    if(watched.has(action.id))return;
    watched.add(action.id);
    try{localStorage.setItem(watchKey,JSON.stringify([...watched]))}catch(_){}
    if(S.started)addXP(5,'观摩动作');
  }
  function quick(){
    const today=S.lastQuiet===quietDay();
    panel('修习入口','Practice',
      '<p class="lead">从一次静息修习开始，或直接找到要看的动作。</p><div class="next-links">'+
      button(today?'今日已完成 · 再次静息':'今日修习 · 静心呼吸','quiet','')+button('运动康复馆','courses')+button('我的康复训练','program')+'</div>');
    event('#quiet',breathing);
    event('#courses',enterRehab);
    event('#program',programBuilder);
  }

  function professional(){
    panel('专业训练学院','Jedi Professional Academy',
      '<p class="lead">从身体结构、动作控制和专业示范进入原有修习。</p>'+
      '<div class="next-links">'+button('脊骨神经殿堂','pro-spine','')+button('动作控制试炼','pro-game')+
      button('绝地运动康复馆','pro-library')+'</div>'+
      note('JKS 专业新课将在审定后逐步开放。'));
    event('#pro-spine',hall);
    event('#pro-game',training);
    event('#pro-library',enterRehab);
  }

  function rehabHome(){
    panel('绝地运动康复馆','Movement Rehabilitation Hall',
      '<div class="hall-paths">'+
      '<button class="hall-path" id="nav-symptoms"><b>症状导航</b><small>根据身体不适查找相关运动方法</small></button>'+
      '<button class="hall-path" id="nav-body"><b>部位导航</b><small>根据身体部位浏览康复运动</small></button></div>'+
      '<div class="hall-training">'+button('我的康复训练','hall-training')+'</div>',closePanel);
    event('#nav-symptoms',symptomHome);event('#nav-body',bodyHome);
    event('#hall-training',()=>programBuilder(rehabHome));
  }

  function safetyNotice(action=''){
    return '<aside class="rehab-alert"><strong>急症请立即就医</strong><p>'+safe(urgent)+'</p>'+action+'</aside>';
  }

  function urgentPage(){
    panel('请立即到急诊评估','Urgent Medical Assessment',
      safetyNotice()+'<p class="lead">停止运动并寻求紧急医疗帮助。</p>',closePanel);
  }

  function symptomHome(){
    panel('症状导航','Symptoms',
      '<div class="symptom-list">'+LumbarScreen.groups.map(group=>
        '<button type="button" data-symptom="'+group.id+'" class="lesson-row"><b>'+safe(group.name)+'</b><span aria-hidden="true">›</span></button>'
      ).join('')+'</div>'+safetyNotice(button('我有上述急症信号','urgent-symptoms','ghost sm')),rehabHome);
    LumbarScreen.groups.forEach(group=>event('[data-symptom="'+group.id+'"]',()=>symptomLessons(group)));
    event('#urgent-symptoms',urgentPage);
  }

  function symptomLessons(group){
    const reopen=()=>symptomLessons(group);
    const actions=group.shelves.flatMap(shelf=>shelf.ids.map(id=>registry.get(id)));
    panel(group.name,group.en,
      (group.note?'<p class="rehab-note">'+safe(group.note)+'</p>':'')+
      (['recent','radiating'].includes(group.id)?safetyNotice(button('我有上述急症信号','urgent-group','ghost sm')):'')+
      group.shelves.map(shelf=>{
        const cards=lessonCards(shelf.ids.map(id=>registry.get(id)));
        if(shelf.extra)return '<details class="rehab-extra"><summary>'+safe(shelf.title)+'</summary>'+cards+'</details>';
        return (shelf.title?'<h3 class="rehab-heading">'+safe(shelf.title)+'</h3>':'')+cards;
      }).join('')+note(LumbarScreen.review),symptomHome);
    event('#urgent-group',urgentPage);
    bindCards(lumbar,actions,reopen);
  }

  function bodyHome(){
    panel('部位导航','Body Regions',
      '<div class="body-nav"><div class="body-figure"><canvas id="body-figure" width="300" height="380" role="img" aria-label="人体站姿示意"></canvas></div>'+
      '<div class="rgrid rehab-regions">'+RehabCatalog.regions.map(region=>{
        const label=region.name.replace(/康复$/,'');
        const content='<b>'+safe(label)+'</b><small>'+safe(region.en)+'</small>';
        return region.categories?
          '<button type="button" class="card rreg rehab-region" data-r="'+region.id+'">'+content+'</button>':
          '<div class="card rreg rehab-region locked">'+content+'<span class="lesson-status">建设中</span></div>';
      }).join('')+'</div></div>',rehabHome);
    const ctx=$('#body-figure').getContext('2d');
    ctx.setTransform(1.03,0,0,1.03,-253,-18);
    AcademyFigure.paint(ctx,'standing',0,0,{layer:true});
    RehabCatalog.regions.forEach(region=>event('[data-r="'+region.id+'"]',()=>bodyRegion(region)));
  }

  function bodyRegion(region){
    panel(region.name,region.en,'<div class="body-modules">'+region.categories.map((category,i)=>
      '<button type="button" class="lesson-row" data-category="'+i+'"><b>'+safe(category.name)+'</b>'+
      '<span class="lesson-status">'+category.actions.length+' 项</span></button>').join('')+'</div>'+
      (region.id==='neck'?'<details class="rehab-extra"><summary>颈椎课程导读</summary>'+Rehab.intro()+'</details>':''),bodyHome);
    region.categories.forEach((category,i)=>event('[data-category="'+i+'"]',()=>bodyModule(region,category)));
  }

  function bodyModule(region,category){
    panel(category.name,region.en,lessonCards(category.actions),()=>bodyRegion(region));
    bindCards(region,category.actions,()=>bodyModule(region,category));
  }

  function lessonCards(actions){
    return '<div class="move-grid">'+actions.map(action=>
      '<button class="move-card" type="button" data-ex="'+action.id+'">'+
      '<canvas class="move-thumb" width="440" height="220" aria-hidden="true"></canvas>'+
      '<span class="move-label"><b>'+safe(action.zh)+'</b><small lang="en">'+safe(action.en)+'</small>'+
      (action.guided?'<span class="move-guided">需专业指导</span>':'')+'</span></button>').join('')+'</div>';
  }

  const featuredFrames={prone:[.56,0],cat:[.32,0],glide:[.52,0],breath:[0,1],standing:[0,1],
    'flex-lie':[0,2],'flex-sit':[0,1],'glide-sit':[0,1],tilt:[0,2],rotate:[0,1],bridge:[0,2],
    plank:[0,1],dead:[0,1],foam:[0,1],figure4:[0,2]};
  function bindCards(region,actions,back){
    for(const action of actions){
      const card=$('[data-ex="'+action.id+'"]');
      const canvas=card.querySelector('canvas');
      if(region.id==='neck')RehabPlayer.thumbnail(canvas,REHAB_MOTIONS[action.id]);
      else{
        const [phase,stage]=featuredFrames[action.id];
        const ctx=canvas.getContext('2d'),scale=canvas.height/320;
        ctx.setTransform(scale,0,0,scale,(canvas.width-AcademyFigure.width*scale)/2,-24*scale);
        AcademyFigure.paint(ctx,action.id,phase,stage);
      }
      card.addEventListener('click',()=>showLesson(region,action,back));
    }
  }

  function showLesson(region,action,back){
    if(region.id==='neck'){
      Rehab.exercise(action.id,{onBack:back,onMove:id=>{
        const category=RehabCatalog.categoryFor(region,id);
        if(category)showLesson(region,REHAB_LIBRARY[id],()=>bodyModule(region,category));
      }});
      return;
    }
    lesson(action,back);
  }

  function lesson(action,returnTo){
    const animated=action.animated;
    panel(action.zh,action.en,
      '<p class="lesson-purpose">'+action.purpose+'</p>'+
      (action.guided?'<p class="guided-read"><strong>需专业指导</strong> · 仅供观摩，练习方向与幅度由专业人员确认。</p>':'')+
      '<div class="motion-stage"><canvas id="figure" aria-label="'+action.zh+'侧面分步示意"></canvas></div>'+
      '<p id="phase-caption" class="phase-caption" aria-live="off"></p>'+
      '<div class="lesson-safety"><p>'+stop+'</p><p class="urgent-line">'+urgent+'</p></div>'+
      '<div class="motion-controls">'+button(animated?'播放示范':'播放分步图解','play','')+button('重播','replay')+
      '<label class="motion-speed">速度<select id="speed"><option value=".5">0.5×</option><option value="1" selected>1×</option></select></label>'+
      '<input type="range" id="seek" min="0" max="1000" value="0" aria-label="演示进度">'+
      (animated?button('关节定位','anatomy')+button('常见错误','error-mode'):'')+'</div>'+
      '<div class="lesson-stages">'+action.stages.map((stage,i)=>'<button data-stage="'+i+'" aria-pressed="false">'+stage+'</button>').join('')+'</div>'+
      '<ul class="lesson-cues">'+action.cues.map(cue=>'<li>'+cue+'</li>').join('')+'</ul>'+
      note('动作示范、训练次数与时长待 JKS 专业审核。')+
      '<div class="screen-feedback"><label for="lesson-feedback">学习或练习后，你的症状有什么变化？</label>'+
      '<select id="lesson-feedback"><option value="">选择你观察到的变化</option>'+
      Object.entries(LumbarScreen.feedback).map(([id,[label]])=>'<option value="'+id+'">'+label+'</option>').join('')+
      '</select><p id="feedback-message" role="status" hidden></p></div>'+
      '<div class="next-links">'+button('已看懂示范','seen',watched.has(action.id)?'ghost':'')+('speechSynthesis'in window?button('朗读要领','read-cues'):'')+'</div>',returnTo);
    const canvas=$('#figure'), context=canvas.getContext('2d');
    const stageStarts={glide:[0,.16,.59,.95],prone:[0,.25,.5,.75,.96],cat:[0,.25,.5,.75]};
    const stops=stageStarts[action.id]??action.stages.map((_,i)=>i/action.stages.length);
    const example={prone:'错误示例 · 骨盆离开垫面',cat:'错误示例 · 肩手错位并屈肘',glide:'错误示例 · 强拉至末端'};
    const duration=animated?(action.id==='glide'?12:10):action.stages.length*2;
    let phase=0,playing=false,wrong=false,layer=false,raf=0,previous=null;
    const play=$('#play'),seek=$('#seek'),caption=$('#phase-caption');
    const stages=[...document.querySelectorAll('[data-stage]')];
    function render(){
      const size=canvas.getBoundingClientRect();
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(1,Math.round(size.width*dpr)),height=Math.max(1,Math.round(size.height*dpr));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      const narrow=size.width<500;
      const view=narrow?{x:126,y:24,w:553,h:330}:{x:0,y:0,w:AcademyFigure.width,h:AcademyFigure.height};
      const scale=Math.min(width/view.w,height/view.h);
      context.setTransform(1,0,0,1,0,0);context.fillStyle='#1b303a';context.fillRect(0,0,width,height);
      context.setTransform(scale,0,0,scale,(width-view.w*scale)/2-view.x*scale,(height-view.h*scale)/2-view.y*scale);
      let current=stops.findLastIndex(t=>phase+.00005>=t);
      if(action.id==='cat'&&phase>=.96)current=2;
      AcademyFigure.paint(context,action.id,phase,Math.max(0,current),{wrong,layer});
      const text=wrong?example[action.id]:action.stages[Math.max(0,current)];
      if(caption.textContent!==text)caption.textContent=text;
      caption.classList.toggle('warning',wrong);
      stages.forEach((s,i)=>s.setAttribute('aria-pressed',!wrong&&current===i));
      if(seek)seek.value=String(Math.round(phase*1000));
    }
    function setPlaying(value){
      playing=value;
      previous=null;
      play.textContent=playing?'暂停示范':animated?'播放示范':'播放分步图解';
      cancelAnimationFrame(raf);
      if(playing)raf=requestAnimationFrame(tick);
    }
    function tick(t){
      if(!playing)return;
      if(previous!==null)phase=Math.min(1,phase+Math.min(.06,(t-previous)/1000)*Number($('#speed').value)/duration);
      previous=t;render();
      if(phase>=1)setPlaying(false);else raf=requestAnimationFrame(tick);
    }
    const observer=new ResizeObserver(render);observer.observe(canvas);
    cleanup=()=>{setPlaying(false);observer.disconnect();if('speechSynthesis'in window)speechSynthesis.cancel()};
    event('#play',()=>{if(phase>=1)phase=0;setPlaying(!playing)});
    event('#seek',e=>{setPlaying(false);phase=Number(e.target.value)/1000;render()},'input');
    event('#replay',()=>{phase=0;render();setPlaying(true)});
    event('#anatomy',e=>{layer=!layer;e.target.setAttribute('aria-pressed',layer);render()});
    event('#error-mode',e=>{
      wrong=!wrong;setPlaying(false);
      phase=wrong?.35:0;e.target.textContent=wrong?'返回正确示范':'常见错误';
      e.target.setAttribute('aria-pressed',wrong);render();
    });
    stages.forEach((s,i)=>s.addEventListener('click',()=>{
      setPlaying(false);phase=stops[i];
      if(wrong){wrong=false;$('#error-mode').textContent='常见错误';$('#error-mode').setAttribute('aria-pressed','false')}
      render();
    }));
    event('#seen',e=>{see(action);e.target.textContent='已记录观摩';e.target.disabled=true});
    event('#lesson-feedback',e=>{
      const feedback=LumbarScreen.feedback[e.target.value];
      const message=$('#feedback-message');
      message.hidden=!feedback;
      message.textContent=feedback?.[1]??'';
    },'change');
    event('#read-cues',()=>{
      const speech=new SpeechSynthesisUtterance(action.cues.join(' '));
      speech.lang='zh-CN';speech.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(speech);
    });
    render();
  }

  function freshRow(){
    return {id:exercises.find(AcademyProgram.eligibility)?.id??'',sets:'',reps:'',seconds:'',side:'',frequency:''};
  }
  function options(entries,current){
    return [...entries].map(([id,label])=>'<option value="'+safe(id)+'"'+(id===current?' selected':'')+'>'+safe(label)+'</option>').join('');
  }
  function programBuilder(back){
    if(!AcademyProgram.isLocal()){
      panel('我的康复训练','Home Practice',note('居家训练分享待专业审核及正式发布。'),typeof back==='function'?back:null);
      return;
    }
    if(!draft.length)draft=[freshRow()];
    panel('我的康复训练','Home Practice',
      '<p class="lesson-purpose">本机流程演练。可排序、填写结构化参数并预览接收页面。</p>'+
      note('动作与参数待审。此处生成的链接仅限本机测试。')+
      '<div id="plan-rows">'+draft.map((row,i)=>
        '<fieldset class="plan-row" data-plan-row="'+i+'"><legend>动作 '+(i+1)+'</legend>'+
        '<label class="plan-name">动作<select name="id">'+options(exercises.filter(AcademyProgram.eligibility).map(e=>[e.id,e.zh]),row.id)+'</select></label>'+
        '<div class="plan-fields"><label>组数<input name="sets" type="number" min="1" max="30" step="1" inputmode="numeric" value="'+safe(row.sets??'')+'"></label>'+
        '<label>次数<input name="reps" type="number" min="1" max="100" step="1" inputmode="numeric" value="'+safe(row.reps??'')+'"></label>'+
        '<label>秒数<input name="seconds" type="number" min="1" max="3600" step="1" inputmode="numeric" value="'+safe(row.seconds??'')+'"></label>'+
        '<label>左右侧<select name="side">'+options(AcademyProgram.sides,row.side)+'</select></label>'+
        '<label>频率<select name="frequency">'+options(AcademyProgram.frequencies,row.frequency)+'</select></label></div>'+
        '<div class="plan-order"><button data-order="-1"'+(i===0?' disabled':'')+'>上移</button><button data-order="1"'+(i===draft.length-1?' disabled':'')+'>下移</button><button data-remove'+(draft.length===1?' disabled':'')+'>移除</button></div></fieldset>'
      ).join('')+'</div><p id="plan-error" class="warning" role="alert" hidden></p>'+
      '<div class="next-links">'+button('添加动作','plan-add')+button('预览接收页面','plan-preview','')+'</div>',typeof back==='function'?back:null);
    function read(){
      draft=[...document.querySelectorAll('[data-plan-row]')].map(e=>Object.fromEntries([...e.querySelectorAll('[name]')].map(x=>[x.name,x.value])));
    }
    document.querySelectorAll('[data-plan-row]').forEach((row,i)=>{
      row.addEventListener('change',read);
      row.querySelector('[data-remove]').addEventListener('click',()=>{read();draft.splice(i,1);programBuilder(back)});
      for(const order of row.querySelectorAll('[data-order]'))order.addEventListener('click',()=>{
        read();
        const j=i+Number(order.dataset.order);
        if(j>=0&&j<draft.length)[draft[i],draft[j]]=[draft[j],draft[i]];
        programBuilder(back);
      });
    });
    $('#plan-add').disabled=draft.length>=15;
    event('#plan-add',()=>{read();if(draft.length<15){draft.push(freshRow());programBuilder(back);$('#plan-rows').lastElementChild.scrollIntoView({block:'nearest'})}});
    event('#plan-preview',()=>{
      read();
      try{preview(AcademyProgram.create(draft),false)}
      catch(error){const banner=$('#plan-error');banner.hidden=false;banner.textContent=error.message}
    });
  }

  function summary(plan){
    return '<ol class="plan-preview-list">'+plan.items.map(row=>
      '<li><b>'+registry.get(row.id).zh+'</b><span>'+safe(AcademyProgram.describe(row))+'</span></li>'
    ).join('')+'</ol>';
  }
  function forgetLink(){
    if(location.hash.startsWith(AcademyProgram.prefix))history.replaceState(null,'',location.pathname+location.search);
  }
  function preview(plan,receiver){
    panel(receiver?'收到的康复训练':'核对接收内容',receiver?'Local Training Link':'Recipient Preview',
      note('本机演练 · 内容待专业审核')+summary(plan)+
      '<div class="next-links">'+(receiver?button('开始本机演练','simulate','')+button('返回学院','practice-exit'):
        button('生成本机测试链接','make-link','')+button('返回修改','edit-plan'))+'</div>'+
      '<div id="result-link"></div>');
    if(receiver){
      event('#simulate',()=>session(plan,0));
      event('#practice-exit',()=>{forgetLink();closePanel()});
      return;
    }
    event('#edit-plan',programBuilder);
    event('#make-link',()=>{
      const address=AcademyProgram.link(plan);
      const result=$('#result-link');
      result.innerHTML='<label class="next-search">本机测试链接<input readonly id="address"></label>'+
        '<div class="next-links"><button class="btn ghost" id="copy-plan">复制</button><a class="btn" id="open-plan">打开接收页面</a></div><p class="next-note" id="copy-status" role="status"></p>';
      $('#address').value=address;$('#open-plan').href=address;
      event('#copy-plan',async()=>{
        try{await navigator.clipboard.writeText(address);$('#copy-status').textContent='已复制本机链接'}
        catch(_){$('#address').select();$('#copy-status').textContent='已选中链接，可手动复制。'}
      });
    });
  }

  function timeText(seconds){
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  }
  function session(plan,index){
    const row=plan.items[index],action=registry.get(row.id);
    panel(action.zh,'本机演练 · '+(index+1)+' / '+plan.items.length,
      note('动作安排 · '+safe(AcademyProgram.describe(row)))+
      '<div class="motion-stage"><canvas id="session-figure" aria-label="'+action.zh+'起始位图解"></canvas></div>'+
      '<p class="lesson-safety">'+stop+'</p><p class="session-clock" id="clock">00:00</p>'+
      '<div class="next-links">'+button('开始计时','timer-toggle','')+
      button('复位','timer-reset')+(row.reps?button('记录一次','rep-add')+'<output id="rep-count">0 / '+row.reps+' 次</output>':'')+button(index===plan.items.length-1?'完成演练':'下一个动作','session-next')+
      button('退出演练','session-exit')+'</div>');
    let elapsed=0,since=null,reps=0;
    const refresh=()=>{
      const seconds=Math.floor((elapsed+(since===null?0:performance.now()-since))/1000);
      $('#clock').textContent=timeText(seconds);
    };
    const canvas=$('#session-figure');
    canvas.width=AcademyFigure.width;canvas.height=AcademyFigure.height;
    AcademyFigure.paint(canvas.getContext('2d'),action.id,0,0);
    const ticker=setInterval(refresh,250);
    cleanup=()=>clearInterval(ticker);
    event('#timer-toggle',e=>{
      if(since===null){since=performance.now();e.target.textContent='暂停计时'}
      else{elapsed+=performance.now()-since;since=null;e.target.textContent='继续计时'}
      refresh();
    });
    event('#timer-reset',()=>{
      elapsed=0;since=null;reps=0;$('#timer-toggle').textContent='开始计时';refresh();
      if(row.reps){$('#rep-count').value='0 / '+row.reps+' 次';$('#rep-add').disabled=false}
    });
    event('#rep-add',e=>{
      reps=Math.min(reps+1,row.reps);$('#rep-count').value=reps+' / '+row.reps+' 次';
      e.target.disabled=reps===row.reps;
    });
    event('#session-next',()=>{
      if(index+1<plan.items.length){session(plan,index+1);return}
      try{localStorage.setItem(rehearsalKey,new Date().toISOString())}catch(_){}
      forgetLink();
      panel('已完成本机演练','Practice Rehearsed',
        '<p class="lead">已走完 '+plan.items.length+' 个动作的接收与计时流程。</p>'+
        button('返回学院','done-training',''));
      event('#done-training',closePanel);
    });
    event('#session-exit',()=>{forgetLink();closePanel()});
  }
  function route(){
    try{
      if(location.hash.startsWith(AcademyProgram.prefix)){
        preview(AcademyProgram.decode(location.hash),true);
        return;
      }
      if(location.hash.startsWith('#exercise=')){
        const action=registry.get(location.hash.slice(10));
        if(action){
          showLesson(lumbar,action,()=>bodyModule(lumbar,RehabCatalog.categoryFor(lumbar,action.id)));
        }
      }
    }catch(error){panel('链接无法打开','Local Training',note(safe(error.message)))}
  }

  $('#professional').addEventListener('click',professional);
  $('#my-training').addEventListener('click',programBuilder);
  $('#bQuick').addEventListener('click',()=>{if(!busy())(inRehab()?rehabHome:quick)()});
  addEventListener('hashchange',route);
  route();
  return {handbook:rehabHome,symptoms:symptomHome,body:bodyHome,professional};
})();
