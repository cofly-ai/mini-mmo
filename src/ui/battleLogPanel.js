// 战斗日志面板组件

import { BaseComponent } from '../engine/base';

export class BattleLogPanel extends BaseComponent {
  constructor(options = {}) {
    super(options);

    // 日志滚动偏移量
    this.logScrollOffset = 0;

    // 日志类型筛选
    this.logFilter = 'all';

    // 日志类型标签配置
    this.logTabs = [
      { key: 'all', name: '全部' },
      { key: 'pickup', name: '拾取' },
      { key: 'battle', name: '战斗' },
      { key: 'system', name: '系统' }
    ];

    // 布局常量
    this.panelHeight = 120;
  }

  // 渲染战斗日志面板
  render(viewData) {
    const { battleLogs } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;
    const battlePanelHeight = 260;

    const slotSize = 36;
    const slotGap = 10;
    const rowGap = 7;
    const cardPadding = 12;
    const cardHeight = cardPadding * 2 + slotSize * 3 + rowGap * 4;
    const detailCardHeight = 70;

    // 战斗日志面板位置
    const logPanelY = contentStartY + battlePanelHeight + 15 + cardHeight + 15 + detailCardHeight + 15;

    // 面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, padding, logPanelY, width - padding * 2, this.panelHeight, 10);
    ctx.fill();

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 12px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('日志', padding + 15, logPanelY + 18);

    // 渲染日志类型标签
    const tabY = logPanelY + 5;
    const tabStartX = padding + 55;
    const tabWidth = 35;
    const tabGap = 3;

    this.logTabs.forEach((tab, index) => {
      const x = tabStartX + index * (tabWidth + tabGap);
      const isActive = this.logFilter === tab.key;

      ctx.fillStyle = isActive ? colors.accent : colors.bgLight;
      this.drawRoundedRect(ctx, x, tabY, tabWidth, 18, 4);
      ctx.fill();

      ctx.fillStyle = isActive ? colors.text : colors.textSecondary;
      ctx.font = '9px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tab.name, x + tabWidth / 2, tabY + 9);
    });
    ctx.textBaseline = 'alphabetic';

    // 保存标签区域
    this.logTabArea = {
      x: tabStartX,
      y: tabY,
      width: tabWidth,
      height: 18,
      tabs: this.logTabs,
      gap: tabGap
    };

    // 获取筛选后的日志
    const allLogs = battleLogs || [];
    let filteredLogs = allLogs;
    if (this.logFilter !== 'all') {
      filteredLogs = allLogs.filter(log => log.type === this.logFilter);
    }

    const logItemHeight = 16;
    const maxVisibleLogs = Math.floor((this.panelHeight - 40) / logItemHeight);
    const canScroll = filteredLogs.length > maxVisibleLogs;

    // 重置滚动偏移
    if (this.lastFilteredCount !== filteredLogs.length) {
      this.logScrollOffset = 0;
    }
    this.lastFilteredCount = filteredLogs.length;

    // 自动滚动到底部
    if (this.lastLogCount !== allLogs.length && allLogs.length > 0) {
      this.logScrollOffset = Math.max(0, filteredLogs.length - maxVisibleLogs);
    }
    this.lastLogCount = allLogs.length;

    // 滚动范围限制
    if (this.logScrollOffset < 0) this.logScrollOffset = 0;
    if (canScroll && this.logScrollOffset > filteredLogs.length - maxVisibleLogs) {
      this.logScrollOffset = Math.max(0, filteredLogs.length - maxVisibleLogs);
    }

    // 绘制滚动箭头
    if (this.logScrollOffset > 0) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('▲', width - padding - 15, logPanelY + 18);
    }

    if (canScroll && this.logScrollOffset < filteredLogs.length - maxVisibleLogs) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('▼', width - padding - 15, logPanelY + this.panelHeight - 8);
    }

    // 日志内容
    const logContentY = logPanelY + 28;

    const displayLogs = canScroll
      ? filteredLogs.slice(this.logScrollOffset, this.logScrollOffset + maxVisibleLogs)
      : filteredLogs.slice(-maxVisibleLogs);

    ctx.font = '10px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    displayLogs.forEach((log, index) => {
      const y = logContentY + index * logItemHeight + 12;

      // 日志类型颜色
      let typeColor = colors.textSecondary;
      if (log.type === 'pickup') typeColor = colors.gold;
      else if (log.type === 'battle') typeColor = colors.accent;
      else if (log.type === 'system') typeColor = colors.defense;

      // 日志内容颜色
      let contentColor = colors.textSecondary;
      if (log.message.includes('胜利')) contentColor = colors.green;
      else if (log.message.includes('失败')) contentColor = colors.attack;
      else if (log.message.includes('BOSS剩余')) contentColor = colors.textSecondary;
      else if (log.message.includes('造成')) contentColor = colors.accent;
      else if (log.message.includes('出现')) contentColor = colors.gold;
      // 掉落物品品质颜色
      else if (log.message.includes('神品')) contentColor = colors.gold;
      else if (log.message.includes('极品')) contentColor = '#A855F7';
      else if (log.message.includes('珍品')) contentColor = '#3B9DFE';
      else if (log.message.includes('精品')) contentColor = '#5FB344';
      else if (log.message.includes('凡品')) contentColor = '#BFBFBF';

      // 格式化时间为真实时间 HH:MM:SS
      const formatRealTime = (timestamp) => {
        const date = new Date(timestamp);
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      };

      const timeStr = log.time ? `[${formatRealTime(log.time)}] ` : '';

      ctx.fillStyle = contentColor;
      ctx.fillText(timeStr + log.message, padding + 15, y);
    });

    // 空日志提示
    if (displayLogs.length === 0) {
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      const emptyText = this.logFilter === 'all' ? '等待战斗开始...' : '暂无此类日志...';
      ctx.fillText(emptyText, width / 2, logContentY + 25);
    }

    // 保存日志面板区域
    this.battleLogPanel = {
      x: padding,
      y: logPanelY,
      width: width - padding * 2,
      height: this.panelHeight,
      canScroll: canScroll,
      totalLogs: filteredLogs.length,
      maxVisible: maxVisibleLogs
    };
  }

  // 处理滚动
  handleScroll(deltaY) {
    const panel = this.battleLogPanel;
    if (!panel || !panel.canScroll) return;

    const scrollAmount = Math.ceil(Math.abs(deltaY) / 20);
    if (deltaY > 0) {
      this.logScrollOffset = Math.max(0, this.logScrollOffset - scrollAmount);
    } else if (deltaY < 0) {
      this.logScrollOffset = Math.min(this.logScrollOffset + scrollAmount, panel.totalLogs - panel.maxVisible);
    }
  }

  // 处理标签点击
  handleTabClick(x, y) {
    if (!this.logTabArea) return null;

    const tab = this.logTabArea;
    for (let i = 0; i < tab.tabs.length; i++) {
      const tabX = tab.x + i * (tab.width + tab.gap);
      if (x >= tabX && x <= tabX + tab.width && y >= tab.y && y <= tab.y + tab.height) {
        const newFilter = tab.tabs[i].key;
        if (newFilter !== this.logFilter) {
          this.logFilter = newFilter;
          this.logScrollOffset = 0;
          return true;
        }
      }
    }
    return false;
  }

  // 获取高度
  getHeight() {
    return this.panelHeight;
  }
}
