// 出身数据配置

export const ORIGINS = {
  commoner: {
    id: 'commoner',
    name: '市井布衣',
    desc: '出身平凡，无限可能',
    icon: '🏠',
    initialSilver: 50,
    attackBonus: 0,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0.10,
    dropBonus: 0.05,
    critBonus: 0,
    silverBonus: 0
  },
  merchant: {
    id: 'merchant',
    name: '商贾富室',
    desc: '家财万贯，不愁吃穿',
    icon: '👑',
    initialSilver: 200,
    attackBonus: 0,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0.05,
    dropBonus: 0,
    critBonus: 0,
    silverBonus: 0.10
  },
  martial_family: {
    id: 'martial_family',
    name: '武学世家',
    desc: '名门正派，根基扎实',
    icon: '🏯',
    initialSilver: 80,
    attackBonus: 0.10,
    defenseBonus: 0,
    dodgeBonus: 0,
    physiqueBonus: 0,
    dropBonus: 0,
    critBonus: 0.05,
    silverBonus: 0
  }
};

export const ORIGIN_LIST = Object.values(ORIGINS);
