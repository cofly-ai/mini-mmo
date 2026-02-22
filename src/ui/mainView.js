// 主界面组件 - 战斗界面
// 继承自 Viewport，使用 addChild 添加子控件

import { Viewport } from '../engine/viewport';
import { BattlePanel } from './battlePanel';
import { EquipMartialCard } from './equipMartialCard';
import { DetailedAttrCard } from './detailedAttrCard';
import { BattleLogPanel } from './battleLogPanel';

export class MainView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'mainView';

    // 创建子组件并通过 addChild 添加（ctx 会自动从父容器获取）
    this.battlePanel = this.addChild(new BattlePanel({ width: this.width, height: this.height }));
    this.equipMartialCard = this.addChild(new EquipMartialCard({ width: this.width, height: this.height }));
    this.detailedAttrCard = this.addChild(new DetailedAttrCard({ width: this.width, height: this.height }));
    this.battleLogPanel = this.addChild(new BattleLogPanel({ width: this.width, height: this.height }));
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

    // 检查挑战按钮点击（使用Button组件的contains方法）
    const challengeButton = this.battlePanel.getChallengeButton();
    if (challengeButton && challengeButton.contains && challengeButton.contains(x, y)) {
      if (challengeButton.enabled) {
        return { type: challengeButton.action };
      }
    }

    return null;
  }

  // 调整尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;

    // 更新所有子组件尺寸
    this.battlePanel.resize(width, height);
    this.equipMartialCard.resize(width, height);
    this.detailedAttrCard.resize(width, height);
    this.battleLogPanel.resize(width, height);
  }
}
