// 主界面组件 - 战斗界面

import { BaseComponent } from './base';
import { BattlePanel } from './battlePanel';
import { EquipMartialCard } from './equipMartialCard';
import { DetailedAttrCard } from './detailedAttrCard';
import { BattleLogPanel } from './battleLogPanel';

export class MainView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 创建子组件
    this.battlePanel = new BattlePanel(ctx, width, height);
    this.equipMartialCard = new EquipMartialCard(ctx, width, height);
    this.detailedAttrCard = new DetailedAttrCard(ctx, width, height);
    this.battleLogPanel = new BattleLogPanel(ctx, width, height);
  }

  // 渲染主界面内容
  renderContent(viewData) {
    // 1. 渲染战斗面板
    this.battlePanel.render(viewData);

    // 2. 渲染装备与武学卡片
    this.equipMartialCard.render(viewData);

    // 3. 渲染详细属性卡片
    this.detailedAttrCard.render(viewData);

    // 4. 渲染战斗日志
    this.battleLogPanel.render(viewData);
  }

  // 处理手势滚动
  handleScroll(deltaY) {
    this.battleLogPanel.handleScroll(deltaY);
  }

  // 处理点击
  handleClick(x, y) {
    // 检查日志标签点击
    if (this.battleLogPanel.handleTabClick(x, y)) {
      return;
    }

    // 检查挑战按钮点击
    const challengeButton = this.battlePanel.getChallengeButton();
    if (challengeButton) {
      const btn = challengeButton;
      const clickPadding = 20;
      const inButton = x >= btn.x - clickPadding && x <= btn.x + btn.width + clickPadding &&
                       y >= btn.y - clickPadding && y <= btn.y + btn.height + clickPadding;
      if (inButton && btn.enabled) {
        return { type: btn.action };
      }
    }

    return null;
  }

  // 调整尺寸
  resize(width, height) {
    super.resize(width, height);

    // 更新所有子组件尺寸
    this.battlePanel.resize(width, height);
    this.equipMartialCard.resize(width, height);
    this.detailedAttrCard.resize(width, height);
    this.battleLogPanel.resize(width, height);
  }
}
