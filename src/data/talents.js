// 天赋数据配置

export const TALENTS = {
  martial_genius: {
    id: 'martial_genius',
    name: '武学奇才',
    desc: '过目不忘，武学天才',
    icon: '📚',
    attackBonus: 0.10,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0.05,
    dropBonus: 0,
    critBonus: 0,
    silverBonus: 0
  },
  lucky_boy: {
    id: 'lucky_boy',
    name: '气运之子',
    desc: '天生好运，逢凶化吉',
    icon: '🍀',
    attackBonus: 0,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0,
    dropBonus: 0.10,
    critBonus: 0.05,
    silverBonus: 0
  },
  rich_boss: {
    id: 'rich_boss',
    name: '财神附体',
    desc: '财源广进，富甲天下',
    icon: '💰',
    attackBonus: 0,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0.10,
    dropBonus: 0,
    critBonus: 0,
    silverBonus: 0.10
  }
};

export const TALENT_LIST = Object.values(TALENTS);
