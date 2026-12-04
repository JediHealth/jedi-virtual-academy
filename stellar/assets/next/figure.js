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
  function prone(kind, lift, wrong) {
    // Fix the pelvis and legs throughout an upper-limb-supported lift.
    const hip=pt(446, wrong?265:282);
    const intensity=kind==='elbows'?lift*.66:lift*1.52;
    const spine=[hip];
    [3,15,32,47].forEach(turn=>spine.push(polar(spine.at(-1),35,182+intensity*turn)));
    const shoulder=spine.at(-1);
    const palm=pt(301,297);
    let support=arm(shoulder,palm,-1,{hand:0});
    support.b.y=Math.min(support.b.y,290);
    if(kind==='elbows'){
      const e=pt(arc(239,304,lift),296);
      support=forearm(shoulder,e,pt(e.x-59,296),{hand:0});
    }
    if(kind==='rest'){
      support=forearm(shoulder,pt(366,295),pt(422,297),{hand:180});
    }
    const knee=polar(hip,108,4),ankle=polar(knee,113,0);
    const lower=leg(hip,knee,ankle,5);
    const pose=body(spine,-1,arc(-72,-8,limit(intensity))+(wrong?25:0),
      [lower,support],[offsetLimb(lower,pt(2,-8)),offsetLimb(support,pt(12,-7))],
      {contacts:[pt(450,303),kind==='elbows'?support.b:palm],mode:kind});
    if(kind==='rest'){pose.head=pt(shoulder.x-32,280);pose.neck=pt(shoulder.x-14,280)}
    return pose;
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
    const anterior=extras.arms||[forearm(shoulder,pt(shoulder.x+65,294),pt(shoulder.x+119,295),{hand:180})];
    const pose=body(points,1,-88,[near,...anterior],[far],{mode:'lying',...extras});
    pose.head=pt(shoulder.x-37,280);pose.neck=pt(shoulder.x-14,278);
    return pose;
  }
  function glide(extension, ankle, wrong) {
    const hip=pt(391,280),knee=polar(hip,108,-66);
    const shin=arc(64,-39,extension);
    const moving=leg(hip,knee,polar(knee,109,shin),arc(14,-9,extension)+ankle*25);
    const other=offsetLimb(planted(hip),pt(13,-1));
    const hold=arm(pt(246,278),add(mix(hip,knee,.67),pt(12,7)),1,{hand:124});
    return lying(moving,other,{arms:[hold,offsetLimb(hold,pt(8,-8))],
      contacts:[pt(391,303),pt(other.c.x+5,303)],mode:'glide',
      note:wrong?'末端强拉 · 错误示意':undefined});
  }
  function offsetLimb(limb,delta){
    return {...limb,a:add(limb.a,delta),b:add(limb.b,delta),c:add(limb.c,delta)};
  }

  function sample(values,phase){
    const count=values.length-1,x=limit(phase)*count,i=Math.min(count-1,Math.floor(x));
    return arc(values[i],values[i+1],smooth(x-i));
  }
  const excursion=phase=>sample([0,.2,1,1,.25,0],phase);

  function standing(lift){
    const ankle=pt(407,297);
    const hip=pt(406-24*lift,196-5*lift);
    const knee=elbow(hip,ankle,53,52,1);
    const spine=[hip];
    [0,6,14,22].forEach(angle=>spine.push(polar(spine.at(-1),25,-90+lift*angle)));
    const shoulder=spine.at(-1);
    const hands=arm(shoulder,pt(hip.x+16,hip.y-2),-1,{hand:62});
    const lower=leg(hip,knee,ankle,0,{footMirror:true});
    return body(spine,-1,9*lift,[lower,hands],[offsetLimb(lower,pt(11,-6)),offsetLimb(hands,pt(8,-4))],
      {mode:'standing',contacts:[ankle]});
  }

  function flexLying(lift,both){
    const hip=pt(389,280),flat=planted(hip);
    const thigh=arc(-50,-133,lift),shin=arc(48,30,lift);
    const knee=polar(hip,108,thigh);
    const moving=leg(hip,knee,polar(knee,109,shin),-2-16*lift);
    const other=offsetLimb(both?moving:flat,pt(13,-5));
    const nearHand=arm(pt(244,278),add(knee,pt(-2,2)),1,{hand:167});
    const otherHand=offsetLimb(nearHand,both?pt(12,-6):pt(6,-6));
    return lying(moving,other,{arms:[otherHand,nearHand],mode:'flex'});
  }

  function seated(lift,kind){
    const glideMode=kind!=='flex';
    const seat=pt(367,glideMode?175:193);
    const knee=pt(471,seat.y+3);
    const bend=glideMode?92-79*lift:92;
    const ankle=polar(knee,103,bend);
    const other=plottedSeatedLeg(seat,knee);
    const upperCurve=glideMode?[0,3,2,0]:[6,25,59,85];
    const spine=[seat];
    upperCurve.forEach(angle=>spine.push(polar(spine.at(-1),25,-90+lift*angle)));
    const shoulder=spine.at(-1);
    const handTarget=glideMode?pt(413,seat.y-13):pt(knee.x-15,knee.y+19);
    const arms=arm(shoulder,handTarget,1,{hand:glideMode?170:82});
    const foot=kind==='glide-ankle'?arc(18,-45,lift):7;
    const headPitch=glideMode?arc(17,-14,lift):55*lift;
    const lower=leg(seat,knee,ankle,foot);
    const pose=body(spine,1,headPitch,[lower,arms],
      [offsetLimb(other,pt(11,-7)),offsetLimb(arms,pt(9,-5))],
      {bench:{x:323,y:seat.y+22,w:118,h:284-seat.y},mode:kind});
    if(glideMode){
      const axis=polar(pt(0,0),1,headPitch-90);
      pose.head=add(pose.neck,mul(axis,18));
    }
    return pose;
  }
  function plottedSeatedLeg(hip,knee){
    return leg(hip,knee,polar(knee,103,89),7);
  }

  function tilted(lift){
    const hip=pt(389,280),flat=planted(hip);
    const pose=lying(flat,offsetLimb(flat,pt(11,-6)));
    pose.spine[1]=pt(352,280-13*lift);
    pose.spine[2]=pt(314,278-8*lift);
    pose.beltAngle=lift*.42;
    return pose;
  }

  function rotate(lift){
    // Map the lateral sweep into an oblique overhead view. The feet stay
    // planted while the legs and pelvis turn together below stable shoulders.
    const project=(lengthwise,side,height)=>pt(lengthwise+side*.34,266+side*.68-height*.58);
    function lower(side){
      const hip=project(390,side+lift*13,3);
      const knee=project(485+Math.abs(lift)*9,side+lift*105,93-30*Math.abs(lift));
      const ankle=project(558,side*1.22,4);
      return leg(hip,knee,ankle,side>0?10:-11);
    }
    const near=lower(23),far=lower(-23);
    const shoulder=pt(246,266);
    const release=[forearm(shoulder,pt(226,283),pt(192,285),{hand:0}),
      forearm(pt(246,257),pt(234,233),pt(206,223),{hand:40})];
    const p=lying(near,far,{mode:'rotation',arms:release,oblique:true,
      caption:lift<-.2?'双膝向一侧':lift>.2?'双膝向另一侧':'回到中间'});
    p.spine=[near.a,pt(350,272+5*lift),pt(315,269+3*lift),pt(279,264),shoulder];
    p.head=pt(210,266);p.neck=pt(232,264);
    return p;
  }

  function bridge(lift){
    const floorHip=pt(389,280),foot=planted(floorHip).c;
    const rise=lift*62,hip=pt(389+13*lift,280-rise);
    const moving=leg(hip,elbow(hip,foot,108,109,-1),foot,0);
    const pose=lying(moving,offsetLimb(moving,pt(12,-7)));
    const shoulder=pt(244,275);
    pose.spine=[hip,mix(hip,shoulder,.26),mix(hip,shoulder,.52),mix(hip,shoulder,.77),shoulder];
    pose.neck=pt(230,277);pose.head=pt(207,280);
    pose.near[1]=arm(shoulder,pt(366,295),1,{hand:179});
    return pose;
  }

  function plank(lift){
    const knee=pt(519,289),shoulder=pt(285,211),elbowPoint=pt(285,294);
    const hip=pt(412,arc(277,252,lift));
    const spine=[hip,mix(hip,shoulder,.26),mix(hip,shoulder,.52),mix(hip,shoulder,.77),shoulder];
    const fore=forearm(shoulder,elbowPoint,pt(222,294),{hand:1});
    const top=arm(shoulder,pt(363,244),1,{hand:-160});
    const legNear=leg(hip,knee,pt(480,296),-8,{footMirror:true});
    return body(spine,-1,68,[legNear,fore,top],[offsetLimb(legNear,pt(13,-12))],
      {mode:'side',contacts:[elbowPoint,knee]});
  }

  function dead(phase){
    const hip=pt(389,280);
    const move=(p,shift)=>{
      const ankle=pt(arc(498,539,p),arc(172,296,p));
      const knee=elbow(hip,ankle,108,109,-1);
      return offsetLimb(leg(hip,knee,ankle,arc(-68,-8,p)),shift);
    };
    const nearMove=excursion(phase*2),farMove=excursion(phase*2-1);
    return lying(move(nearMove,pt(0,0)),move(farMove,pt(12,-7)));
  }

  function rolling(lift,cross){
    const roller=pt(382+lift*8,282);
    const hip=pt(382+lift*23,248+lift*6);
    const shoulder=pt(339+lift*14,151+lift*5);
    const feet=pt(544,294);
    const knee=elbow(hip,feet,102,106,-1);
    const support=leg(hip,knee,feet,10);
    const flat=offsetLimb(support,pt(-10,-7));
    const other=leg(flat.a,mix(flat.b,pt(433,176),cross),mix(flat.c,add(knee,pt(-21,10)),cross),arc(10,-23,cross));
    const arms=arm(shoulder,pt(279,296),-1,{hand:0});
    return body([hip,mix(hip,shoulder,.25),mix(hip,shoulder,.5),mix(hip,shoulder,.75),shoulder],
      1,13,[support,arms,other],[offsetLimb(arms,pt(-12,-5))],
      {roller,mode:'sitting',contacts:[feet,arms.c]});
  }

  function figureFour(lift){
    const hip=pt(389,280);
    const knee=polar(hip,106,arc(-45,-96,lift));
    const support=leg(hip,knee,polar(knee,105,arc(48,49,lift)),4);
    // Offset the crossed thigh in the oblique projection so the ankle visibly rests
    // on the support-side thigh rather than disappearing behind the knee.
    const target=add(mix(hip,knee,.78),pt(5,-9));
    const crossed=leg(pt(405,274),pt(arc(471,432,lift),arc(223,198,lift)),target,-29);
    const helper=arm(pt(245,277),add(mix(hip,knee,.68),pt(19,8)),1,{hand:122});
    return lying(support,crossed,{arms:[offsetLimb(helper,pt(11,-6)),helper],mode:'figure4'});
  }

  function model(id,phase=0,stage=0,wrong=false){
    const hip=pt(389,280),flat=planted(hip),other=offsetLimb(flat,pt(11,-6));
    const lift=excursion(phase);
    switch(id){
    case 'breath': {
      const legs=leg(hip,pt(389,173),pt(499,173),-42);
      const feel=arm(pt(244,278),pt(325,260-5*lift),1,{hand:176});
      return lying(legs,offsetLimb(legs,pt(11,-7)),
        {bench:{x:377,y:183,w:167,h:123},wash:lift*5,arms:[feel]});
    }
    case 'prone-rest': return prone('rest',0,false);
    case 'prone-elbows': return prone('elbows',lift,wrong);
    case 'prone': case 'prone-press': return prone('press',lift,wrong);
    case 'standing': return standing(lift);
    case 'flex-rest': return lying(flat,other);
    case 'flex-one': return flexLying(lift,false);
    case 'flex-lie': case 'flex-both': return flexLying(lift,true);
    case 'flex-sit': return seated(lift,'flex');
    case 'glide': case 'glide-knee': return glide(wrong?1:lift*.55,0,wrong);
    case 'glide-ankle': return glide(.58,sample([0,-.68,1,-.68,0],phase),wrong);
    case 'glide-sit': case 'glide-sit-basic': return seated(lift,'glide');
    case 'glide-sit-ankle': return seated(lift,'glide-ankle');
    case 'tilt': return tilted(sample([0,-.7,0,.8,0],phase));
    case 'cat': {
      const wave=t=>sample([0,1,0,-1,0],t);
      return cat([0,.025,.05,.075].map(lag=>wave(phase-lag)),wrong);
    }
    case 'rotate': return rotate(sample([0,-.7,0,.7,0],phase));
    case 'bridge': return bridge(lift);
    case 'plank': return plank(lift);
    case 'dead': return dead(phase);
    case 'foam': case 'foam-basic': return rolling(sample([0,-.64,1,0],phase),0);
    case 'foam-cross': return rolling(sample([0,0,-.55,.84,0,0],phase),sample([0,1,1,1,1,0],phase));
    case 'figure4': return figureFour(lift);
    default:return lying(flat,other);
    }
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
  function footShape(ctx,p,d,far,mirror){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate((d??0)*Math.PI/180);
    if(mirror)ctx.scale(-1,1);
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
      footShape(ctx,c,l.foot,far,l.footMirror);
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
    const v=unit(sub(p.spine[1],hip)),center=add(hip,mul(v,13));
    const n=p.beltAngle?polar(pt(0,0),18,90+p.beltAngle*180/Math.PI):mul(normal(v),18);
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
    if(p.oblique){
      contour(ctx,[pt(151,229),pt(655,229),pt(702,316),pt(184,316)]);
    }else{
      ctx.beginPath();ctx.roundRect(131,FLOOR-3,578,16,5);
    }
    ctx.fillStyle=mat;ctx.fill();
    ctx.strokeStyle='#a5b4a0';ctx.lineWidth=.75;ctx.stroke();
    if(!p.oblique){
      oval(ctx,pt(404,FLOOR-5),219,11);ctx.fillStyle='#122a34b8';ctx.fill();
    }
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
    if(p.caption){
      ctx.fillStyle='#c2d9ce';ctx.font='18px sans-serif';ctx.textAlign='center';
      ctx.fillText(p.caption,405,77);
    }
    if(opts.layer)for(const contact of p.contacts||[]){
      path(ctx,[pt(contact.x-12,contact.y),pt(contact.x+12,contact.y)]);
      ctx.lineWidth=3;ctx.strokeStyle='#a5efd5';ctx.stroke();
    }
    return p;
  }
  return {paint,model,width:W,height:H};
})();
