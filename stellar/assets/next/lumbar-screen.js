'use strict';

/* JKS-proposed educational links. Lesson copy and media live in their original library. */
const LumbarScreen=(()=>{
  const shelf=(title,ids,extra=false)=>({title,ids,extra});
  const groups=[
    {id:'recent',name:'近期发作腰痛',en:'Recent Low Back Pain',
      note:'屈曲与伸展属于不同方向的备选示范，由专业人员结合症状反应选择。',
      shelves:[shelf('支撑与低负荷活动',['breath','tilt']),shelf('方向性备选',['prone','flex-lie'])]},
    {id:'persistent',name:'反复或持续腰痛',en:'Recurrent or Persistent Low Back Pain',
      shelves:[shelf('活动度与运动控制',['tilt','cat','rotate']),shelf('稳定与力量',['bridge','dead','plank'])]},
    {id:'stiffness',name:'腰背僵硬',en:'Low Back Stiffness',
      shelves:[shelf('', ['cat','tilt','rotate']),shelf('经评估可观摩 · 方向性运动',['flex-lie','prone'],true)]},
    {id:'buttock',name:'臀部疼痛',en:'Buttock Pain',
      shelves:[shelf('', ['figure4','foam','bridge']),shelf('经评估可观摩 · 神经滑动',['glide'],true)]},
    {id:'radiating',name:'腰腿放射痛',en:'Radiating Leg Pain',
      note:'屈曲与伸展是不同方向的备选示范。由专业人员依据症状反应选择方向，并决定是否加入神经滑动。腿痛或麻木持续或加重，请及时接受专业评估。',
      shelves:[shelf('方向性运动',['prone','flex-lie','standing','flex-sit']),
        shelf('神经滑动',['glide','glide-sit']),shelf('放松与减负',['breath']),
        shelf('经评估可观摩 · 后续功能恢复',['tilt','bridge','dead'],true)]},
  ];
  const urgent='新发排尿或排便功能障碍、会阴或鞍区麻木、进行性明显下肢无力，或严重外伤后腰痛，请立即到急诊评估。';
  const review='学习分类待 JKS 专业审核，仅供课程观摩。';
  const feedback={
    better:['明显改善','可以记下发生变化时的情形。一次主观变化不足以判断恢复或调整训练强度。'],
    same:['基本不变','可返回查看其他课程主题。训练调整请结合专业评估。'],
    mild:['出现轻微不适','如正在练习，请先暂停并留意变化。持续或反复出现不适时，建议咨询专业人员。'],
    worse:['明显加重','请停止当前动作并重新评估。症状持续加重或不能耐受时，请及时寻求医疗评估。'],
    nerve:['出现或加重下肢放射痛、麻木或无力','请停止当前动作，尽快接受专业评估。若有新发或加重的明显下肢无力、会阴感觉异常，或新发大小便功能异常，请立即到急诊。'],
  };
  return {groups,urgent,review,feedback};
})();
