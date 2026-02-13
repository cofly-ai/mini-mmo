// 武学数据库模块

export const martialArts = {
  weapon: {
    novice: [
      { name: "基础兵器", description: "兵器入门", quality: "novice", category: "weapon", baseAttrs: { attack: 5, physique: 5 }, id: "weapon_novice_0" }
    ],
    refined: [
      { name: "狂风刀法", description: "金毛狮王谢逊绝技", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_0" },
      { name: "太极剑", description: "张三丰所创太极剑", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_1" },
      { name: "玉女素心剑", description: "古墓派玉女心经", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_2" },
      { name: "两仪剑法", description: "武当两仪剑法", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_3" },
      { name: "反两仪刀法", description: "华山反两仪刀法", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_4" }
    ],
    epic: [
      { name: "六脉神剑", description: "大理段氏绝学，无形剑气", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_0" },
      { name: "辟邪剑法", description: "葵花宝典分支，绝世剑法", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_1" },
      { name: "孤独九剑", description: "剑魔孤独求败绝学", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_2" },
      { name: "打狗棒法", description: "丐帮镇帮绝技", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_3" },
      { name: "玄冥神掌", description: "玄冥二老绝技", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_4" }
    ],
    legendary: [
      { name: "降龙十八掌", description: "丐帮萧峰绝技天下第一掌法", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_0" },
      { name: "九阴真经", description: "天下武学总纲", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_1" },
      { name: "天外飞仙", description: "白云城主叶孤城绝技", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_2" },
      { name: "嫁衣神功", description: "燕南天绝技，霸道无比", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_3" },
      { name: "惊艳一枪", description: "温瑞安四大名捕惊世枪法", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_4" }
    ],
    divine: [
      { name: "葵花宝典", description: "日出东方唯我独尊", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_0" },
      { name: "屠龙刀法", description: "武林至尊宝刀屠龙", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_1" },
      { name: "倚天剑诀", description: "倚天剑配合九阴真经", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_2" },
      { name: "奕剑术", description: "黄易大唐双龙传奕剑术", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_3" },
      { name: "井中八法", description: "寇仲井中八法", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_4" }
    ]
  },
  fist: {
    novice: [
      { name: "基础拳脚", description: "拳脚入门", quality: "novice", category: "fist", baseAttrs: { attack: 5, physique: 5 }, id: "fist_novice_0" }
    ],
    refined: [
      { name: "七伤拳", description: "崆峒派绝技", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_0" },
      { name: "铁砂掌", description: "黑沙掌硬功", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_1" },
      { name: "摧心掌", description: "九阴真经下卷掌法", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_2" },
      { name: "绵掌", description: "武当绵掌", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_3" },
      { name: "寒阴箭", description: "寒冰绵掌", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_4" }
    ],
    epic: [
      { name: "落英神剑掌", description: "桃花岛主黄药师绝技", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_0" },
      { name: "太极拳", description: "张三丰太极神功", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_1" },
      { name: "龙爪手", description: "少林七十二绝技", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_2" },
      { name: "擒龙手", description: "萧峰擒龙功", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_3" },
      { name: "般若掌", description: "少林绝技般若掌", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_4" }
    ],
    legendary: [
      { name: "液化拳", description: "杨过液化大法", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_0" },
      { name: "八荒六合功", description: "天山童姥八荒功", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_1" },
      { name: "太极拳经", description: "张三丰太极拳经", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_2" },
      { name: "明玉功", description: "古龙移花宫明玉功", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_3" },
      { name: "战魂", description: "黄易大唐双龙战魂", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_4" }
    ],
    divine: [
      { name: "九阴白骨爪", description: "梅超风九阴白骨爪", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_0" },
      { name: "大力金刚指", description: "少林绝技金刚指", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_1" },
      { name: "须弥山掌", description: "少林绝技须弥山掌", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_2" },
      { name: "无相劫指", description: "少林无相神功", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_3" },
      { name: "如来神掌", description: "天竺佛门至高掌法", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_4" }
    ]
  },
  hidden: {
    novice: [
      { name: "基础暗器", description: "暗器入门", quality: "novice", category: "hidden", baseAttrs: { attack: 5, physique: 5 }, id: "hidden_novice_0" }
    ],
    refined: [
      { name: "满天花雨", description: "暗器绝技满天花雨", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_0" },
      { name: "漫天花雨", description: "进阶暗器手法", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_1" },
      { name: "飞花摘叶", description: "飞花摘叶皆可伤人", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_2" },
      { name: "铁蒺藜", description: "江湖常用暗器", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_3" },
      { name: "金钱镖", description: "以钱为镖", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_4" }
    ],
    epic: [
      { name: "天女散花", description: "丐帮绝技天女散花", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_0" },
      { name: "万箭齐发", description: "万箭齐发暗器手法", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_1" },
      { name: "星河倒影", description: "古龙星河倒影", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_2" },
      { name: "暴雨梨花针", description: "唐门至毒暗器", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_3" },
      { name: "孔雀翎", description: "江湖第一暗器孔雀翎", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_4" }
    ],
    legendary: [
      { name: "小李飞刀", description: "例无虚发小李飞刀", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_0" },
      { name: "天外飞仙", description: "剑仙绝技飞仙", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_1" },
      { name: "无形剑", description: "无形剑气暗器", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_2" },
      { name: "追魂钉", description: "追魂夺命钉", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_3" },
      { name: "离别钩", description: "离别钩法", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_4" }
    ],
    divine: [
      { name: "逆鳞", description: "龙鳞逆鳞暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_0" },
      { name: "血纹", description: "血纹暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_1" },
      { name: "含沙射影", description: "五毒教至毒暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_2" },
      { name: "冰魄银针", description: "古墓派冰魄银针", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_3" },
      { name: "玉蜂针", description: "古墓派玉蜂针", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_4" },
      { name: "散花天女", description: "天女散花终极版", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_5" }
    ]
  },
  internal: {
    novice: [
      { name: "基础内功", description: "内功入门", quality: "novice", category: "internal", baseAttrs: { defense: 5, physique: 5 }, id: "internal_novice_0" }
    ],
    refined: [
      { name: "易筋经", description: "少林易筋经初级", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_0" },
      { name: "洗髓经", description: "少林洗髓经", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_1" },
      { name: "神木功", description: "神木岛神木功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_2" },
      { name: "纯阳功", description: "武当纯阳功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_3" },
      { name: "先天功", description: "王重阳先天功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_4" }
    ],
    epic: [
      { name: "九阳神功", description: "九阳真经", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_0" },
      { name: "九阴真经", description: "天下武学总纲", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_1" },
      { name: "北冥神功", description: "逍遥派北冥神功", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_2" },
      { name: "吸星大法", description: "日月神教吸星大法", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_3" },
      { name: "小无相功", description: "逍遥派小无相功", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_4" }
    ],
    legendary: [
      { name: "太玄经", description: "太玄经神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_0" },
      { name: "嫁衣神功", description: "燕南天嫁衣神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_1" },
      { name: "明玉功", description: "移花宫明玉功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_2" },
      { name: "混天功", description: "混天功神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_3" },
      { name: "圣火功", description: "明教圣火功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_4" }
    ],
    divine: [
      { name: "九阴九阳", description: "九阴九阳神功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_0" },
      { name: "道心种魔", description: "道心种魔大法", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_1" },
      { name: "龙象功", description: "密宗龙象般若功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_2" },
      { name: "神照经", description: "连城诀神照经", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_3" },
      { name: "天雷功", description: "雷霆电光天雷功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_4" },
      { name: "金刚不坏", description: "少林金刚不坏神功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_5" },
      { name: "天地交征", description: "天地交征阴阳大法", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_6" }
    ]
  },
  lightness: {
    novice: [
      { name: "基础轻功", description: "轻功入门", quality: "novice", category: "lightness", baseAttrs: { dodge: 5, physique: 5 }, id: "lightness_novice_0" }
    ],
    refined: [
      { name: "梯云纵", description: "武当轻功梯云纵", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_0" },
      { name: "草上飞", description: "江湖草上飞", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_1" },
      { name: "燕子飞", description: "燕子三抄水", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_2" },
      { name: "八步赶蝉", description: "八步赶蝉轻功", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_3" },
      { name: "落地生根", description: "落地生根轻功", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_4" }
    ],
    epic: [
      { name: "凌波微步", description: "段誉凌波微步", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_0" },
      { name: "神行百变", description: "神行百变轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_1" },
      { name: "踏雪无痕", description: "踏雪无痕轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_2" },
      { name: "移形换位", description: "移形换位轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_3" },
      { name: "如影随形", description: "如影随形功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_4" }
    ],
    legendary: [
      { name: "缩地成寸", description: "缩地成寸神功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_0" },
      { name: "纵意登仙", description: "纵意登仙步", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_1" },
      { name: "逍遥游", description: "逍遥派逍遥游", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_2" },
      { name: "天外飞仙", description: "天外飞仙轻功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_3" },
      { name: "无相天衣", description: "无相天衣轻功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_4" }
    ],
    divine: [
      { name: "鲲鹏变", description: "鲲鹏逍遥游", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_0" },
      { name: "九转灵童", description: "九转灵童功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_1" },
      { name: "分光捉影", description: "分光捉影神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_2" },
      { name: "御风而行", description: "御风而行神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_3" },
      { name: "瞬息千里", description: "瞬息千里神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_4" },
      { name: "万里独行", description: "万里独行身法", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_5" }
    ]
  }
};
