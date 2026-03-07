// 武学数据库模块

// 招式类型定义
// 主动招式主效果: extraDamage(额外伤害)
// 主动招式增益: attackUp, critRateUp, critDamageUp, speedUp, combo(连击)
// 主动招式减益: enemyDefenseDown, enemyDodgeDown, enemyAttackDown
// 被动属性: attack, defense, dodge, critRate, critDamage, attackSpeed, dropBonus, silverBonus

// 品质成长率（每级加成）
export const growthRates = {
  novice: 0.01,   // +1%/级
  refined: 0.02, // +2%/级
  epic: 0.03,    // +3%/级
  legendary: 0.04, // +4%/级
  divine: 0.05   // +5%/级
};

export const martialArts = {
  // ==================== 兵器武学（主动） ====================
  weapon: {
    // 凡品：0增益/减益
    novice: [
      { name: "基础兵器", description: "兵器入门", quality: "novice", category: "weapon", baseAttrs: { attack: 5, physique: 5 }, id: "weapon_novice_0", skill: { name: "普通攻击", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 20 }, buffEffects: [], debuffEffects: [], description: "基础攻击，无特殊效果" } }
    ],
    // 精品：1增益
    refined: [
      { name: "狂风刀法", description: "金毛狮王谢逊绝技", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_0", skill: { name: "狂风刀法", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 25 }, buffEffects: [{ type: 'attackUp', baseValue: 12, duration: 2 }], debuffEffects: [], description: "狂风骤雨般的刀法，提升攻击力" } },
      { name: "太极剑", description: "张三丰所创太极剑", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_1", skill: { name: "太极剑意", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 25 }, buffEffects: [{ type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [], description: "以柔克刚，提升暴击率" } },
      { name: "两仪剑法", description: "武当两仪剑法", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_2", skill: { name: "两仪化实", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "两仪化形，提升攻击力" } },
      { name: "玄虚刀法", description: "玄虚刀法", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_3", skill: { name: "玄虚刀", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "玄虚刀法，变化莫测" } },
      { name: "柔云剑", description: "柔云剑", quality: "refined", category: "weapon", baseAttrs: { attack: 10, physique: 10 }, id: "weapon_refined_4", skill: { name: "柔云剑", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'speedUp', baseValue: 6, duration: 2 }], debuffEffects: [], description: "柔云剑，提升攻速" } }
    ],
    // 珍品：1增益，1减益
    epic: [
      { name: "六脉神剑", description: "大理段氏绝学，无形剑气", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_0", skill: { name: "六脉神剑", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'critDamageUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "六脉齐发，提升暴击伤害" } },
      { name: "辟邪剑法", description: "葵花宝典分支，绝世剑法", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_1", skill: { name: "辟邪剑影", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'speedUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "形如鬼魅，提升攻速" } },
      { name: "孤独九剑", description: "剑魔孤独求败绝学", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_2", skill: { name: "破剑式", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }], description: "破尽天下剑招，降低敌人防御" } },
      { name: "打狗棒法", description: "丐帮镇帮绝技", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_3", skill: { name: "天下无狗", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'combo', baseValue: 50, duration: 1 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "棒打双犬，连击敌人" } },
      { name: "阴阳刀法", description: "阴阳刀法", quality: "epic", category: "weapon", baseAttrs: { attack: 20, physique: 20 }, id: "weapon_epic_4", skill: { name: "阴阳刀", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'critDamageUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 12, duration: 2 }], description: "阴阳刀法，降低敌人攻击力" } }
    ],
    // 极品：2增益，1减益
    legendary: [
      { name: "降龙十八掌", description: "丐帮萧峰绝技天下第一掌法", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_0", skill: { name: "亢龙有悔", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 45 }, buffEffects: [{ type: 'attackUp', baseValue: 18, duration: 2 }, { type: 'critDamageUp', baseValue: 20, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "降龙绝技，攻击力大幅提升" } },
      { name: "九阴真经", description: "天下武学总纲", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_1", skill: { name: "天外有天", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'critRateUp', baseValue: 12, duration: 2 }, { type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "武学总纲，提升暴击率和攻击力" } },
      { name: "天外飞仙", description: "白云城主叶孤城绝技", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_2", skill: { name: "天外飞仙", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 50 }, buffEffects: [{ type: 'speedUp', baseValue: 10, duration: 2 }, { type: 'critRateUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "剑仙飞仙，提升攻速和暴击率" } },
      { name: "嫁衣神功", description: "燕南天绝技，霸道无比", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_3", skill: { name: "玉石俱焚", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'combo', baseValue: 50, duration: 1 }, { type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "霸道绝技，连击并提升攻击力" } },
      { name: "惊艳一枪", description: "温瑞安四大名捕惊世枪法", quality: "legendary", category: "weapon", baseAttrs: { attack: 40, physique: 40 }, id: "weapon_legendary_4", skill: { name: "惊艳一枪", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'attackUp', baseValue: 15, duration: 2 }, { type: 'critRateUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 15, duration: 2 }], description: "惊艳一枪，降低敌人回避" } }
    ],
    // 神品：2增益，2减益
    divine: [
      { name: "葵花宝典", description: "日出东方唯我独尊", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_0", skill: { name: "东方不败", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 50 }, buffEffects: [{ type: 'critRateUp', baseValue: 15, duration: 2 }, { type: 'speedUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 20, duration: 2 }, { type: 'enemyAttackDown', baseValue: 15, duration: 2 }], description: "唯我独尊，提升暴击率和攻速，降低敌人防御和攻击" } },
      { name: "屠龙刀法", description: "武林至尊宝刀屠龙", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_1", skill: { name: "武林至尊", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 45 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'critDamageUp', baseValue: 25, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 18, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "宝刀屠龙，大幅提升攻击和暴击伤害" } },
      { name: "倚天剑诀", description: "倚天剑配合九阴真经", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_2", skill: { name: "倚天屠龙", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'critRateUp', baseValue: 12, duration: 2 }, { type: 'attackUp', baseValue: 18, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }, { type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "倚天屠龙，提升暴击率和攻击" } },
      { name: "奕剑术", description: "黄易大唐双龙传奕剑术", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_3", skill: { name: "奕剑天下", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'speedUp', baseValue: 15, duration: 2 }, { type: 'critRateUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 20, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "奕剑术，极速攻击" } },
      { name: "井中八法", description: "寇仲井中八法", quality: "divine", category: "weapon", baseAttrs: { attack: 80, physique: 80 }, id: "weapon_divine_4", skill: { name: "井中月", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 60 }, buffEffects: [{ type: 'speedUp', baseValue: 12, duration: 2 }, { type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }, { type: 'enemyAttackDown', baseValue: 12, duration: 2 }], description: "井中八法，提升攻速" } }
    ]
  },

  // ==================== 拳脚武学（主动） ====================
  fist: {
    // 凡品：0增益/减益
    novice: [
      { name: "基础拳脚", description: "拳脚入门", quality: "novice", category: "fist", baseAttrs: { attack: 5, physique: 5 }, id: "fist_novice_0", skill: { name: "普通攻击", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 20 }, buffEffects: [], debuffEffects: [], description: "基础攻击，无特殊效果" } }
    ],
    // 精品：1增益
    refined: [
      { name: "七伤拳", description: "崆峒派绝技", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_0", skill: { name: "七伤暗劲", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 25 }, buffEffects: [{ type: 'attackUp', baseValue: 12, duration: 2 }], debuffEffects: [], description: "七伤暗劲，提升攻击力" } },
      { name: "铁砂掌", description: "黑沙掌硬功", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_1", skill: { name: "铁掌功", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "铁掌硬功，威力惊人" } },
      { name: "摧心掌", description: "九阴真经下卷掌法", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_2", skill: { name: "摧心裂骨", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [], description: "摧心裂骨，提升暴击率" } },
      { name: "绵掌", description: "武当绵掌", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_3", skill: { name: "绵里藏针", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 25 }, buffEffects: [{ type: 'speedUp', baseValue: 6, duration: 2 }], debuffEffects: [], description: "绵里藏针，提升攻速" } },
      { name: "寒阴箭", description: "寒冰绵掌", quality: "refined", category: "fist", baseAttrs: { attack: 10, physique: 10 }, id: "fist_refined_4", skill: { name: "寒冰劲", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "寒冰绵掌" } }
    ],
    // 珍品：1增益，1减益
    epic: [
      { name: "落英神剑掌", description: "桃花岛主黄药师绝技", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_0", skill: { name: "落英缤纷", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'speedUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "落英缤纷，掌影重重" } },
      { name: "太极拳", description: "张三丰太极神功", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_1", skill: { name: "四两拨千斤", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "以柔克刚，提升攻击力" } },
      { name: "龙爪手", description: "少林七十二绝技", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_2", skill: { name: "龙爪手", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 38 }, buffEffects: [{ type: 'critDamageUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }], description: "龙爪手，降低敌人防御" } },
      { name: "擒龙手", description: "萧峰擒龙功", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_3", skill: { name: "擒龙控鹤", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'critRateUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "擒龙控鹤，提升暴击率" } },
      { name: "般若掌", description: "少林绝技般若掌", quality: "epic", category: "fist", baseAttrs: { attack: 20, physique: 20 }, id: "fist_epic_4", skill: { name: "般若波罗", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'critDamageUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 12, duration: 2 }], description: "般若掌力，降低敌人攻击" } }
    ],
    // 极品：2增益，1减益
    legendary: [
      { name: "液化拳", description: "杨过液化大法", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_0", skill: { name: "水无常形", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'speedUp', baseValue: 10, duration: 2 }, { type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "水无常形，拳法灵动" } },
      { name: "八荒六合功", description: "天山童姥八荒功", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_1", skill: { name: "八荒灭", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 45 }, buffEffects: [{ type: 'attackUp', baseValue: 18, duration: 2 }, { type: 'critDamageUp', baseValue: 20, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "八荒六合，唯我独尊" } },
      { name: "太极拳经", description: "张三丰太极拳经", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_2", skill: { name: "太极归真", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'attackUp', baseValue: 15, duration: 2 }, { type: 'critRateUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 10, duration: 2 }], description: "太极归真，返璞归真" } },
      { name: "明玉功", description: "古龙移花宫明玉功", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_3", skill: { name: "明玉吸星", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 38 }, buffEffects: [{ type: 'critRateUp', baseValue: 12, duration: 2 }, { type: 'speedUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "明玉功，提升暴击率和攻速" } },
      { name: "战魂", description: "黄易大唐双龙战魂", quality: "legendary", category: "fist", baseAttrs: { attack: 40, physique: 40 }, id: "fist_legendary_4", skill: { name: "战魂觉醒", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 50 }, buffEffects: [{ type: 'speedUp', baseValue: 10, duration: 2 }, { type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "战魂觉醒，战斗力爆棚" } }
    ],
    // 神品：2增益，2减益
    divine: [
      { name: "九阴白骨爪", description: "梅超风九阴白骨爪", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_0", skill: { name: "九阴白骨爪", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'critRateUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 18, duration: 2 }, { type: 'enemyAttackDown', baseValue: 12, duration: 2 }], description: "九阴白骨爪，爪影漫天" } },
      { name: "大力金刚指", description: "少林绝技金刚指", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_1", skill: { name: "金刚碎玉", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'critDamageUp', baseValue: 25, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "金刚指力，无坚不摧" } },
      { name: "须弥山掌", description: "少林绝技须弥山掌", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_2", skill: { name: "须弥掌", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 45 }, buffEffects: [{ type: 'combo', baseValue: 50, duration: 1 }, { type: 'attackUp', baseValue: 18, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }, { type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "须弥掌，掌力如山" } },
      { name: "无相劫指", description: "少林无相神功", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_3", skill: { name: "无相劫", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 60 }, buffEffects: [{ type: 'critRateUp', baseValue: 15, duration: 2 }, { type: 'critDamageUp', baseValue: 20, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 18, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "无相神功，无形无相" } },
      { name: "如来神掌", description: "天竺佛门至高掌法", quality: "divine", category: "fist", baseAttrs: { attack: 80, physique: 80 }, id: "fist_divine_4", skill: { name: "如来降临", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 65 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'speedUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 20, duration: 2 }, { type: 'enemyAttackDown', baseValue: 15, duration: 2 }], description: "如来神掌，佛光普照" } }
    ]
  },

  // ==================== 暗器武学（主动） ====================
  hidden: {
    // 凡品：0增益/减益
    novice: [
      { name: "基础暗器", description: "暗器入门", quality: "novice", category: "hidden", baseAttrs: { attack: 5, physique: 5 }, id: "hidden_novice_0", skill: { name: "普通攻击", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 20 }, buffEffects: [], debuffEffects: [], description: "基础攻击，无特殊效果" } }
    ],
    // 精品：1增益
    refined: [
      { name: "满天花雨", description: "暗器绝技满天花雨", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_0", skill: { name: "天女散花", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [], description: "满天花雨，提升暴击率" } },
      { name: "漫天花雨", description: "进阶暗器手法", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_1", skill: { name: "万花筒", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "漫天花雨，万花齐发" } },
      { name: "飞花摘叶", description: "飞花摘叶皆可伤人", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_2", skill: { name: "飞叶伤", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 25 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [], description: "飞花摘叶，提升攻击力" } },
      { name: "铁蒺藜", description: "江湖常用暗器", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_3", skill: { name: "铁蒺藜", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [], description: "铁蒺藜，见血封喉" } },
      { name: "金钱镖", description: "以钱为镖", quality: "refined", category: "hidden", baseAttrs: { attack: 10, physique: 10 }, id: "hidden_refined_4", skill: { name: "金钱镖", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 28 }, buffEffects: [{ type: 'speedUp', baseValue: 5, duration: 2 }], debuffEffects: [], description: "金钱镖，提升攻速" } }
    ],
    // 珍品：1增益，1减益
    epic: [
      { name: "天女散花", description: "丐帮绝技天女散花", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_0", skill: { name: "天女散花", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'attackUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 10, duration: 2 }], description: "天女散花，威力惊人" } },
      { name: "万箭齐发", description: "万箭齐发暗器手法", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_1", skill: { name: "万箭穿心", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 32 }, buffEffects: [{ type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }], description: "万箭齐发，穿透敌人" } },
      { name: "星河倒影", description: "古龙星河倒影", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_2", skill: { name: "星河倒影", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 38 }, buffEffects: [{ type: 'critDamageUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "星河倒影，提升暴击伤害" } },
      { name: "暴雨梨花针", description: "唐门至毒暗器", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_3", skill: { name: "梨花暴雨", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 30 }, buffEffects: [{ type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "暴雨梨花，降低敌人回避" } },
      { name: "孔雀翎", description: "江湖第一暗器孔雀翎", quality: "epic", category: "hidden", baseAttrs: { attack: 20, physique: 20 }, id: "hidden_epic_4", skill: { name: "孔雀开屏", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'critDamageUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 10, duration: 2 }], description: "孔雀翎开，敌人难防" } }
    ],
    // 极品：2增益，1减益
    legendary: [
      { name: "小李飞刀", description: "例无虚发小李飞刀", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_0", skill: { name: "例无虚发", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 50 }, buffEffects: [{ type: 'critRateUp', baseValue: 15, duration: 2 }, { type: 'attackUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 12, duration: 2 }], description: "小李飞刀，例无虚发" } },
      { name: "天外飞仙", description: "剑仙绝技飞仙", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_1", skill: { name: "飞仙刺", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 48 }, buffEffects: [{ type: 'speedUp', baseValue: 10, duration: 2 }, { type: 'critRateUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 10, duration: 2 }], description: "天外飞仙，速度如电" } },
      { name: "无形剑", description: "无形剑气暗器", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_2", skill: { name: "无影无形", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'attackUp', baseValue: 15, duration: 2 }, { type: 'critRateUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }], description: "无形剑，无迹可寻" } },
      { name: "追魂钉", description: "追魂夺命钉", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_3", skill: { name: "追魂夺命", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 50 }, buffEffects: [{ type: 'critRateUp', baseValue: 12, duration: 2 }, { type: 'attackUp', baseValue: 10, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "追魂钉，降低敌人回避" } },
      { name: "离别钩", description: "离别钩法", quality: "legendary", category: "hidden", baseAttrs: { attack: 40, physique: 40 }, id: "hidden_legendary_4", skill: { name: "一离别", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 35 }, buffEffects: [{ type: 'attackUp', baseValue: 18, duration: 2 }, { type: 'speedUp', baseValue: 8, duration: 2 }], debuffEffects: [{ type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "离别钩，一离别则难再见" } }
    ],
    // 神品：2增益，2减益
    divine: [
      { name: "逆鳞", description: "龙鳞逆鳞暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_0", skill: { name: "逆鳞杀", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'critRateUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 18, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "逆鳞杀，龙之逆鳞" } },
      { name: "血纹", description: "血纹暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_1", skill: { name: "血染长空", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 55 }, buffEffects: [{ type: 'critRateUp', baseValue: 15, duration: 2 }, { type: 'critDamageUp', baseValue: 25, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 15, duration: 2 }, { type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "血纹暗器，见血封喉" } },
      { name: "含沙射影", description: "五毒教至毒暗器", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_2", skill: { name: "剧毒暗器", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 40 }, buffEffects: [{ type: 'attackUp', baseValue: 18, duration: 2 }, { type: 'speedUp', baseValue: 12, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 18, duration: 2 }, { type: 'enemyAttackDown', baseValue: 12, duration: 2 }], description: "含沙射影，剧毒无比" } },
      { name: "冰魄银针", description: "古墓派冰魄银针", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_3", skill: { name: "寒冰刺", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 42 }, buffEffects: [{ type: 'attackUp', baseValue: 20, duration: 2 }, { type: 'critDamageUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 20, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 15, duration: 2 }], description: "冰魄银针，寒气逼人" } },
      { name: "玉蜂针", description: "古墓派玉蜂针", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_4", skill: { name: "玉蜂毒", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 58 }, buffEffects: [{ type: 'critRateUp', baseValue: 12, duration: 2 }, { type: 'critDamageUp', baseValue: 20, duration: 2 }], debuffEffects: [{ type: 'enemyDodgeDown', baseValue: 15, duration: 2 }, { type: 'enemyAttackDown', baseValue: 10, duration: 2 }], description: "玉蜂针，毒性剧烈" } },
      { name: "散花天女", description: "天女散花终极版", quality: "divine", category: "hidden", baseAttrs: { attack: 80, physique: 80 }, id: "hidden_divine_5", skill: { name: "天女散花", type: 'active', mainEffect: { type: 'extraDamage', baseValue: 45 }, buffEffects: [{ type: 'attackUp', baseValue: 22, duration: 2 }, { type: 'speedUp', baseValue: 15, duration: 2 }], debuffEffects: [{ type: 'enemyDefenseDown', baseValue: 20, duration: 2 }, { type: 'enemyDodgeDown', baseValue: 12, duration: 2 }], description: "散花天女，天女散花终极版" } }
    ]
  },

  // ==================== 内功武学（被动） ====================
  internal: {
    // 凡品：0属性
    novice: [
      { name: "基础内功", description: "内功入门", quality: "novice", category: "internal", baseAttrs: { defense: 5, physique: 5 }, id: "internal_novice_0", skill: { name: "无", type: 'passive', effects: [], description: "无特殊效果" } }
    ],
    // 精品：1属性
    refined: [
      { name: "易筋经", description: "少林易筋经初级", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_0", skill: { name: "易筋经", type: 'passive', effects: [{ attr: 'defense', baseValue: 12 }], description: "少林易筋经，提升防御力" } },
      { name: "洗髓经", description: "少林洗髓经", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_1", skill: { name: "洗髓经", type: 'passive', effects: [{ attr: 'defense', baseValue: 12 }], description: "洗髓伐毛，提升防御力" } },
      { name: "神木功", description: "神木岛神木功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_2", skill: { name: "神木功", type: 'passive', effects: [{ attr: 'defense', baseValue: 15 }], description: "神木功，提升防御力" } },
      { name: "纯阳功", description: "武当纯阳功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_3", skill: { name: "纯阳功", type: 'passive', effects: [{ attr: 'critDamage', baseValue: 15 }], description: "纯阳功，提升暴击伤害" } },
      { name: "先天功", description: "王重阳先天功", quality: "refined", category: "internal", baseAttrs: { defense: 10, physique: 10 }, id: "internal_refined_4", skill: { name: "先天功", type: 'passive', effects: [{ attr: 'attack', baseValue: 12 }], description: "先天功，提升攻击力" } }
    ],
    // 珍品：2属性
    epic: [
      { name: "九阳神功", description: "九阳真经", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_0", skill: { name: "九阳神功", type: 'passive', effects: [{ attr: 'defense', baseValue: 15 }, { attr: 'attack', baseValue: 12 }], description: "九阳真经，提升防御和攻击" } },
      { name: "九阴真经", description: "天下武学总纲", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_1", skill: { name: "九阴真经", type: 'passive', effects: [{ attr: 'defense', baseValue: 15 }, { attr: 'critRate', baseValue: 12 }], description: "天下武学总纲，提升防御和暴击率" } },
      { name: "北冥神功", description: "逍遥派北冥神功", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_2", skill: { name: "北冥神功", type: 'passive', effects: [{ attr: 'defense', baseValue: 15 }, { attr: 'dodge', baseValue: 10 }], description: "北冥神功，提升防御和回避" } },
      { name: "吸星大法", description: "日月神教吸星大法", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_3", skill: { name: "吸星大法", type: 'passive', effects: [{ attr: 'attack', baseValue: 15 }, { attr: 'critRate', baseValue: 8 }], description: "吸星大法，提升攻击和暴击率" } },
      { name: "小无相功", description: "逍遥派小无相功", quality: "epic", category: "internal", baseAttrs: { defense: 20, physique: 20 }, id: "internal_epic_4", skill: { name: "小无相功", type: 'passive', effects: [{ attr: 'defense', baseValue: 12 }, { attr: 'attackSpeed', baseValue: 10 }], description: "小无相功，提升防御和攻速" } }
    ],
    // 极品：3属性
    legendary: [
      { name: "太玄经", description: "太玄经神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_0", skill: { name: "太玄经", type: 'passive', effects: [{ attr: 'defense', baseValue: 20 }, { attr: 'attack', baseValue: 15 }, { attr: 'critDamage', baseValue: 18 }], description: "太玄经，全面提升" } },
      { name: "嫁衣神功", description: "燕南天嫁衣神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_1", skill: { name: "嫁衣神功", type: 'passive', effects: [{ attr: 'attack', baseValue: 20 }, { attr: 'critDamage', baseValue: 25 }, { attr: 'silverBonus', baseValue: 10 }], description: "嫁衣神功，大幅提升攻击和暴击伤害" } },
      { name: "明玉功", description: "移花宫明玉功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_2", skill: { name: "明玉功", type: 'passive', effects: [{ attr: 'defense', baseValue: 18 }, { attr: 'dodge', baseValue: 12 }, { attr: 'critRate', baseValue: 10 }], description: "明玉功，提升防御、回避和暴击率" } },
      { name: "混天功", description: "混天功神功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_3", skill: { name: "混天功", type: 'passive', effects: [{ attr: 'defense', baseValue: 22 }, { attr: 'attack', baseValue: 15 }, { attr: 'dropBonus', baseValue: 8 }], description: "混天功，提升防御和攻击，增加掉落" } },
      { name: "圣火功", description: "明教圣火功", quality: "legendary", category: "internal", baseAttrs: { defense: 40, physique: 40 }, id: "internal_legendary_4", skill: { name: "圣火功", type: 'passive', effects: [{ attr: 'attack', baseValue: 18 }, { attr: 'critDamage', baseValue: 20 }, { attr: 'critRate', baseValue: 8 }], description: "圣火功，提升攻击和暴击伤害" } }
    ],
    // 神品：4属性
    divine: [
      { name: "九阴九阳", description: "九阴九阳神功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_0", skill: { name: "九阴九阳", type: 'passive', effects: [{ attr: 'defense', baseValue: 25 }, { attr: 'attack', baseValue: 20 }, { attr: 'critRate', baseValue: 12 }, { attr: 'silverBonus', baseValue: 10 }], description: "九阴九阳，极致提升" } },
      { name: "道心种魔", description: "道心种魔大法", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_1", skill: { name: "道心种魔", type: 'passive', effects: [{ attr: 'attack', baseValue: 25 }, { attr: 'critDamage', baseValue: 30 }, { attr: 'attackSpeed', baseValue: 15 }, { attr: 'dropBonus', baseValue: 10 }], description: "道心种魔，极致攻击" } },
      { name: "龙象功", description: "密宗龙象般若功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_2", skill: { name: "龙象功", type: 'passive', effects: [{ attr: 'defense', baseValue: 35 }, { attr: 'attack', baseValue: 15 }, { attr: 'critDamage', baseValue: 15 }, { attr: 'silverBonus', baseValue: 8 }], description: "龙象功，防御极致" } },
      { name: "神照经", description: "连城诀神照经", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_3", skill: { name: "神照经", type: 'passive', effects: [{ attr: 'defense', baseValue: 25 }, { attr: 'dodge', baseValue: 18 }, { attr: 'critRate', baseValue: 12 }, { attr: 'dropBonus', baseValue: 10 }], description: "神照经，提升防御和回避，增加掉落" } },
      { name: "天雷功", description: "雷霆电光天雷功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_4", skill: { name: "天雷功", type: 'passive', effects: [{ attr: 'attack', baseValue: 28 }, { attr: 'critRate', baseValue: 15 }, { attr: 'critDamage', baseValue: 20 }, { attr: 'silverBonus', baseValue: 12 }], description: "天雷功，提升攻击和暴击率" } },
      { name: "金刚不坏", description: "少林金刚不坏神功", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_5", skill: { name: "金刚不坏", type: 'passive', effects: [{ attr: 'defense', baseValue: 40 }, { attr: 'dodge', baseValue: 12 }, { attr: 'attack', baseValue: 15 }, { attr: 'critDamage', baseValue: 15 }], description: "金刚不坏，防御无双" } },
      { name: "天地交征", description: "天地交征阴阳大法", quality: "divine", category: "internal", baseAttrs: { defense: 80, physique: 80 }, id: "internal_divine_6", skill: { name: "天地交征", type: 'passive', effects: [{ attr: 'attack', baseValue: 22 }, { attr: 'defense', baseValue: 22 }, { attr: 'critDamage', baseValue: 25 }, { attr: 'silverBonus', baseValue: 15 }], description: "天地交征，阴阳调和" } }
    ]
  },

  // ==================== 轻功武学（被动） ====================
  lightness: {
    // 凡品：0属性
    novice: [
      { name: "基础轻功", description: "轻功入门", quality: "novice", category: "lightness", baseAttrs: { dodge: 5, physique: 5 }, id: "lightness_novice_0", skill: { name: "无", type: 'passive', effects: [], description: "无特殊效果" } }
    ],
    // 精品：1属性
    refined: [
      { name: "梯云纵", description: "武当轻功梯云纵", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_0", skill: { name: "梯云纵", type: 'passive', effects: [{ attr: 'dodge', baseValue: 15 }], description: "武当轻功，提升回避" } },
      { name: "草上飞", description: "江湖草上飞", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_1", skill: { name: "草上飞", type: 'passive', effects: [{ attr: 'dodge', baseValue: 18 }], description: "草上飞，回避绝技" } },
      { name: "燕子飞", description: "燕子三抄水", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_2", skill: { name: "燕子飞", type: 'passive', effects: [{ attr: 'dodge', baseValue: 15 }], description: "燕子三抄水，提升回避" } },
      { name: "八步赶蝉", description: "八步赶蝉轻功", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_3", skill: { name: "八步赶蝉", type: 'passive', effects: [{ attr: 'dodge', baseValue: 15 }], description: "八步赶蝉，轻功绝技" } },
      { name: "落地生根", description: "落地生根轻功", quality: "refined", category: "lightness", baseAttrs: { dodge: 10, physique: 10 }, id: "lightness_refined_4", skill: { name: "落地生根", type: 'passive', effects: [{ attr: 'dodge', baseValue: 15 }], description: "落地生根，提升回避" } }
    ],
    // 珍品：2属性
    epic: [
      { name: "凌波微步", description: "段誉凌波微步", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_0", skill: { name: "凌波微步", type: 'passive', effects: [{ attr: 'dodge', baseValue: 20 }, { attr: 'critRate', baseValue: 10 }], description: "段誉绝技，回避暴击兼备" } },
      { name: "神行百变", description: "神行百变轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_1", skill: { name: "神行百变", type: 'passive', effects: [{ attr: 'dodge', baseValue: 25 }, { attr: 'attackSpeed', baseValue: 10 }], description: "神行百变，回避极致" } },
      { name: "踏雪无痕", description: "踏雪无痕轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_2", skill: { name: "踏雪无痕", type: 'passive', effects: [{ attr: 'dodge', baseValue: 18 }, { attr: 'attackSpeed', baseValue: 10 }], description: "踏雪无痕，提升回避和攻速" } },
      { name: "移形换位", description: "移形换位轻功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_3", skill: { name: "移形换位", type: 'passive', effects: [{ attr: 'dodge', baseValue: 20 }, { attr: 'critDamage', baseValue: 15 }], description: "移形换位，回避和暴击伤害" } },
      { name: "如影随形", description: "如影随形功", quality: "epic", category: "lightness", baseAttrs: { dodge: 20, physique: 20 }, id: "lightness_epic_4", skill: { name: "如影随形", type: 'passive', effects: [{ attr: 'dodge', baseValue: 18 }, { attr: 'critRate', baseValue: 10 }], description: "如影随形，回避暴击兼备" } }
    ],
    // 极品：3属性
    legendary: [
      { name: "缩地成寸", description: "缩地成寸神功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_0", skill: { name: "缩地成寸", type: 'passive', effects: [{ attr: 'dodge', baseValue: 28 }, { attr: 'attackSpeed', baseValue: 15 }, { attr: 'dropBonus', baseValue: 8 }], description: "缩地成寸，回避攻速极致" } },
      { name: "纵意登仙", description: "纵意登仙步", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_1", skill: { name: "纵意登仙", type: 'passive', effects: [{ attr: 'dodge', baseValue: 30 }, { attr: 'critRate', baseValue: 15 }, { attr: 'silverBonus', baseValue: 8 }], description: "纵意登仙，回避暴击兼备" } },
      { name: "逍遥游", description: "逍遥派逍遥游", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_2", skill: { name: "逍遥游", type: 'passive', effects: [{ attr: 'dodge', baseValue: 25 }, { attr: 'critDamage', baseValue: 18 }, { attr: 'attackSpeed', baseValue: 12 }], description: "逍遥游，全面提升" } },
      { name: "天外飞仙", description: "天外飞仙轻功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_3", skill: { name: "天外飞仙", type: 'passive', effects: [{ attr: 'dodge', baseValue: 28 }, { attr: 'critRate', baseValue: 12 }, { attr: 'dropBonus', baseValue: 8 }], description: "天外飞仙，回避暴击" } },
      { name: "无相天衣", description: "无相天衣轻功", quality: "legendary", category: "lightness", baseAttrs: { dodge: 40, physique: 40 }, id: "lightness_legendary_4", skill: { name: "无相天衣", type: 'passive', effects: [{ attr: 'dodge', baseValue: 35 }, { attr: 'attack', baseValue: 12 }, { attr: 'critRate', baseValue: 8 }], description: "无相天衣，回避极致" } }
    ],
    // 神品：4属性
    divine: [
      { name: "鲲鹏变", description: "鲲鹏逍遥游", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_0", skill: { name: "鲲鹏变", type: 'passive', effects: [{ attr: 'dodge', baseValue: 35 }, { attr: 'critDamage', baseValue: 25 }, { attr: 'attackSpeed', baseValue: 18 }, { attr: 'silverBonus', baseValue: 12 }], description: "鲲鹏变，全面极致提升" } },
      { name: "九转灵童", description: "九转灵童功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_1", skill: { name: "九转灵童", type: 'passive', effects: [{ attr: 'dodge', baseValue: 35 }, { attr: 'critRate', baseValue: 18 }, { attr: 'dropBonus', baseValue: 12 }, { attr: 'attackSpeed', baseValue: 10 }], description: "九转灵童，回避暴击" } },
      { name: "分光捉影", description: "分光捉影神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_2", skill: { name: "分光捉影", type: 'passive', effects: [{ attr: 'dodge', baseValue: 40 }, { attr: 'critDamage', baseValue: 22 }, { attr: 'attack', baseValue: 15 }, { attr: 'silverBonus', baseValue: 10 }], description: "分光捉影，回避暴击伤害极致" } },
      { name: "御风而行", description: "御风而行神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_3", skill: { name: "御风而行", type: 'passive', effects: [{ attr: 'dodge', baseValue: 32 }, { attr: 'attackSpeed', baseValue: 20 }, { attr: 'critRate', baseValue: 12 }, { attr: 'dropBonus', baseValue: 10 }], description: "御风而行，回避攻速极致" } },
      { name: "瞬息千里", description: "瞬息千里神功", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_4", skill: { name: "瞬息千里", type: 'passive', effects: [{ attr: 'dodge', baseValue: 38 }, { attr: 'critRate', baseValue: 15 }, { attr: 'attackSpeed', baseValue: 15 }, { attr: 'silverBonus', baseValue: 12 }], description: "瞬息千里，全面提升" } },
      { name: "万里独行", description: "万里独行身法", quality: "divine", category: "lightness", baseAttrs: { dodge: 80, physique: 80 }, id: "lightness_divine_5", skill: { name: "万里独行", type: 'passive', effects: [{ attr: 'dodge', baseValue: 45 }, { attr: 'attack', baseValue: 18 }, { attr: 'critDamage', baseValue: 18 }, { attr: 'dropBonus', baseValue: 10 }], description: "万里独行，回避极致" } }
    ]
  }
};
