'use strict';
/* Observation release from JKS review build 79332cc. */
const ACADEMY_EXERCISES = [
  {
    "id": "breath",
    "zh": "90/90 体位膈肌呼吸",
    "en": "90/90 Diaphragmatic Breathing",
    "purpose": "在双腿有支撑的姿势下练习自然呼吸。",
    "cues": [
      "仰卧，小腿放在稳定支撑面上，让髋和膝都约成直角。",
      "一手轻放腹部，吸气时让腹部和下方肋骨自然向外展开。",
      "呼气时自然回落，肩膀放松。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "呼吸与放松"
  },
  {
    "id": "prone",
    "area": "腰椎伸展",
    "zh": "俯卧位腰椎伸展",
    "en": "Prone Lumbar Extension",
    "purpose": "分别学习俯卧、前臂支撑和手掌推撑。",
    "reviewed": false,
    "animated": true,
    "guided": true,
    "units": [
      {
        "id": "prone-rest",
        "zh": "自然俯卧",
        "en": "Lying Prone",
        "purpose": "认识放松的俯卧体位。",
        "cues": [
          "自然俯卧在垫面上，双腿放松。",
          "放松腰背和臀部，保持轻松、自然的呼吸。"
        ],
        "animated": true,
        "reviewed": false,
        "still": true,
        "parameters": "体位示意。停留时间待审核。"
      },
      {
        "id": "prone-elbows",
        "zh": "半小俯卧撑",
        "en": "Prone on Elbows",
        "purpose": "学习前臂着垫的俯卧支撑。",
        "cues": [
          "从俯卧开始，双前臂贴垫，双肘靠近肩下。",
          "用前臂支撑，缓慢抬起上半身，头颈随躯干自然对齐。",
          "髋部和骨盆保持贴垫，腰背和臀部放松，随后慢慢放下。"
        ],
        "animated": true,
        "reviewed": false,
        "parameters": "停留或重复方式、次数与时长待审核。"
      },
      {
        "id": "prone-press",
        "zh": "全小俯卧撑",
        "en": "Prone Press-up",
        "purpose": "学习用手掌推撑完成俯卧伸展。",
        "cues": [
          "自然俯卧，双手放在肩部附近，手掌贴垫。",
          "用双臂慢慢撑起上半身。颈部自然，肘伸到可耐受的幅度即可。",
          "骨盆保持贴垫，腰背和臀部放松；短暂停留后缓慢放下。"
        ],
        "animated": true,
        "reviewed": false
      }
    ]
  },
  {
    "id": "standing",
    "zh": "站立位腰椎伸展",
    "en": "Standing Lumbar Extension",
    "purpose": "学习站立时如何用双手支撑腰背完成小幅伸展。",
    "cues": [
      "双脚踩稳，双手扶在腰骶部。",
      "让骨盆稍向前移，躯干慢慢向后伸展，视线随身体自然移动。",
      "短暂停留，慢慢回到直立。"
    ],
    "animated": true,
    "reviewed": false,
    "guided": true,
    "area": "腰椎伸展"
  },
  {
    "id": "flex-lie",
    "area": "腰椎屈曲",
    "zh": "仰卧位腰椎屈曲",
    "en": "Lumbar Flexion in Lying",
    "purpose": "分开学习屈膝摆位、单膝抱胸和双膝抱胸。",
    "reviewed": false,
    "animated": true,
    "guided": true,
    "units": [
      {
        "id": "flex-rest",
        "zh": "屈膝仰卧",
        "en": "Hook-lying",
        "purpose": "认识仰卧时双足有支撑的体位。",
        "cues": [
          "仰卧，弯曲双膝，双脚平放垫上。",
          "让头和上背有支撑，双腿放松，自然呼吸。"
        ],
        "animated": true,
        "reviewed": false,
        "still": true,
        "parameters": "体位示意。停留时间待审核。"
      },
      {
        "id": "flex-one",
        "zh": "单膝抱胸",
        "en": "Single Knee to Chest",
        "purpose": "学习单侧抬膝和放回。",
        "cues": [
          "屈膝仰卧，双足先踩稳。",
          "双手抱住一侧膝部，慢慢向胸前靠近，另一脚留在垫上。",
          "缓慢放下该腿，回到双足踩垫。"
        ],
        "animated": true,
        "reviewed": false
      },
      {
        "id": "flex-both",
        "zh": "双膝抱胸",
        "en": "Double Knee to Chest",
        "purpose": "学习双膝靠近胸前时的缓慢控制。",
        "cues": [
          "从屈膝仰卧开始，抬起双腿，双手分别扶住双膝。",
          "慢慢将双膝带向胸前，肩和头保持放松。",
          "短暂停留后放松，将双足缓慢放回垫上。"
        ],
        "animated": true,
        "reviewed": false
      }
    ]
  },
  {
    "id": "flex-sit",
    "zh": "坐位腰椎屈曲",
    "en": "Lumbar Flexion in Sitting",
    "purpose": "学习坐稳后前屈和回正。",
    "cues": [
      "坐在稳固的椅子上，双脚踩稳。",
      "双手扶在膝下，慢慢让胸部靠近大腿。",
      "在耐受范围内停下，慢慢坐直。"
    ],
    "animated": true,
    "reviewed": false,
    "guided": true,
    "area": "腰椎屈曲"
  },
  {
    "id": "glide",
    "area": "神经动力学",
    "zh": "仰卧位坐骨神经滑动",
    "en": "Supine Sciatic Nerve Glide",
    "purpose": "区分膝关节屈伸与固定膝位的踝关节活动。",
    "reviewed": false,
    "animated": true,
    "guided": true,
    "units": [
      {
        "id": "glide-knee",
        "zh": "仰卧位膝关节屈伸",
        "en": "Supine Knee Flexion and Extension",
        "purpose": "学习髋部稳定时的小幅屈伸膝。",
        "cues": [
          "仰卧，对侧屈膝、脚踩垫；双手托住活动侧大腿后方。",
          "大腿保持稳定，小幅伸膝，再慢慢弯回。踝部放松。",
          "出现腿痛放射或麻木加重时停止。"
        ],
        "animated": true,
        "reviewed": false
      },
      {
        "id": "glide-ankle",
        "zh": "伸膝位踝关节背屈与跖屈",
        "en": "Ankle Motion with Knee Supported",
        "purpose": "学习保持膝角度时怎样活动踝关节。",
        "cues": [
          "仰卧，对侧屈膝；双手托住活动侧大腿后方。",
          "按专业指导把膝放在可耐受的伸膝位置，保持大腿和膝角度不动。",
          "脚尖轻轻朝向自己，再指向远处，回到放松位置。"
        ],
        "animated": true,
        "reviewed": false
      }
    ]
  },
  {
    "id": "glide-sit",
    "area": "神经动力学",
    "zh": "坐位坐骨神经滑动",
    "en": "Seated Sciatic Nerve Glide",
    "purpose": "学习伸膝时抬头、屈膝时低头的配合。",
    "reviewed": false,
    "animated": true,
    "guided": true,
    "units": [
      {
        "id": "glide-sit-basic",
        "zh": "坐位屈伸膝与头部配合",
        "en": "Seated Knee and Head Glide",
        "purpose": "分清头和膝的往返方向。",
        "cues": [
          "坐在稳固的高座面上，让双小腿自然下垂。",
          "缓慢伸一侧膝，同时轻轻抬头；踝部保持放松。",
          "屈膝返回时轻轻低头。腿部不适向下扩散时停止。"
        ],
        "animated": true,
        "reviewed": false
      }
    ]
  },
  {
    "id": "tilt",
    "zh": "骨盆前后倾",
    "en": "Pelvic Tilts",
    "purpose": "感受骨盆转动时腰背与垫面的距离变化。",
    "cues": [
      "屈膝仰卧，双脚踩垫。",
      "轻轻向后转动骨盆，让腰背靠近垫面。",
      "向反方向转动骨盆，让腰下出现少许空隙，再回中间。",
      "臀部留在垫面，胸口保持安静。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "脊柱活动与控制"
  },
  {
    "id": "cat",
    "zh": "猫骆驼式运动",
    "en": "Cat-Camel Exercise",
    "purpose": "让骨盆带动腰背连续活动。",
    "cues": [
      "双手和双膝着垫，手在肩下、膝在髋下。",
      "骨盆先向后转，腰背依次拱起，头随背部轻轻低下。",
      "骨盆向前转，背部慢慢回落，视线随身体抬起。",
      "用舒适的幅度返回，手膝保持原位。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "脊柱活动与控制"
  },
  {
    "id": "rotate",
    "zh": "仰卧位下躯干旋转",
    "en": "Lower Trunk Rotation",
    "purpose": "学习双膝向两侧摆动时的下躯干转动。",
    "cues": [
      "屈膝仰卧，上背贴垫，双脚自然支撑。",
      "双膝一起慢慢摆向一侧，上背留在垫上。",
      "回到中间，换另一侧；幅度以舒适为准。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "脊柱活动与控制"
  },
  {
    "id": "bridge",
    "zh": "臀桥",
    "en": "Glute Bridge",
    "purpose": "练习双腿支撑下由臀部带动的髋伸展。",
    "cues": [
      "屈膝仰卧，双脚踩稳，双手放身体两侧。",
      "脚跟下压，臀部发力，慢慢抬起骨盆。",
      "胸廓保持稳定，避免拱腰；缓慢将骨盆放回垫上。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "核心稳定与肌力"
  },
  {
    "id": "plank",
    "zh": "屈膝侧平板支撑",
    "en": "Modified Side Plank",
    "purpose": "练习侧卧时的躯干与骨盆稳定。",
    "cues": [
      "侧卧屈膝，用下侧前臂和膝支撑，肘放肩下。",
      "让躯干和骨盆整体抬起，耳、肩、髋和膝大致对齐。",
      "维持自然呼吸，慢慢把骨盆放回垫面。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "核心稳定与肌力"
  },
  {
    "id": "dead",
    "zh": "基础死虫式",
    "en": "Dead Bug Heel Taps",
    "purpose": "在一侧腿缓慢下放时保持腰背和骨盆稳定。",
    "cues": [
      "仰卧，双膝弯曲抬起，保持自然呼吸。",
      "慢慢放下一侧腿，用脚跟轻触垫面。保持腰背与骨盆稳定。",
      "抬回起始位，再换另一侧。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "核心稳定与肌力"
  },
  {
    "id": "foam",
    "area": "软组织与牵伸",
    "zh": "臀肌泡沫轴松解",
    "en": "Gluteal Foam Rolling",
    "purpose": "区分双脚支撑的基础滚动和四字位进阶。",
    "reviewed": false,
    "animated": true,
    "units": [
      {
        "id": "foam-basic",
        "zh": "基础臀肌滚动",
        "en": "Basic Glute Rolling",
        "purpose": "练习臀部有支撑的小范围滚动。",
        "cues": [
          "坐在泡沫轴上，双手撑在身后，双脚踩稳。",
          "把部分重心移向一侧臀部，用手脚支撑慢慢前后移动。",
          "保持小范围；出现电击感或麻木时停止。"
        ],
        "animated": true,
        "reviewed": false
      }
    ]
  },
  {
    "id": "figure4",
    "zh": "仰卧 4 字位梨状肌牵伸",
    "en": "Supine Figure-4 Piriformis Stretch",
    "purpose": "学习仰卧四字位时怎样轻柔地带动髋部。",
    "cues": [
      "屈膝仰卧，把一侧脚踝搭在另一侧大腿上。",
      "双手托住下方大腿，慢慢把它带向胸前。",
      "骨盆朝上，避免用手压膝。放松后慢慢把腿放回。"
    ],
    "animated": true,
    "reviewed": false,
    "area": "软组织与牵伸"
  }
];
