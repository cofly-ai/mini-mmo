// 排行榜系统模块

import { loadData, saveData } from './utils';

const RANK_KEY = 'wuxia_rank_data';

export class RankManager {
  constructor() {
    this.rankData = this.loadRankData();
  }

  // 加载排行榜数据
  loadRankData() {
    const saved = loadData(RANK_KEY);
    return saved || [];
  }

  // 保存排行榜数据
  saveRankData() {
    saveData(RANK_KEY, this.rankData);
  }

  // 上报分数
  reportScore(score, nickname) {
    // 更新自己的记录
    const existingIndex = this.rankData.findIndex(r => r.nickname === nickname);

    if (existingIndex !== -1) {
      // 更新已有记录
      if (score > this.rankData[existingIndex].level) {
        this.rankData[existingIndex].level = score;
      }
    } else {
      // 添加新记录
      this.rankData.push({
        nickname: nickname,
        level: score,
        timestamp: Date.now()
      });
    }

    // 按分数排序
    this.rankData.sort((a, b) => b.level - a.level);

    // 只保留前10名
    this.rankData = this.rankData.slice(0, 10);

    this.saveRankData();
  }

  // 获取本地排行榜
  getLocalRank() {
    return [...this.rankData];
  }
}
