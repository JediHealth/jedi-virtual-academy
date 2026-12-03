'use strict';
/* Articulated side-view teaching model. All coordinates describe the illustration,
   not a patient's anatomy, measurements, or exercise parameters. */
const AcademyFigure = (() => {
  const W=790,H=380,FLOOR=308;
  const pt=(x,y)=>({x,y});
  const add=(a,b)=>pt(a.x+b.x,a.y+b.y);
  const sub=(a,b)=>pt(a.x-b.x,a.y-b.y);
  const mul=(a,k)=>pt(a.x*k,a.y*k);
  const len=a=>Math.hypot(a.x,a.y);
  const unit=a=>mul(a,1/(len(a)||1));
  const normal=a=>pt(-a.y,a.x);
  const mix=(a,b,k)=>add(a,mul(sub(b,a),k));
  const polar=(a,l,d)=>add(a,pt(l*Math.cos(d*Math.PI/180),l*Math.sin(d*Math.PI/180)));
  const limit=(a,min=0,max=1)=>Math.max(min,Math.min(max,a));
  const smooth=t=>t*t*(3-2*t);
  const arc=(a,b,k)=>a+(b-a)*k;
  const chain=(a,b,c,type='leg',extras={})=>({a,b,c,type,...extras});

  function elbow(a,b,upper,lower,bend){
    const ab=sub(b,a);
    const d=Math.max(.001,Math.min(len(ab),upper+lower-.01));
    const along=(upper*upper-lower*lower+d*d)/(2*d);
    const rise=Math.sqrt(Math.max(0,upper*upper-along*along));
    const axis=unit(ab);
    return add(a,add(mul(axis,along),mul(normal(axis),rise*bend)));
  }
  function arm(a,c,bend=-1,extras={}){
    const axis=sub(c,a);
    if(len(axis)>139.95)c=add(a,mul(unit(axis),139.95));
    return chain(a,elbow(a,c,73,67,bend),c,'arm',extras);
  }
  function forearm(a,b,c,extras={}) {return chain(a,b,c,'arm',extras)}
  function leg(a,b,c,foot,extras={}) {return chain(a,b,c,'leg',{foot,...extras})}
  function body(spine,face,headAngle,near,far,extras={}){
    const shoulder=spine.at(-1);
    const axis=unit(sub(shoulder,spine.at(-2)));
    const neck=add(shoulder,mul(axis,16));
    const head=add(neck,mul(axis,16));
    return {spine,neck,head,face,headAngle,near,far,...extras};
  }
  function prone(progress,wrong){
    const hip=pt(446,wrong?256:278);
    const chest=pt(308+19*progress,272-103*progress);
    const elbowSupport=pt(281,293), forehand=pt(222,293);
    const prep=forearm(chest,pt(294,293),forehand,{hand:-4});
    const elbows=forearm(chest,elbowSupport,forehand,{hand:0});
    const palm=pt(271,299);
    const palms=arm(chest,palm,-1,{hand:0});
    const fore=progress<=.39?chain(chest,mix(prep.b,elbows.b,smooth(progress/.39)),forehand,'arm',{hand:0})
      :chain(chest,mix(elbows.b,palms.b,smooth(limit((progress-.39)/.24))),mix(forehand,palms.c,smooth(limit((progress-.39)/.24))),'arm',{hand:0});
    const back=[hip,pt(410,275-17*progress),pt(372,274-45*progress),pt(341,274-77*progress),chest];
    const thighAngle=wrong?14:4;
    const knee=polar(hip,108,thighAngle);
    const ankle=polar(knee,113,wrong?7:0);
    const l=leg(hip,knee,ankle,5);
    const far=offsetLimb(l,pt(3,-8));
    return body(back,-1,arc(-86,0,progress)+(wrong?18:0),[l,fore],
      [far,offsetLimb(fore,pt(14,-6))],{contacts:[pt(452,302),pt(272,302)],mode:'prone'});
  }
  function cat(sample,wrong){
    const hip=pt(475+(wrong?27:0),190);
    const sh=pt(299+(wrong?21:0),158.08+(wrong?26:0));
    const wrist=pt(299,298), knee=pt(475,293);
    const thigh=leg(hip,knee,pt(574,295),4);
    const hand=arm(sh,wrist,-1,{hand:0});
    const [p,l,t,c]=sample;
    const spine=[hip,pt(434,187-23*p),pt(390,185-41*l),pt(345,177-28*t),sh];
    const pose=body(spine,-1,28*c+59,[thigh,hand],
      [offsetLimb(thigh,pt(12,-8)),offsetLimb(hand,pt(13,-8))],
      {contacts:[pt(287,304),pt(475,304)],mode:'cat'});
    pose.head=add(pose.neck,pt(-20,12+14*c));pose.neck=add(sh,pt(-14,4+6*c));
    return pose;
  }
  function planted(hip){
    const ankle=pt(hip.x+145,291);
    return leg(hip,elbow(hip,ankle,108,109,-1),ankle,0);
  }
  function lying(near,far,extras={}){
    const hip=near.a;
    const points=[hip,pt(hip.x-36,hip.y+2),pt(hip.x-75,hip.y-2),pt(hip.x-113,hip.y-6),pt(hip.x-145,hip.y-2)];
    const shoulder=points.at(-1);
    const anterior=extras.arms||[arm(shoulder,pt(shoulder.x+116,shoulder.y+15),1,{hand:180})];
    const pose=body(points,1,-88,[near,...anterior],[far],{mode:'lying',...extras});
    pose.head=pt(shoulder.x-37,280);pose.neck=pt(shoulder.x-14,278);
    return pose;
  }
  function glide(extension,ankle,wrong){
    const hip=pt(391,280), knee=polar(hip,111,-68);
    const shinAngle=arc(61,-40,extension);
    const a=polar(knee,113,shinAngle);
    const near=leg(hip,knee,a,arc(18,-15,extension)+ankle*26);
    const far=offsetLimb(planted(hip),pt(13,0));
    const start=pt(245,269);
    const support=mix(hip,knee,.58);
    const hands=arm(start,add(support,pt(9,7)),1,{hand:124});
    const pose=lying(near,far,{arms:[hands,offsetLimb(hands,pt(8,-8))],contacts:[pt(391,303),pt(far.c.x+5,303)],mode:'glide'});
    if(wrong)pose.note='强拉至末端 · 错误示例';
    return pose;
  }
  function offsetLimb(limb,delta){
    return {...limb,a:add(limb.a,delta),b:add(limb.b,delta),c:add(limb.c,delta)};
  }

  // Non-animated plates authored as poses. Each pose is inspected independently.
  function staticPose(id,step){
    const hip=pt(389,280), flat=planted(hip);
    const plantedFar=offsetLimb(flat,pt(11,-6));
    switch(id){
    case 'breath': {
      const supported=leg(hip,pt(413,177),pt(522,177),-48);
      return lying(supported,offsetLimb(supported,pt(10,-5)),{bench:{x:400,y:188,w:170,h:119},wash:step===1?8:0});
    }
    case 'standing': {
      const pelvis=pt(418,205),bend=step===1;
      const shoulder=pt(bend?446:420,112),feet=pt(420,297);
      return body([pelvis,pt(416,183),pt(423,158),pt(bend?435:421,133),shoulder],-1,bend?17:0,
        [leg(pelvis,pt(415,251),feet,157),arm(shoulder,pt(438,213),-1,{hand:80})],
        [leg(pt(424,207),pt(427,252),pt(431,292),150)],{mode:'standing',contacts:[feet]});
    }
    case 'flex-lie': {
      if(!step)return lying(flat,plantedFar);
      const k=polar(hip,110,-125),a=polar(k,112,44);
      const clasp=arm(pt(244,269),add(k,pt(8,9)),1,{hand:104});
      const bent=leg(hip,k,a,26);
      return lying(bent,step===2?offsetLimb(bent,pt(14,-9)):plantedFar,{arms:[clasp]});
    }
    case 'flex-sit':
    case 'glide-sit': {
      const pelvis=pt(369,200),forward=step===1&&id==='flex-sit',lift=step===1&&id==='glide-sit';
      const knee=pt(467,205),a=lift?polar(knee,106,-20):pt(469,291);
      const shoulder=pt(forward?430:374,forward?148:99);
      return body([pelvis,pt(374,175),pt(forward?391:377,149),pt(forward?415:376,126),shoulder],1,forward?44:lift?-15:0,
        [leg(pelvis,knee,a,lift?-69:12),arm(shoulder,pt(forward?476:433,218),1,{hand:forward?70:8})],
        [leg(pt(365,196),pt(458,202),pt(460,290),12)],{bench:{x:331,y:214,w:92,h:91},mode:'sitting'});
    }
    case 'tilt': {
      const p=lying(flat,plantedFar);
      p.spine[1].y+=step===1?-13:step===2?5:0;
      p.mode='tilt';return p;
    }
    case 'rotate': {
      const a=step===1?pt(532,289):flat.c;
      const legShape=leg(hip,step===1?pt(513,253):flat.b,a,5);
      const p=lying(legShape,offsetLimb(legShape,pt(14,-7)));
      p.mode='rotation';return p;
    }
    case 'bridge': {
      const height=[0,23,47][step],pelvis=pt(389,280-height);
      const lift=leg(pelvis,elbow(pelvis,flat.c,108,109,-1),flat.c,0);
      const p=lying(lift,offsetLimb(lift,pt(11,-6)));
      p.spine=[pelvis,pt(351,280-height*.72),pt(314,280-height*.47),pt(275,271-height*.13),pt(244,274)];
      p.near[1]=arm(pt(244,272),pt(366,295),1,{hand:179});return p;
    }
    case 'plank': {
      const pelvis=pt(421,step===1?236:275),knee=pt(524,293);
      const shoulder=pt(282,222),under=forearm(shoulder,pt(282,292),pt(219,296),{hand:0});
      return body([pelvis,pt(387,step===1?231:269),pt(352,step===1?227:254),pt(319,230),shoulder],1,-15,
        [leg(pelvis,knee,pt(583,292),0),under],[leg(pt(425,pelvis.y-12),pt(525,280),pt(585,283),0)],
        {mode:'side',contacts:[pt(265,303),pt(525,303)]});
    }
    case 'dead': {
      const k=step===1?pt(469,201):pt(420,177), a=step===1?pt(534,292):pt(525,181);
      const far=leg(hip,pt(416,170),pt(521,177),-24);
      return lying(leg(hip,k,a,-18),far,{arms:[arm(pt(244,274),pt(270,138),-1,{hand:89})]});
    }
    case 'foam': {
      const pelvis=pt(382+(step===1?18:0),step===2?270:249);
      const shoulder=pt(341,146);
      return body([pelvis,pt(369,220),pt(358,199),pt(349,172),shoulder],1,13,
        [planted(pelvis),arm(shoulder,pt(270,294),1,{hand:179})],
        [offsetLimb(planted(pelvis),pt(13,-7))],{roller:step!==2?pt(378,280):null,mode:'sitting'});
    }
    case 'figure4': {
      if(!step)return lying(flat,plantedFar);
      const supportKnee=step===2?pt(435,179):flat.b;
      const supporting=leg(hip,supportKnee,step===2?pt(518,230):flat.c,12);
      const cross=leg(hip,pt(399,202),mix(hip,supportKnee,.69),12);
      const arms=step===2?[arm(pt(244,272),pt(412,221),1,{hand:115})]:null;
      return lying(cross,supporting,{arms,mode:'figure4'});
    }
    default:return lying(flat,plantedFar);
    }
  }

  function sample(values,phase){
    const count=values.length-1,x=limit(phase)*count,i=Math.min(count-1,Math.floor(x));
    return arc(values[i],values[i+1],smooth(x-i));
  }
  function model(id,phase,stage,wrong=false){
    if(id==='prone')return prone(sample([0,.39,.6,1,0],phase),wrong);
    if(id==='cat'){
      const wave=t=>sample([0,1,0,-1,0],t);
      return cat([0,.015,.03,.04].map(lag=>wave(phase-lag)),wrong);
    }
    if(id==='glide'){
      const ext=wrong?1:sample([0,.55,.05,.5,.5,.5,0],phase);
      const ankle=phase<.53||phase>.9?0:Math.sin((phase-.53)*Math.PI*11)*Math.sin(limit((phase-.53)/.37)*Math.PI);
      return glide(ext,wrong?.65:ankle,wrong);
    }
    return staticPose(id,stage);
  }

  function path(ctx,points){
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
  }
  function contour(ctx,points){
    ctx.beginPath();
    points.forEach((cur,i)=>{
      const next=points[(i+1)%points.length],mid=mix(cur,next,.5);
      if(!i)ctx.moveTo(mid.x,mid.y);
      else ctx.quadraticCurveTo(cur.x,cur.y,mid.x,mid.y);
    });
    const mid=mix(points[0],points[1],.5);
    ctx.quadraticCurveTo(points[0].x,points[0].y,mid.x,mid.y);ctx.closePath();
  }
  function oval(ctx,p,rx,ry,rotation=0){
    ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,rotation,0,Math.PI*2);
  }
  function ribbon(ctx,centers,widths,fill,stroke){
    const offsets=centers.map((p,i)=>mul(normal(unit(sub(centers[Math.min(i+1,centers.length-1)],centers[Math.max(0,i-1)]))),widths[i]));
    const first=add(centers[0],mul(unit(sub(centers[1],centers[0])),-6));
    const last=add(centers.at(-1),mul(unit(sub(centers.at(-1),centers.at(-2))),5));
    contour(ctx,[first,...centers.map((p,i)=>add(p,offsets[i])),last,...centers.map((p,i)=>sub(p,offsets[i])).reverse()]);
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=.85;ctx.stroke();
  }
  function material(ctx,a,b,light,middle,dark){
    const n=mul(normal(unit(sub(b,a))),22),from=add(a,n),to=sub(a,n);
    const g=ctx.createLinearGradient(from.x,from.y,to.x,to.y);
    g.addColorStop(0,dark);g.addColorStop(.46,middle);g.addColorStop(.75,light);g.addColorStop(1,middle);
    return g;
  }
  function handShape(ctx,p,d,shade){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(d*Math.PI/180);
    contour(ctx,[pt(-6,-6),pt(-24,-5),pt(-31,-1),pt(-29,3),pt(-19,5),pt(-14,5),pt(-13,9),pt(-8,9),pt(0,4),pt(3,0)]);
    ctx.fillStyle=shade;ctx.fill();ctx.restore();
  }
  function footShape(ctx,p,d,far){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate((d??0)*Math.PI/180);
    contour(ctx,[pt(-8,-8),pt(6,-8),pt(12,-2),pt(28,1),pt(33,5),pt(29,9),pt(10,11),pt(-4,11),pt(-10,5)]);
    ctx.fillStyle=far?'#6f7b85':'#aab4bb';ctx.fill();
    ctx.strokeStyle=far?'#66707c':'#d4dbdc';ctx.lineWidth=1;ctx.stroke();
    ctx.restore();
  }
  function paintLimb(ctx,l,far){
    const {a,b,c}=l,leg=l.type==='leg';
    if(leg){
      ribbon(ctx,[a,mix(a,b,.43),b,mix(b,c,.5),c],[20,17,11,12,7],
        far?material(ctx,a,b,'#526776','#425967','#233748'):material(ctx,a,b,'#6a8797','#456476','#223847'),'#243e4b');
      footShape(ctx,c,l.foot,far);
    }else{
      ribbon(ctx,[a,mix(a,b,.49),b,mix(b,c,.48),c],[13,10,8,8,5.5],
        far?material(ctx,a,b,'#ad8468','#9b705b','#65473f'):material(ctx,a,b,'#e5b49a','#b7836a','#7b5447'),'#895f4f');
      handShape(ctx,c,l.hand??0,far?'#a87c64':'#d5a18a');
    }
  }
  function paintHead(ctx,p){
    const s=p.face;
    const skin=material(ctx,p.neck,p.head,'#ecccaf','#c99477','#865d50');
    ribbon(ctx,[p.spine.at(-1),p.neck,p.head],[12,12,14],skin,'#966957');
    ctx.save();ctx.translate(p.head.x,p.head.y);ctx.rotate(p.headAngle*Math.PI/180);ctx.scale(s,1);
    contour(ctx,[pt(-15,13),pt(-23,1),pt(-22,-17),pt(-13,-28),pt(7,-30),pt(18,-22),pt(19,-10),
      pt(22,-4),pt(24,1),pt(19,4),pt(17,13),pt(11,19),pt(1,19),pt(-7,15)]);
    ctx.fillStyle=skin;ctx.fill();ctx.strokeStyle='#9b6f5c';ctx.lineWidth=.8;ctx.stroke();
    contour(ctx,[pt(-13,12),pt(-24,2),pt(-28,-13),pt(-22,-26),pt(-8,-32),pt(10,-31),pt(20,-23),pt(16,-16),pt(4,-18),pt(-5,-9),pt(-5,3)]);
    const hair=ctx.createLinearGradient(0,-30,0,14);
    hair.addColorStop(0,'#534f4c');hair.addColorStop(.45,'#2e2c2e');hair.addColorStop(1,'#181d23');
    ctx.fillStyle=hair;ctx.fill();
    oval(ctx,pt(-23,-10),9,10);ctx.fill();
    oval(ctx,pt(-4,-2),4,6);ctx.fillStyle='#c79a84';ctx.fill();
    path(ctx,[pt(11,-8),pt(16,-7)]);ctx.strokeStyle='#393537';ctx.lineWidth=1.6;ctx.stroke();
    path(ctx,[pt(15,9),pt(18,8)]);ctx.strokeStyle='#926859';ctx.lineWidth=1;ctx.stroke();
    ctx.restore();
  }
  function paintBody(ctx,p,layer){
    for(const l of p.far)paintLimb(ctx,l,true);
    const chest=p.spine.at(-1),hip=p.spine[0];
    const cloth=material(ctx,hip,chest,'#8aa39a','#557b77','#2a4f54');
    ribbon(ctx,p.spine,[23,20+(p.wash||0),24,25,19],cloth,'#35585a');
    const v=unit(sub(p.spine[1],hip)),n=mul(normal(v),18),center=add(hip,mul(v,13));
    path(ctx,[add(center,n),sub(center,n)]);ctx.strokeStyle='#bad3bf';ctx.lineWidth=1.2;ctx.stroke();
    paintHead(ctx,p);
    for(const l of p.near)paintLimb(ctx,l,false);
    if(layer){
      path(ctx,p.spine);ctx.strokeStyle='rgba(161,242,211,.72)';ctx.lineWidth=1.6;
      ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);
      const points=[...p.spine,...p.near.flatMap(l=>[l.a,l.b,l.c])];
      points.forEach((q,i)=>{
        oval(ctx,q,i<5?3.7:4.1,i<5?3.7:4.1);
        ctx.fillStyle='#baf5dd';ctx.fill();ctx.strokeStyle='#294c55';ctx.lineWidth=1;ctx.stroke();
      });
    }
  }
  function paint(ctx,id,phase,stage,opts={}){
    const p=model(id,phase,stage,opts.wrong);
    ctx.clearRect(0,0,W,H);
    const wash=ctx.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,'#1b2e38');wash.addColorStop(.66,'#223d45');wash.addColorStop(1,'#10212b');
    ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);
    ctx.lineWidth=1;ctx.strokeStyle='rgba(182,226,215,.075)';
    for(let x=40;x<W;x+=40){path(ctx,[pt(x,0),pt(x,FLOOR)]);ctx.stroke()}
    for(let y=24;y<FLOOR;y+=30){path(ctx,[pt(0,y),pt(W,y)]);ctx.stroke()}
    const mat=ctx.createLinearGradient(0,FLOOR-9,0,FLOOR+16);
    mat.addColorStop(0,'#95a99a');mat.addColorStop(.26,'#627e78');mat.addColorStop(1,'#354f57');
    ctx.beginPath();ctx.roundRect(131,FLOOR-3,535,16,5);ctx.fillStyle=mat;ctx.fill();
    ctx.strokeStyle='#a5b4a0';ctx.lineWidth=.75;ctx.stroke();
    oval(ctx,pt(404,FLOOR-5),219,11);ctx.fillStyle='#122a34b8';ctx.fill();
    if(p.bench){
      ctx.beginPath();ctx.roundRect(p.bench.x,p.bench.y,p.bench.w,p.bench.h,7);
      ctx.fillStyle='#34555d';ctx.fill();ctx.strokeStyle='#839d98';ctx.stroke();
      ctx.fillStyle='#78918b';ctx.fillRect(p.bench.x,p.bench.y,p.bench.w,8);
    }
    if(p.roller){
      oval(ctx,p.roller,22,23);ctx.fillStyle='#779d92';ctx.fill();ctx.strokeStyle='#b9cabb';ctx.stroke();
      oval(ctx,p.roller,8,8);ctx.fillStyle='#354f57';ctx.fill();
    }
    paintBody(ctx,p,opts.layer);
    if(opts.layer)for(const contact of p.contacts||[]){
      path(ctx,[pt(contact.x-12,contact.y),pt(contact.x+12,contact.y)]);
      ctx.lineWidth=3;ctx.strokeStyle='#a5efd5';ctx.stroke();
    }
    return p;
  }
  return {paint,model,width:W,height:H};
})();
