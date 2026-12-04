'use strict';

/* This index links to shared teaching units. It never assigns an exercise or dose. */
const LumbarScreen = (() => {
  const shelf = (title, why, ids) => ({title, why, ids});
  const groups = [
    {id:'radiating', name:'腰腿放射痛', en:'Radiating Leg Pain'},
    {id:'recent', name:'近期发作腰痛', en:'Recent Low Back Pain',
      note:'先了解有支撑的体位和容易控制的小幅活动。若需要选择屈曲或伸展，请让专业人员结合症状反应判断。',
      shelves:[shelf('基础体位与小幅活动','看清双腿有支撑的摆位，以及怎样控制骨盆的小幅转动。',['breath','tilt'])]},
    {id:'persistent', name:'反复或持续腰痛', en:'Recurrent or Persistent Low Back Pain',
      note:'先明确当前更需要改善活动，还是恢复做事时的稳定与力量。',
      shelves:[
        shelf('基础活动与控制','了解腰背和骨盆不同方向的小幅活动。',['tilt','cat','rotate']),
        shelf('后续稳定与力量','活动逐步恢复后，再由功能评估决定是否加入负荷。',['bridge','dead','plank']),
      ]},
    {id:'stiffness', name:'腰背僵硬', en:'Low Back Stiffness',
      note:'从容易控制的小幅活动了解腰背和骨盆如何配合。',
      shelves:[shelf('基础活动与控制','观察骨盆如何带动腰背，了解不同方向的活动方式。',['tilt','cat','rotate'])]},
    {id:'buttock', name:'臀部疼痛', en:'Buttock Pain',
      note:'局部不适与向腿部扩散的不适需要分别看待。若不适继续向腿脚扩散，请暂停并接受专业评估。',
      shelves:[
        shelf('局部活动与放松','在初步评估后，了解臀部滚动与髋部牵伸的摆位。',['foam','figure4']),
        shelf('后续功能强化','如功能复测需要练习髋部发力，可以了解基础臀桥。',['bridge']),
      ]},
  ];
  const directions = [
    {id:'extension', name:'伸展方向运动', en:'Extension',
      cue:'久坐、弯腰时容易加重，直立或向后伸展时可能缓解。',
      explanation:'卧位三个单元可独立选择。站立伸展适用于部分日常场景，可以按专业指导独立选用。',
      image:'prone-rest', phase:.45, lessons:['prone-rest','prone-elbows','prone-press','standing']},
    {id:'flexion', name:'屈曲方向运动', en:'Flexion',
      cue:'久站、行走时容易加重，坐下或身体前倾时可能缓解。',
      explanation:'从基础体位到屈曲动作，各单元可独立选择。站立负重屈曲保留在专业扩展资料。',
      image:'flex-rest', phase:0, lessons:['flex-rest','flex-one','flex-both','flex-sit']},
    {id:'gliding', name:'坐骨神经滑动', en:'Sciatic Nerve Gliding',
      cue:'经专业评估需要改善神经活动能力时选择。',
      explanation:'专业人员结合症状反应和神经对活动的敏感程度选用。两种仰卧方法与坐位基础方法分别查看。',
      image:'glide-sit-basic', phase:0, lessons:['glide-knee','glide-ankle','glide-sit-basic']},
    {id:'comfort', name:'舒适体位与放松', en:'Supported Positions & Relaxation',
      cue:'方向尚未明确时，可以先了解有支撑的体位和低负荷放松。',
      explanation:'90/90 体位是一个摆位示例，按实际舒适程度选择。腿痛或麻木加重时停止并接受评估。',
      image:'breath', phase:0, lessons:['breath']},
  ];
  const urgent='新发排尿或排便功能障碍、会阴或鞍区麻木、进行性明显下肢无力，或严重外伤后腰痛，请立即到急诊评估。';
  const review='动作关联待 JKS 审核，供学习参考。';
  return {groups, directions, urgent, review};
})();
