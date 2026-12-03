'use strict';

/* Navigation points to existing lessons. Body regions can reuse an action by ID. */
const RehabCatalog=(()=>{
  const neck=REHAB_REGIONS.find(region=>region.id==='neck');
  const neckGroups=[
    ['颈椎位置控制',['chin-retraction']],
    ['颈椎等长训练',['cervical-isometrics']],
    ['颈肩牵伸',['ut-stretch','ls-stretch']],
  ];
  const neckCategories=neckGroups.map(([name,ids])=>({
    name,actions:ids.filter(id=>neck.exercises.includes(id)).map(id=>REHAB_LIBRARY[id]),
  }));
  const lumbarLabels={
    '神经动力学':'神经滑动','脊柱活动与控制':'活动度与运动控制',
    '核心稳定与肌力':'稳定与力量','软组织与牵伸':'软组织放松与牵伸',
  };
  const lumbarCategories=[...new Set(ACADEMY_EXERCISES.map(action=>action.area))].map(area=>({
    name:lumbarLabels[area]??area,actions:ACADEMY_EXERCISES.filter(action=>action.area===area),
  }));
  const regions=[
    {id:'neck',name:'颈椎康复',en:neck.en,categories:neckCategories},
    {id:'thoracic',name:'胸椎康复',en:'Thoracic Spine'},
    {id:'lumbar',name:'腰椎康复',en:'Lumbar Spine',categories:lumbarCategories},
    {id:'shoulder',name:'肩关节康复',en:'Shoulder'},
    {id:'elbow',name:'肘关节康复',en:'Elbow'},
    {id:'wrist-hand',name:'腕与手',en:'Wrist & Hand'},
    {id:'hip',name:'髋关节康复',en:'Hip'},
    {id:'knee',name:'膝关节康复',en:'Knee'},
    {id:'ankle-foot',name:'踝与足',en:'Ankle & Foot'},
  ];
  function categoryFor(region,id){
    return region.categories?.find(category=>category.actions.some(action=>action.id===id));
  }
  return {regions,categoryFor};
})();
