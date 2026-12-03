'use strict';
/* Route coordinates use the native pixels of the map plates. */
const AcademyAtlas = (() => {
  const scale = 1800 / 1536;
  const point = ([x,y]) => ({x:x*scale, y:y*scale/K});
  const asset=name=>'assets/next/art/stellar/'+name+'.webp';
  const art=name=>{
    const image=new Image();
    image.src=asset(name);
    return image;
  };
  const campusArt=art('campus-center'),northArt=art('north-lake'),shoreArt=art('shore'),hallArt=art('rehab-interior');
  const campusTop=1000,northShift=76;
  const north=([x,y])=>[x+northShift,y-campusTop];
  const plazaCenter=[768,463];
  const shore=([x,y])=>[x,884+y];
  const sprites=['structure','motion','balance','mentor'].map(art);

  const campusCoords = {
    gate:[766,957], landing:[771,794], south:[770,567],
    plaza:plazaCenter, core:plazaCenter, mentor:[897,465],
    wellFront:[769,544], wellLeft:[652,467], wellRight:[890,464], wellBack:[770,389],
    wellNW:[678,415], wellNE:[863,415], wellSW:[679,526], wellSE:[867,526],
    west:[584,470], westBridge:[458,445], spine:[266,415],
    east:[945,467], eastBridge:[1085,442], train:[1320,384],
    northWest:[653,398], stairWest:[728,323], stairs:[773,280],
    northEast:[895,400], stairEast:[813,322], rehab:[769,184],
    breath:[447,576], westGarden:[328,574], westSteps:[316,512],
    eastGarden:[1226,587], eastSteps:[1278,524],
    shard0:[756,229], shard1:[365,432], shard2:[1239,417],
    shard3:[770,769], shard4:[1064,538], rehabReturn:[769,227],
    westForecourt:[673,195], eastForecourt:[884,194],
    westNorthPass:[558,6], eastNorthPass:[1178,6],
    northWestCourt:north([388,550]), northEastCourt:north([1231,551]),
    northTerrace:north([791,271]), northPavilion:north([800,216]),
    shoreSteps:shore([771,235]), shoreCross:shore([768,395]), shoreBridge:shore([767,512]),
    shoreCourt:shore([766,675]), shoreWestBridge:shore([508,436]), shoreWestBend:shore([410,475]),
    shoreWest:shore([312,568]), shoreWestTurn:shore([373,624]), shoreWestWalk:shore([479,663]),
    shoreEastBridge:shore([1020,434]), shoreEastBend:shore([1112,474]), shoreEast:shore([1232,566]),
    shoreEastTurn:shore([1159,623]), shoreEastWalk:shore([1056,663]), shoreCourtWest:shore([615,666]),
    shoreCourtEast:shore([919,666]),
  };
  const campusEdges = [
    ['gate','landing',30],['landing','south',34],['landing','shard3',24],['south','wellFront',32],
    ['wellFront','wellSW',28],['wellSW','wellLeft',27],['wellLeft','wellNW',25],['wellNW','wellBack',22],
    ['wellFront','wellSE',28],['wellSE','wellRight',27],['wellRight','wellNE',25],['wellNE','wellBack',22],
    ['wellRight','mentor',26],['wellLeft','west',29],['wellRight','east',29],
    ['west','westBridge',25],['westBridge','spine',26],['westBridge','shard1',28],['spine','shard1',48],
    ['east','eastBridge',24],['eastBridge','train',34],['eastBridge','shard2',27],['train','shard2',55],
    ['wellNW','northWest',18],['northWest','stairWest',17],['stairWest','stairs',23],
    ['wellNE','northEast',18],['northEast','stairEast',17],['stairEast','stairs',23],
    ['wellBack','stairs',25],['stairs','shard0',23],['shard0','rehab',34],
    ['shard0','rehabReturn',24],['rehabReturn','westForecourt',24],['rehabReturn','eastForecourt',24],
    ['westForecourt','rehab',18],['eastForecourt','rehab',18],
    ['westBridge','breath',15],['breath','westGarden',18],['westGarden','westSteps',16],['westSteps','spine',16],
    ['eastBridge','shard4',15],['shard4','eastGarden',18],['eastGarden','eastSteps',17],['eastSteps','train',22],
    ['gate','shoreSteps',30],['shoreSteps','shoreCross',44],['shoreCross','shoreBridge',18],['shoreBridge','shoreCourt',18],
    ['shoreCross','shoreWestBridge',14],['shoreWestBridge','shoreWestBend',14],['shoreWestBend','shoreWest',21],
    ['shoreWest','shoreWestTurn',18],['shoreWestTurn','shoreWestWalk',14],['shoreWestWalk','shoreCourtWest',14],
    ['shoreCourtWest','shoreCourt',52],['shoreCross','shoreEastBridge',14],['shoreEastBridge','shoreEastBend',14],
    ['shoreEastBend','shoreEast',22],['shoreEast','shoreEastTurn',18],['shoreEastTurn','shoreEastWalk',14],
    ['shoreEastWalk','shoreCourtEast',14],['shoreCourtEast','shoreCourt',50],
  ];
  // The lanes keep waypoint order along the visible stone paths.
  function lane(id,stops,r){
    const names=stops.map((stop,i)=>{
      if(typeof stop==='string')return stop;
      const name=id+i;campusCoords[name]=stop;return name;
    });
    for(let i=1;i<names.length;i++)campusEdges.push([names[i-1],names[i],r]);
  }
  lane('westApproach',['westForecourt',[616,194],[567,195],[534,184],[504,153],[481,127],
    [480,106],[499,81],[528,61],[550,46],[558,27],'westNorthPass'],12);
  lane('eastApproach',['eastForecourt',[933,201],[975,198],[1026,182],[1069,156],[1101,133],
    [1144,117],[1182,95],[1196,69],[1190,48],[1175,25],'eastNorthPass'],13);
  lane('northWestLower',['westNorthPass',...[
    [489,991],[489,946],[486,889],[480,831],[466,785],[448,748],[412,711],
    [361,682],[317,662],[289,634],[285,609],[309,583],
  ].map(north),'northWestCourt'],14);
  lane('northWestUpper',['northWestCourt',...[
    [340,568],[292,600],[270,609],[233,584],[203,552],[190,526],[204,491],
    [226,458],[239,432],[254,409],[309,387],[359,365],[408,335],[453,315],
    [503,306],[548,316],[585,319],[624,307],[670,292],[722,280],
  ].map(north),'northTerrace'],15);
  lane('northEastLower',['eastNorthPass',...[
    [1095,990],[1098,936],[1107,877],[1129,830],[1164,790],[1217,754],
    [1275,727],[1315,702],[1337,674],[1332,644],[1311,607],[1287,581],[1265,565],
  ].map(north),'northEastCourt'],15);
  lane('northEastUpper',['northEastCourt',...[
    [1198,535],[1172,503],[1170,479],[1143,456],[1121,434],[1113,409],
    [1125,390],[1104,365],[1061,345],[1021,328],[1001,308],[1015,285],
    [977,267],[921,261],[860,268],
  ].map(north),'northTerrace'],16);
  campusEdges.push(['northTerrace','northPavilion',34]);

  function inFloor([x,y],floor){
    let inside=false;
    for(let i=0,j=floor.length-1;i<floor.length;j=i++){
      const [x1,y1]=floor[i], [x2,y2]=floor[j];
      if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inside=!inside;
    }
    return inside;
  }

  function scene(coords,edges,plates,{floor,obstacles=[]}={}){
    const world = Object.fromEntries(Object.entries(coords).map(([name,xy]) => [name,point(xy)]));
    const paintPoint = ({x,y}) => [x/scale, y*K/scale];
    const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);

    function onSegment(p,a,b) {
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
      return [a[0]+t*dx,a[1]+t*dy];
    }

    const blocked=([x,y])=>obstacles.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<1);
    function canWalk(position) {
      const p=paintPoint(position);
      return !blocked(p)&&((floor&&inFloor(p,floor))||edges.some(([a,b,r])=>dist(p,onSegment(p,coords[a],coords[b]))<=r));
    }

    function closest(position) {
      if (canWalk(position)) return position;
      const p=paintPoint(position);
      let best=Infinity,q=p;
      for (const [a,b,r] of edges) {
        const mid=onSegment(p,coords[a],coords[b]);
        const d=dist(p,mid);
        const fraction=d?Math.min(1,(r-5)/d):0;
        const rim=[mid[0]+(p[0]-mid[0])*fraction,mid[1]+(p[1]-mid[1])*fraction];
        const candidate=blocked(rim)?mid:rim;
        const distance=dist(p,candidate);
        if(distance<best&&!blocked(candidate)){best=distance;q=candidate}
      }
      return point(q);
    }

    function lineWalk(a,b) {
      const count=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/5));
      for(let i=0;i<=count;i++){
        const t=i/count;
        if(!canWalk({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false;
      }
      return true;
    }

    function route(start,desired) {
      const end=closest(desired);
      if(lineWalk(start,end))return [end];
      const names=Object.keys(world).filter(name=>canWalk(world[name]));
      const length=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*K);
      const distances=new Map(names.filter(n=>lineWalk(start,world[n])).map(n=>[n,length(start,world[n])]));
      const parents=new Map(), visited=new Set();
      let best=Infinity, last=null;
      while(true){
        let cost=Infinity, current=null;
        for(const [n,d] of distances)if(!visited.has(n)&&d<cost){current=n;cost=d}
        if(!current||cost>=best)break;
        visited.add(current);
        if(lineWalk(world[current],end)&&cost+length(world[current],end)<best){
          best=cost+length(world[current],end);last=current;
        }
        for(const [a,b] of edges){
          const next=a===current?b:b===current?a:null;
          if(!next||visited.has(next))continue;
          const nextCost=cost+length(world[current],world[next]);
          if(nextCost<(distances.get(next)??Infinity)){distances.set(next,nextCost);parents.set(next,current)}
        }
      }
      const steps=[end];
      while(last){steps.unshift(world[last]);last=parents.get(last)}
      return steps;
    }

    const width=1536*scale, height=plates.reduce((end,p)=>Math.max(end,p.top+p.rows),0)*scale/K;
    function paint(ctx){
      for(const plate of plates)paintPlate(ctx,plate);
    }
    return {world,width,height,canWalk,closest,route,paint};
  }

  function paintPlate(ctx,plate){
    const {image,top,crop,rows,shift=0,feather=0}=plate;
    if(!image.complete||!image.naturalWidth)return;
    const y=top*scale/K;
    if(shift){
      ctx.save();
      ctx.translate(shift*scale,y);
      ctx.scale(-1,1);
      ctx.drawImage(image,0,crop,shift,rows,0,0,shift*scale,rows*scale/K);
      ctx.restore();
    }
    ctx.drawImage(image,0,crop+feather,1536-shift,rows-feather,
      shift*scale,y+feather*scale/K,(1536-shift)*scale,(rows-feather)*scale/K);
    if(!feather)return;
    if(!plate.seam){
      const seam=document.createElement('canvas');
      seam.width=1536;seam.height=feather;
      const g=seam.getContext('2d');
      g.drawImage(image,0,crop,1536,feather,0,0,1536,feather);
      g.globalCompositeOperation='destination-in';
      const mask=g.createLinearGradient(0,0,0,feather);
      mask.addColorStop(0,'transparent');mask.addColorStop(1,'#000');
      g.fillStyle=mask;g.fillRect(0,0,1536,feather);plate.seam=seam;
    }
    ctx.drawImage(plate.seam,0,y,1536*scale,feather*scale/K);
  }

  const raised=Object.fromEntries(Object.entries(campusCoords).map(([id,[x,y]])=>[id,[x,campusTop+y]]));
  const campus=scene(raised,campusEdges,[
    {image:northArt,top:0,crop:0,rows:1024,shift:northShift},
    {image:campusArt,top:campusTop,crop:0,rows:1024,feather:24},
    {image:shoreArt,top:campusTop+1024,crop:140,rows:884},
  ],{obstacles:[[plazaCenter[0],campusTop+plazaCenter[1],88,59]]});
  const rehab=scene({
    arrival:[768,799],exit:[768,945],hub:[768,570],concierge:[768,390],
    symptoms:[411,507],body:[1135,504],west:[407,680],east:[1120,680],
  },[
    ['exit','arrival',75],['arrival','hub',95],['hub','concierge',74],
    ['hub','symptoms',34],['hub','body',34],['hub','west',32],['hub','east',32],
  ],[{image:hallArt,top:0,crop:0,rows:1024}],{floor:[
    [165,562],[248,514],[479,480],[551,394],[640,376],[893,376],[995,427],[1040,475],
    [1272,514],[1362,626],[1323,716],[1168,808],[1000,850],[925,851],[911,1006],
    [622,1006],[609,850],[490,844],[350,808],[246,743],[164,660],
  ]});
  const station=(id,place,label,act,r=83)=>({id,...rehab.world[place],label,act,h:71,r});
  rehab.hotspots=[
    {...station('rehab-desk','concierge','康复导师','与康复导师交谈',86),h:112},
    station('symptom-desk','symptoms','症状导航','查看症状导航'),
    station('body-desk','body','部位导航','查看部位导航'),
    station('hall-exit','exit','返回学院','离开康复馆',68),
  ];
  function actor(ctx,index,face,moving,time,size=78,alpha=1) {
    const sprite=sprites[index];
    if(!sprite?.complete||!sprite.naturalWidth)return;
    const w=size*sprite.naturalWidth/sprite.naturalHeight;
    ctx.save();
    ctx.scale(face,1);
    ctx.globalAlpha=alpha;
    ctx.fillStyle='rgba(0,0,0,.52)';
    ctx.beginPath();ctx.ellipse(0,-1,w*.42,5,0,0,Math.PI*2);ctx.fill();
    const gait=moving?Math.sin(time*13):0;
    ctx.transform(1,0,gait*.028,1,0,-Math.abs(gait)*2.8);
    ctx.drawImage(sprite,-w/2,-size,w,size);
    ctx.restore();
  }

  function occlusion(ctx,points){
    if(!campusArt.complete||!campusArt.naturalWidth)return;
    ctx.save();
    ctx.translate(0,campusTop*scale/K);ctx.scale(scale,scale/K);
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.clip();
    ctx.drawImage(campusArt,0,0,1536,1024);
    ctx.restore();
  }
  // Architectural silhouettes from the B plates. Collision and approach points are shared with A.
  const gateCover=[[574,848],[610,813],[672,795],[714,790],[770,787],[822,789],[873,800],[919,826],
    [951,861],[941,927],[865,936],[850,906],[831,875],[802,855],[772,849],[741,855],[713,865],
    [688,889],[667,933],[604,938],[583,913]];
  const wellCover=[[674,469],[689,437],[702,419],[702,396],[718,379],[746,369],[778,364],
    [809,374],[832,380],[841,396],[844,422],[858,447],[868,470],[851,497],[807,512],
    [767,518],[721,511],[686,494]];
  return {campus,rehab,actor,asset,gateCover:ctx=>occlusion(ctx,gateCover),wellCover:ctx=>occlusion(ctx,wellCover)};

})();
const ws = AcademyAtlas.campus.world;
for(const [key,p] of Object.entries({plaza:ws.plaza,hall:ws.spine,train:ws.train,rehab:ws.rehab})){
  Object.assign(ZONES[key],p);
}
for(const [i,key] of ['core','mentor','spine','train','rehab'].entries()){
  Object.assign(HS[i],ws[key],{h:i===1?90:48,r:i===1?86:i===4?65:105});
}
Object.assign(HS[0],{approach:ws.wellFront,h:115,r:148,hitWidth:110});
SHARDS.forEach((s,i)=>{
  Object.assign(s,ws['shard'+i]);
  Object.assign(HS[5+i],s,{h:48,r:55});
});
HS.push({id:'breath',...ws.breath,h:48,r:90,label:'静息庭',act:'在静息庭休息'});
