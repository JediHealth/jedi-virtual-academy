'use strict';

/* Location-only teaching diagram. The silhouettes do not depict anatomy or a diagnosis. */
const SymptomDiagram = (() => {
  function figure(ctx, center) {
    ctx.save();
    ctx.translate(center, 10);
    ctx.fillStyle='#42616a';
    ctx.strokeStyle='#8caea8';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.arc(0,25,17,0,Math.PI*2);
    ctx.fill();ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10,46);
    ctx.quadraticCurveTo(-39,52,-47,70);
    ctx.lineTo(-57,130);ctx.quadraticCurveTo(-60,141,-49,144);
    ctx.lineTo(-36,142);ctx.lineTo(-26,97);ctx.lineTo(-22,133);
    ctx.lineTo(-25,193);ctx.lineTo(-26,242);ctx.lineTo(-31,254);
    ctx.quadraticCurveTo(-31,264,-18,264);ctx.lineTo(-7,263);
    ctx.lineTo(-3,206);ctx.lineTo(0,167);ctx.lineTo(3,206);
    ctx.lineTo(7,263);ctx.lineTo(18,264);ctx.quadraticCurveTo(31,264,31,254);
    ctx.lineTo(26,242);ctx.lineTo(25,193);ctx.lineTo(22,133);
    ctx.lineTo(26,97);ctx.lineTo(36,142);ctx.lineTo(49,144);
    ctx.quadraticCurveTo(60,141,57,130);ctx.lineTo(47,70);
    ctx.quadraticCurveTo(39,52,10,46);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.restore();
  }

  function area(ctx,x,to,spread){
    ctx.save();
    ctx.translate(x,10);
    const points=[[9,118],[15,148],[15,187],[17,224],[17,252]].slice(0,to+1);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    if(points.length>1){
      ctx.beginPath();
      for(const [i,[px,py]] of points.entries()) i?ctx.lineTo(px,py):ctx.moveTo(px,py);
      ctx.strokeStyle=spread?'#f39b7c4d':'#f0c57748';
      ctx.lineWidth=24;ctx.stroke();
    }
    for(const [px,py] of points){
      ctx.beginPath();ctx.arc(px,py,6.5,0,Math.PI*2);
      ctx.fillStyle=spread?'#f7b198':'#f6d08e';ctx.fill();
    }
    ctx.restore();
  }

  function arrow(ctx,x,spread) {
    const travel=spread?1:-1,from=spread?132:247,to=spread?247:132;
    ctx.strokeStyle=spread?'#f7b198':'#f6d08e';
    ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(x,from);ctx.lineTo(x,to);
    ctx.moveTo(x-7,to-travel*9);ctx.lineTo(x,to);ctx.lineTo(x+7,to-travel*9);
    ctx.stroke();
  }

  function draw(canvas,spread){
    const ctx=canvas.getContext('2d');
    const {width,height}=canvas;
    ctx.clearRect(0,0,width,height);
    figure(ctx,160);figure(ctx,460);
    area(ctx,160,spread?1:4,spread);
    area(ctx,460,spread?4:1,spread);
    arrow(ctx,535,spread);
    ctx.font='600 23px sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle='#c6d8d4';
    ctx.fillText(spread?'原来在臀腰':'原来延至足部',160,304);
    ctx.fillText(spread?'进一步到足部':'逐渐退向臀腰',460,304);
    ctx.beginPath();
    ctx.strokeStyle='#b8cdca';
    ctx.lineWidth=2;
    ctx.moveTo(283,150);ctx.lineTo(337,150);
    ctx.moveTo(329,142);ctx.lineTo(337,150);ctx.lineTo(329,158);
    ctx.stroke();
  }
  return {draw};
})();
