'use strict';
const AcademyUI=(()=>{
  const exercises=ACADEMY_EXERCISES;
  const registry=AcademyProgram.exercises;
  const lumbar=RehabCatalog.regions.find(region=>region.id==='lumbar');
  const watchKey='academy_b_academy_v2_watched';
  const rehearsalKey='academy_b_academy_v2_rehearsal';
  const allLessons=new Map(exercises.flatMap(course=>(course.units??[course]).map(action=>[action.id,{course,action}])));
  let watched;
  try{
    const data=JSON.parse(localStorage.getItem(watchKey)||'[]');
    watched=new Set(Array.isArray(data)?data.filter(id=>(registry.has(id)||allLessons.has(id))):[]);
  }catch(_){watched=new Set()}
  let professionalMode=false;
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
  function see(action,reward=true){
    if(watched.has(action.id))return;
    watched.add(action.id);
    try{localStorage.setItem(watchKey,JSON.stringify([...watched]))}catch(_){}
    if(reward&&S.started)addXP(5,'观摩动作');
  }
  function quick(){
    const today=S.lastQuiet===quietDay();
    panel('修习入口','Practice',
      '<p class="lead">从一次静息修习开始，或直接找到要看的动作。</p><div class="next-links">'+
      button(today?'今日已完成 · 再次静息':'今日修习 · 静心呼吸','quiet','')+button('运动复健馆','courses')+button('我的复健训练','program')+'</div>');
    event('#quiet',breathing);
    event('#courses',()=>{professionalMode=false;enterRehab()});
    event('#program',programBuilder);
  }

  function professional(){
    panel('专业训练学院','Jedi Professional Academy',
      '<p class="lead">从身体结构、动作控制和专业示范进入原有修习。</p>'+
      '<div class="next-links">'+button('脊骨神经殿堂','pro-spine','')+button('动作控制试炼','pro-game')+
      button('绝地运动复健馆','pro-library')+'</div>'+
      note('JKS 专业新课将在审定后逐步开放。'));
    event('#pro-spine',hall);
    event('#pro-game',training);
    event('#pro-library',()=>{professionalMode=true;enterRehab()});
  }

  function rehabHome(){
    panel('绝地运动复健馆','Movement Rehabilitation Hall',
      '<div class="hall-paths">'+
      '<button class="hall-path" id="nav-symptoms"><b>症状导航</b><small>根据身体不适查找相关运动方法</small></button>'+
      '<button class="hall-path" id="nav-body"><b>部位导航</b><small>根据身体部位浏览复健运动</small></button></div>'+
      '<div class="hall-training">'+button('我的复健训练','hall-training')+'</div>',closePanel);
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
        const label=region.name;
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

  function bindCards(region,actions,back){
    for(const action of actions){
      const card=$('[data-ex="'+action.id+'"]');
      const canvas=card.querySelector('canvas');
      if(region.id==='neck')RehabPlayer.thumbnail(canvas,REHAB_MOTIONS[action.id]);
      else{
        const ctx=canvas.getContext('2d'),scale=canvas.height/320;
        ctx.setTransform(scale,0,0,scale,(canvas.width-AcademyFigure.width*scale)/2,-24*scale);
        AcademyFigure.paint(ctx,action.id,.49,0);
      }
      card.addEventListener('click',()=>showLesson(region,action,back));
    }
  }

  function showLesson(region,action,back){
    if(region.id==='neck'){
      Rehab.exercise(action.id,{onBack:back,professional:professionalMode,onMove:id=>{
        const category=RehabCatalog.categoryFor(region,id);
        if(category)showLesson(region,REHAB_LIBRARY[id],()=>bodyModule(region,category));
      }});
      return;
    }
    if(action.units){showSeries(action,back);return}
    lesson(action,action,back);
  }

  function showSeries(course,back){
    const units=course.units.filter(unit=>professionalMode||!unit.professionalOnly);
    const reopen=()=>showSeries(course,back);
    panel(course.zh,course.en,'<p class="lesson-purpose">'+safe(course.purpose)+'</p>'+
      '<div class="lesson-units">'+units.map(unit=>
        '<button type="button" class="lesson-row" data-unit="'+safe(unit.id)+'"><span><b>'+safe(unit.zh)+
        '</b><small lang="en">'+safe(unit.en)+'</small></span><span class="lesson-status">'+
        (unit.professionalOnly?'专业待审':unit.still?'体位示意':'看示范')+'</span></button>').join('')+'</div>'+
      (course.guided?note('需专业指导。请按所需动作分别查看。'):'')+
      (professionalMode&&course.professionalNote?note(safe(course.professionalNote)):''),
      back);
    for(const unit of units)event('[data-unit="'+unit.id+'"]',()=>lesson(unit,course,reopen));
  }

  function lesson(action,course,returnTo){
    const guided=action.guided||course.guided;
    const errorLabels={'prone-press':'错误示例 · 骨盆抬起','prone-elbows':'错误示例 · 骨盆抬起',
      cat:'错误示例 · 屈肘或支点移位','glide-knee':'错误示例 · 强拉到末端'};
    const reviewReference=AcademyProgram.isLocal()&&professionalMode&&action.referenceParameters;
    panel(action.zh,action.en,'<article class="exercise-lesson">'+
      '<p class="lesson-purpose">'+safe(action.purpose)+'</p>'+
      (guided?'<p class="lesson-guidance"><strong>需专业指导</strong> · 目前开放示范观摩</p>':'')+
      '<div class="motion-stage"><canvas id="figure" role="img" aria-label="'+safe(action.zh)+'动作示意"></canvas></div>'+
      (action.still?
        '<div class="lesson-still"><span>体位示意</span>'+button('记录学习','seen')+'</div>':
        '<div class="motion-controls">'+button('播放','play','')+button('重播','replay')+
        '<label class="motion-speed">速度 <select id="speed"><option value=".5">0.5×</option><option value="1" selected>1×</option></select></label>'+
        '<input type="range" id="seek" min="0" max="1000" value="0" aria-label="演示进度"></div>')+
      '<h3>动作要领</h3><ol class="lesson-cues">'+action.cues.map(cue=>'<li>'+safe(cue)+'</li>').join('')+'</ol>'+
      '<p class="lesson-parameters">'+safe(action.parameters??'训练次数、组数与时长待专业审核。')+
      '<span id="watch-status" role="status">'+(watched.has(action.id)?'已记录学习':'')+'</span></p>'+
      '<aside class="lesson-safety"><p><b>何时停止</b> '+safe(LumbarLibrary.stopCriteria)+'</p>'+
      '<p class="urgent-line"><b>急症</b> '+safe(urgent)+'</p></aside>'+
      (professionalMode?'<details class="rehab-extra lesson-professional"><summary>专业观察</summary>'+
        '<p>示意姿态与幅度待 JKS 专业审核。</p>'+
        '<div class="next-links">'+button('关节定位','anatomy')+
        (errorLabels[action.id]?button('常见错误','error-mode'):'')+'</div>'+
        '<p id="error-label" class="warning" hidden></p>'+
        (reviewReference?'<p>'+safe(reviewReference)+'</p>':'')+
        (course.professionalNote?'<p>'+safe(course.professionalNote)+'</p>':'')+
        '</details>':'')+'</article>',returnTo);

    const canvas=$('#figure'),context=canvas.getContext('2d');
    const seek=$('#seek'),play=$('#play'),speed=$('#speed');
    let phase=0,playing=false,wrong=false,layer=false,raf=0,previous=null;
    function render(){
      const size=canvas.getBoundingClientRect();
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(1,Math.round(size.width*dpr)),height=Math.max(1,Math.round(size.height*dpr));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      const upright=['standing','flex-sit','glide-sit-basic','glide-sit-ankle'].includes(action.id);
      const view={x:116,y:upright?4:24,w:606,h:upright?334:314};
      const scale=Math.min(width/view.w,height/view.h);
      context.setTransform(1,0,0,1,0,0);
      context.fillStyle='#1b303a';context.fillRect(0,0,width,height);
      context.setTransform(scale,0,0,scale,(width-view.w*scale)/2-view.x*scale,(height-view.h*scale)/2-view.y*scale);
      AcademyFigure.paint(context,action.id,phase,0,{wrong,layer});
      if(seek)seek.value=String(Math.round(phase*1000));
    }
    function remember(){
      see(action);
      if(course!==action)see(course,false);
      $('#watch-status').textContent='已记录学习';
    }
    function setPlaying(value){
      playing=value;previous=null;
      if(play){play.textContent=playing?'暂停':'播放';play.setAttribute('aria-pressed',String(playing))}
      cancelAnimationFrame(raf);
      if(playing)raf=requestAnimationFrame(tick);
    }
    function tick(time){
      if(!playing)return;
      if(previous!==null)phase=Math.min(1,phase+Math.min(.06,(time-previous)/1000)*Number(speed.value)/7);
      previous=time;render();
      if(phase<1){raf=requestAnimationFrame(tick);return}
      setPlaying(false);
      if(!wrong)remember();
    }
    const observer=new ResizeObserver(render);
    observer.observe(canvas);
    cleanup=()=>{setPlaying(false);observer.disconnect()};
    event('#play',()=>{if(phase>=1)phase=0;setPlaying(!playing)});
    event('#seek',e=>{setPlaying(false);phase=Number(e.target.value)/1000;render()},'input');
    event('#replay',()=>{phase=0;render();setPlaying(true)});
    event('#anatomy',e=>{layer=!layer;e.target.setAttribute('aria-pressed',String(layer));render()});
    event('#error-mode',e=>{
      wrong=!wrong;setPlaying(false);phase=wrong?.49:0;
      e.target.textContent=wrong?'返回正确示范':'常见错误';
      const label=$('#error-label');
      label.textContent=errorLabels[action.id];label.hidden=!wrong;render();
    });
    event('#seen',e=>{remember();e.target.disabled=true});
    if(action.still&&watched.has(action.id))$('#seen').disabled=true;
    render();
  }

  function freshRow(){
    return {id:exercises.find(AcademyProgram.eligibility)?.id??'',sets:'',reps:'',seconds:'',side:'',frequency:''};
  }
  function options(entries,current){
    return [...entries].map(([id,label])=>'<option value="'+safe(id)+'"'+(id===current?' selected':'')+'>'+safe(label)+'</option>').join('');
  }
  function learningHistory(){
    const ids=[...watched].filter(id=>allLessons.has(id));
    if(!ids.length)return note('看完示范后，学习记录会保存在这台设备。');
    return '<details class="rehab-extra"><summary>学习记录 · '+ids.length+' 项</summary><ul>'+
      ids.map(id=>'<li>'+safe(allLessons.get(id).action.zh)+'</li>').join('')+'</ul></details>';
  }
  function programBuilder(back){
    if(!AcademyProgram.isLocal()){
      panel('我的复健训练','Home Practice',note('居家跟练与训练分享待专业审核。')+learningHistory(),typeof back==='function'?back:null);
      return;
    }
    if(!draft.length)draft=[freshRow()];
    panel('我的复健训练','Home Practice',
      '<p class="lesson-purpose">本机流程演练。可排序、填写结构化参数并预览接收页面。</p>'+
      note('动作与参数待审。此处生成的链接仅限本机测试。')+learningHistory()+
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
    panel(receiver?'收到的复健训练':'核对接收内容',receiver?'Local Training Link':'Recipient Preview',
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
        const id=location.hash.slice(10);
        const course=registry.get(id);
        const item=allLessons.get(id);
        if(course){
          showLesson(lumbar,course,()=>bodyModule(lumbar,RehabCatalog.categoryFor(lumbar,id)));
        }else if(item&&(!item.action.professionalOnly||professionalMode)){
          lesson(item.action,item.course,()=>showSeries(item.course,()=>bodyRegion(lumbar)));
        }
      }
    }catch(error){panel('链接无法打开','Local Training',note(safe(error.message)))}
  }

  $('#go').addEventListener('click',()=>{professionalMode=false});
  $('#professional').addEventListener('click',professional);
  $('#my-training').addEventListener('click',programBuilder);
  $('#bQuick').addEventListener('click',()=>{if(!busy())(inRehab()?rehabHome:quick)()});
  addEventListener('hashchange',route);
  route();
  return {handbook:rehabHome,symptoms:symptomHome,body:bodyHome,professional};
})();
