'use strict';

/* Lesson copy stays in exercises.js. This file adds a reviewable learning index. */
const LumbarLibrary=(()=>{
  const sources={
    teaching:'assets/next/exercises.js',
    reference:'reference/lumbar-rehabilitation-source.txt',
    cauda:'https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16#lumbar-radiculopathy',
    back:'https://www.nice.org.uk/guidance/ng59/chapter/recommendations',
    cancer:'https://www.nice.org.uk/guidance/ng234/chapter/Recommendations#recognising-spinal-metastases-or-mscc',
    pathway:'https://gettingitrightfirsttime.co.uk/wp-content/uploads/2026/04/National-Suspected-Cauda-Equina-Pathway-March-2026.pdf#page=6',
  };
  const reviewStatus='AI分析与补充·待审核';
  const stopCriteria='若疼痛明显加重、麻木扩大或向脚扩散、出现新的无力或步态异常，或症状不能耐受，请停止动作并及时接受专业评估。';
  const tags={
    breath:[['Breathing / Relaxation'],'有支撑体位','1119–1185、1265–1336','先观察支撑与自然呼吸。'],
    prone:[['Extension'],'独立支撑体位与动作','270–505、779'],
    standing:[['Extension'],'站立负重','508–551'],
    'flex-lie':[['Flexion'],'独立仰卧体位与动作','553–624、706–734、779–781'],
    'flex-sit':[['Flexion'],'坐位','625–778（原课 L735–739）'],
    glide:[['Neurodynamics'],'独立仰卧体位与动作','788–954'],
    'glide-sit':[['Neurodynamics'],'多关节配合','959–1111'],
    tilt:[['Flexion','Extension','Stabilization'],'基础小幅活动','1344–1498','先观察小幅前后倾与腰背接触的变化。'],
    cat:[['Flexion','Extension'],'四点支撑','1504–1653','原课提示以舒适幅度为准，避免用力到末端。'],
    rotate:[['Rotation'],'基础小幅活动','1659–1844','原课示范屈膝仰卧下的小幅旋转。'],
    bridge:[['Stabilization','Functional Movement'],'双腿基础示范','1849–2128、3036–3098','先看双脚和髋部的位置。'],
    plank:[['Stabilization'],'侧向支撑','2133–2335'],
    dead:[['Stabilization'],'低负荷动态示范','2340–2658','先看原课单侧小幅示范。'],
    foam:[['Soft Tissue'],'手脚支撑','2770–2939','原课提示遇到电击感或麻木应停止。'],
    figure4:[['Stretching'],'仰卧牵伸','2944–3032'],
  };
  const actions=ACADEMY_EXERCISES.map(lesson=>{
    const [movementDirection,difficulty,lines,precautions]=tags[lesson.id];
    return {id:lesson.id,nameZh:lesson.zh,nameEn:lesson.en,bodyRegion:'lumbar',
      category:lesson.area,trainingGoal:lesson.purpose,movementDirection,difficulty,
      precautions:precautions??(lesson.guided?'该示范需专业指导。':'先观察原课程的动作要领。'),
      stopCriteria,contentStatus:lesson.units?'系列示范待审核':'动作示范待审核',
      contentSource:{lesson:sources.teaching,reference:sources.reference,lines},reviewStatus,
      provenance:{teaching:'课程材料与本轮教学转述（待 JKS 审核）',safety:'循证证据与项目安全要求',
        evidence:[sources.cauda,sources.back,sources.cancer,sources.pathway],
        movementDirection:reviewStatus,difficulty:reviewStatus}};
  });
  return {actions,sources,stopCriteria,reviewStatus};
})();
