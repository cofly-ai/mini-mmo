// 产业界面组件
// 继承自 Viewport，使用 addChild 添加子控件

import { Viewport } from '../engine/viewport';
import { formatNumber, QUALITY_COLORS, INDUSTRY_TYPES, INDUSTRY_ITEMS } from '../utils';
import { getUpgradeItemRequirements } from '../industry';
import { Button } from '../engine/button.js';

export class IndustryView extends Viewport {
  constructor(options = {}) {
    super(options);

    this.name = 'industryView';

    // 产业分类配置
    this.industryTypes = [
      { key: 'inn', name: '客栈', desc: '客栈经营，接待四方宾客' },
      { key: 'restaurant', name: '酒楼', desc: '酒楼餐饮，提供美味佳肴' },
      { key: 'pawnshop', name: '当铺', desc: '当铺生意，典当各类物品' },
      { key: 'musicHall', name: '乐坊', desc: '乐坊演出，歌舞升平' }
    ];

    // 升级弹窗状态
    this.showUpgradeModal = false;
    this.upgradeIndustryType = null;
    this.upgradeRequirements = [];
    this.lastViewData = null;

    // 升级按钮数组（通过 addChild 添加）
    this.upgradeButtons = [];
  }

  // 计算产业收入
  calculateIndustryIncome(level) {
    if (level <= 0) return 0;
    // design.md: 每10级指数翻倍，每级+2
    let tier = Math.floor(level / 10);
    const mod = level % 10;

    let offset;

    if (mod === 0) {
      offset = 0;
    } else {
      if (level <= 9) {
        offset = level - 1;
      } else {
        offset = mod;
      }
    }

    const base = 10 * Math.pow(2, tier);
    return base + offset * 2;
  }

  // 渲染产业界面内容
  renderContent(viewData) {
    const { player, industries, industryItems, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 保存viewData供弹窗使用
    this.lastViewData = viewData;

    // 重置升级按钮数组（使用Button组件）
    this.upgradeButtons = [];
    const industryKeys = Object.keys(industries);

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 标题
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('产业系统', width / 2, contentStartY + 25);

    // 计算总收入
    let totalIncome = 0;
    this.industryTypes.forEach(ind => {
      const industry = industries[ind.key];
      totalIncome += this.calculateIndustryIncome(industry.level);
    });

    // 显示总收入
    const totalY = contentStartY + 55;
    ctx.fillStyle = colors.gold;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.fillText(`每秒收入: ${formatNumber(totalIncome)}银两`, width / 2, totalY);

    // 渲染产业列表
    const listStartY = totalY + 30;
    const cardHeight = 85;
    const cardGap = 10;

    this.industryTypes.forEach((ind, index) => {
      const industry = industries[ind.key];
      const income = this.calculateIndustryIncome(industry.level);
      const cardY = listStartY + index * (cardHeight + cardGap);
      const cardWidth = width - padding * 2;

      // 卡片背景
      ctx.fillStyle = colors.panel;
      this.drawRoundedRect(ctx, padding, cardY, cardWidth, cardHeight, 10);
      ctx.fill();
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      this.drawRoundedRect(ctx, padding, cardY, cardWidth, cardHeight, 10);
      ctx.stroke();

      // 左上角：产业名称和等级
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 15px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${ind.name} Lv.${industry.level}`, padding + 15, cardY + 20);

      // 右上角：每秒收入
      ctx.fillStyle = colors.gold;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${formatNumber(income)}银两/秒`, padding + cardWidth - 15, cardY + 20);

      // 下方：产业介绍
      ctx.fillStyle = colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ind.desc, padding + 15, cardY + 42);

      // 升级按钮（使用Button组件）
      const btnWidth = 60;
      const btnHeight = 28;
      const btnX = padding + cardWidth - btnWidth - 15;
      const btnY = cardY + cardHeight - 38;

      const canUpgrade = industry.level < 100;
      const btn = new Button({
        x: btnX,
        y: btnY,
        width: btnWidth,
        height: btnHeight,
        text: canUpgrade ? '升级' : '满级',
        normalColor: canUpgrade ? colors.accent : colors.bgLight,
        pressedColor: canUpgrade ? colors.accent : colors.bgLight,
        textColor: canUpgrade ? colors.text : colors.textSecondary,
        font: '12px PingFang SC, Microsoft YaHei, sans-serif',
        borderRadius: 6,
        enabled: canUpgrade,
        action: canUpgrade ? 'openUpgradeModal' : null,
        actionData: { industryType: ind.key }
      });
      btn.render(ctx);
      this.upgradeButtons.push(btn);
    });

    // 渲染升级弹窗
    if (this.showUpgradeModal && this.lastViewData) {
      this.renderUpgradeModal();
    }
  }

  // 渲染升级弹窗
  renderUpgradeModal() {
    const { ctx, width, height, colors } = this;
    const { industries, industryItems } = this.lastViewData;

    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, width, height);

    // 弹窗面板
    const panelWidth = width - 80;
    const panelHeight = 200;
    const panelX = 40;
    const panelY = (height - panelHeight) / 2 - 20;

    // 面板背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 标题
    const industry = industries[this.upgradeIndustryType];
    const industryInfo = this.industryTypes.find(t => t.key === this.upgradeIndustryType);
    const industryName = industryInfo ? industryInfo.name : '';
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 16px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${industryName}升级确认`, width / 2, panelY + 30);

    // 显示升级所需道具
    const requirements = getUpgradeItemRequirements(industry.level, this.upgradeIndustryType);
    let reqY = panelY + 60;
    ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'left';

    if (requirements.length === 0) {
      ctx.fillStyle = colors.textSecondary;
      ctx.fillText('升级到Lv.' + (industry.level + 1), panelX + 20, reqY);
    } else {
      requirements.forEach((req, index) => {
        const itemKey = `${this.upgradeIndustryType}_${req.quality}`;
        const hasCount = industryItems[itemKey] || 0;
        const hasEnough = hasCount >= req.count;

        const color = QUALITY_COLORS[req.quality] || colors.text;
        ctx.fillStyle = color;
        ctx.fillText(`[${req.name}]`, panelX + 20, reqY + index * 22);

        ctx.fillStyle = hasEnough ? colors.green : '#e94560';
        ctx.fillText(` ${hasCount} / ${req.count}`, panelX + 60, reqY + index * 22);
      });
    }

    // 按钮
    const btnWidth = 80;
    const btnHeight = 32;
    const btnGap = 20;

    // 确认按钮
    const confirmBtnX = panelX + panelWidth / 2 - btnWidth - btnGap / 2;
    const confirmBtnY = panelY + panelHeight - 50;

    // 检查是否可以升级
    let canUpgrade = true;
    requirements.forEach(req => {
      const itemKey = `${this.upgradeIndustryType}_${req.quality}`;
      const hasCount = industryItems[itemKey] || 0;
      if (hasCount < req.count) canUpgrade = false;
    });

    // 保存状态供点击处理使用
    this.lastCanUpgrade = canUpgrade;

    ctx.fillStyle = canUpgrade ? colors.accent : colors.bgLight;
    this.drawRoundedRect(ctx, confirmBtnX, confirmBtnY, btnWidth, btnHeight, 6);
    ctx.fill();
    ctx.fillStyle = canUpgrade ? colors.text : colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(canUpgrade ? '确认' : '材料不足', confirmBtnX + btnWidth / 2, confirmBtnY + btnHeight / 2);

    // 取消按钮
    const cancelBtnX = panelX + panelWidth / 2 + btnGap / 2;
    ctx.fillStyle = colors.bgLight;
    this.drawRoundedRect(ctx, cancelBtnX, confirmBtnY, btnWidth, btnHeight, 6);
    ctx.fill();
    ctx.fillStyle = colors.text;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('取消', cancelBtnX + btnWidth / 2, confirmBtnY + btnHeight / 2);

    // 存储按钮区域
    this.lastModalBtn = {
      confirm: { x: confirmBtnX, y: confirmBtnY, width: btnWidth, height: btnHeight },
      cancel: { x: cancelBtnX, y: confirmBtnY, width: btnWidth, height: btnHeight }
    };
  }

  // 处理点击
  handleClick(x, y) {
    // 处理弹窗按钮点击
    if (this.showUpgradeModal && this.lastModalBtn) {
      // 确认按钮
      const confirmBtn = this.lastModalBtn.confirm;
      if (x >= confirmBtn.x && x <= confirmBtn.x + confirmBtn.width &&
          y >= confirmBtn.y && y <= confirmBtn.y + confirmBtn.height) {
        // 检查材料是否足够
        if (this.lastCanUpgrade) {
          this.showUpgradeModal = false;
          return { type: 'upgradeIndustry', industryType: this.upgradeIndustryType };
        }
        return; // 材料不足，不处理
      }

      // 取消按钮
      const cancelBtn = this.lastModalBtn.cancel;
      if (x >= cancelBtn.x && x <= cancelBtn.x + cancelBtn.width &&
          y >= cancelBtn.y && y <= cancelBtn.y + cancelBtn.height) {
        this.showUpgradeModal = false;
        return;
      }

      // 点击遮罩关闭
      this.showUpgradeModal = false;
      return;
    }

    // 升级按钮点击 - 打开弹窗（使用Button的contains方法）
    if (this.upgradeButtons && this.upgradeButtons.length > 0) {
      for (const btn of this.upgradeButtons) {
        if (btn.contains && btn.contains(x, y) && btn.enabled) {
          this.upgradeIndustryType = btn.actionData.industryType;
          this.showUpgradeModal = true;
          return;
        }
      }
    }

    return null;
  }
}
