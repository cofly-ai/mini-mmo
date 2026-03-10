// 闯荡面板 - 战斗界面
// 根据 contentOffset 调整位置，日志参照装备卡片位置

import { BaseComponent } from '../engine/base';
import { BattlePanel } from './battlePanel';
import { EquipMartialCard } from './equipMartialCard';
import { BattleLogPanel } from './battleLogPanel';

export class AdventurePanel extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 直接创建现有组件
    this.battlePanel = this.addChild(new BattlePanel({ width: this.width, height: this.height }));
    this.equipMartialCard = this.addChild(new EquipMartialCard({ width: this.width, height: this.height }));
    this.battleLogPanel = this.addChild(new BattleLogPanel({ width: this.width, height: this.height }));
  }

  render(viewData) {
    // contentOffset 是内容相对于 MainView 内容区域起始位置的偏移
    // 标签栏下方
    const contentOffset = viewData.contentOffset || 0;

    // 子组件使用 topSafeArea + bannerHeight 来计算内容位置
    // 我们需要设置 topSafeArea 使得内容从 contentOffset 开始
    const effectiveTopSafeArea = contentOffset - this.y - 50;

    // 设置子组件的 topSafeArea
    this.battlePanel.topSafeArea = effectiveTopSafeArea;
    this.equipMartialCard.topSafeArea = effectiveTopSafeArea;
    this.battleLogPanel.topSafeArea = effectiveTopSafeArea;

    // 渲染战斗面板
    this.battlePanel.render(viewData);

    // 渲染装备与武学卡片
    this.equipMartialCard.render(viewData);

    // 计算日志面板位置：装备卡片下方
    // 装备卡片起始位置 = effectiveTopSafeArea + 50 = contentOffset - this.y
    // 装备卡片在 AdventurePanel 内部的 Y = contentOffset - this.y + cardPanelY 相对于内容起始的偏移
    // 简化处理：日志从内容起始位置 + 战斗面板 + 装备卡片 + 间距 开始

    // 动态计算日志面板位置
    const battlePanelHeight = 260;
    const gap = 15;

    // 日志面板起始Y（相对于内容起始位置）
    // 装备卡片高度通过其 cardHeight 属性获取
    const equipCardHeight = this.equipMartialCard.cardHeight || 150;
    const logPanelOffsetY = battlePanelHeight + gap + equipCardHeight + 5;

    // 设置日志面板参数
    this.battleLogPanel.logPanelOffsetY = logPanelOffsetY;

    // 计算日志面板高度 = 内容区域高度 - 起始偏移 - 底部安全区域
    const bottomSafeArea = 60;
    const logPanelHeight = Math.max(100, this.height - logPanelOffsetY - bottomSafeArea) + 10;
    this.battleLogPanel.panelHeight = logPanelHeight;

    // 渲染战斗日志
    this.battleLogPanel.render(viewData);
  }

  handleScroll(deltaY) {
    this.battleLogPanel.handleScroll(deltaY);
  }

  handleClick(x, y) {
    // 检查日志标签点击
    if (this.battleLogPanel.handleTabClick(x, y)) {
      return;
    }

    // 检查挑战按钮点击
    const challengeButton = this.battlePanel.getChallengeButton();
    if (challengeButton && challengeButton.contains && challengeButton.contains(x, y)) {
      if (challengeButton.enabled) {
        return { type: challengeButton.action };
      }
    }

    return null;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.battlePanel.resize(width, height);
    this.equipMartialCard.resize(width, height);
    this.battleLogPanel.resize(width, height);
  }
}
