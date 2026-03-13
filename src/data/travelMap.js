// 游历地图数据 - 基于风云4地图数据
// 方向常量
export const DIRECTIONS = {
  north: '北',
  south: '南',
  east: '东',
  west: '西',
  northeast: '东北',
  northwest: '西北',
  southeast: '东南',
  southwest: '西南'
};

// 区域数据 - 简化版风云4白云城区域
export const AREAS = {
  // 白云城入口
  'baiyun/baiyunentrance': {
    id: 'baiyun/baiyunentrance',
    name: '白云山脚',
    description: '白云山脚，翠绿盎然。远处白云山高耸入云，山路蜿蜒而上。山脚遍野野花，鸟鸣蝶舞，令人心旷神怡。',
    exits: {
      southwest: 'baiyun/flowerroad2',
      southeast: 'baiyun/pailangya',
      north: 'baiyun/huangsha1'
    },
    npcs: [
      { id: 'npc/xiu1', name: '白云弟子', description: '正在练功的年轻弟子' },
      { id: 'npc/xiu2', name: '白云弟子', description: '正在巡逻的弟子' }
    ]
  },

  // 黄花林
  'baiyun/huangsha1': {
    id: 'baiyun/huangsha1',
    name: '黄花林',
    description: '一片茂密的黄花林，金色的阳光透过树叶洒下。远处传来潺潺水声，似乎有一条小溪流过此处。',
    exits: {
      south: 'baiyun/baiyunentrance',
      north: 'baiyun/baiyundu'
    },
    npcs: [
      { id: 'npc/fishboy', name: '渔童', description: '在河边玩耍的孩童' }
    ]
  },

  // 白云渡
  'baiyun/baiyundu': {
    id: 'baiyun/baiyundu',
    name: '白云渡',
    description: '白云渡口，一条宽阔的河流蜿蜒而过。岸边停靠着几艘小船，远处可见白云城的城墙。',
    exits: {
      south: 'baiyun/huangsha1',
      east: 'baiyun/matou'
    },
    npcs: []
  },

  // 码头
  'baiyun/matou': {
    id: 'baiyun/matou',
    name: '码头',
    description: '繁忙的码头，船来船往。岸边的商贩正在叫卖着各种货物，旅客们匆匆上下船只。',
    exits: {
      west: 'baiyun/baiyundu',
      north: 'baiyun/changlang'
    },
    npcs: [
      { id: 'npc/sailor', name: '船夫', description: '渡船的船夫' }
    ]
  },

  // 长廊
  'baiyun/changlang': {
    id: 'baiyun/changlang',
    name: '白云长廊',
    description: '一条精致的长廊，两侧种满了奇花异草。长廊通向白云城的各个角落。',
    exits: {
      south: 'baiyun/matou',
      north: 'baiyun/jintaiting',
      east: 'baiyun/changlang2'
    },
    npcs: []
  },

  // 长廊2
  'baiyun/changlang2': {
    id: 'baiyun/changlang2',
    name: '长廊东段',
    description: '长廊的东段，远处可以看到城墙。',
    exits: {
      west: 'baiyun/changlang',
      east: 'baiyun/hetang'
    },
    npcs: []
  },

  // 荷塘
  'baiyun/hetang': {
    id: 'baiyun/hetang',
    name: '荷塘',
    description: '一片美丽的荷塘，荷花盛开，蜻蜓飞舞。塘边有一条小径通向远处。',
    exits: {
      west: 'baiyun/changlang2'
    },
    npcs: []
  },

  // 金銮殿
  'baiyun/jintaiting': {
    id: 'baiyun/jintaiting',
    name: '金銮殿',
    description: '白云城的核心建筑，金碧辉煌的大殿。殿内时不时传来商议声。',
    exits: {
      south: 'baiyun/changlang',
      north: 'baiyun/baiyunwall'
    },
    npcs: [
      { id: 'npc/master', name: '城主', description: '白云城城主' },
      { id: 'npc/master2', name: '副城主', description: '白云城副城主' }
    ]
  },

  // 白云城墙
  'baiyun/baiyunwall': {
    id: 'baiyun/baiyunwall',
    name: '白云城墙',
    description: '巍峨的城墙守护着白云城，城墙上旌旗飘扬。',
    exits: {
      south: 'baiyun/jintaiting'
    },
    npcs: [
      { id: 'npc/guard1', name: '城墙守卫', description: '守卫城门的士兵' }
    ]
  },

  // 百花谷
  'baiyun/pailangya': {
    id: 'baiyun/pailangya',
    name: '百花谷',
    description: '山谷中开满了各色鲜花，香气袭人。谷中有一条小溪蜿蜒流过。',
    exits: {
      northwest: 'baiyun/baiyunentrance'
    },
    npcs: [
      { id: 'npc/flowergirl', name: '花匠', description: '正在采花的姑娘' }
    ]
  },

  // 百花路
  'baiyun/flowerroad2': {
    id: 'baiyun/flowerroad2',
    name: '百花路',
    description: '一条铺满花瓣的小路，两旁是茂密的树林。',
    exits: {
      northeast: 'baiyun/baiyunentrance'
    },
    npcs: []
  }
};

// 获取区域数据
export function getArea(areaId) {
  return AREAS[areaId] || null;
}

// 获取方向显示名称
export function getDirectionName(direction) {
  return DIRECTIONS[direction] || direction;
}

// 获取出口列表
export function getExits(areaId) {
  const area = AREAS[areaId];
  if (!area || !area.exits) return [];
  return Object.entries(area.exits).map(([direction, targetAreaId]) => ({
    direction,
    directionName: DIRECTIONS[direction] || direction,
    targetArea: AREAS[targetAreaId] ? AREAS[targetAreaId].name : targetAreaId
  }));
}
