// 产业界面组件

import { BaseComponent } from './base';
import { formatNumber, QUALITY_COLORS, INDUSTRY_TYPES, INDUSTRY_ITEMS } from '../utils';
import { getUpgradeItemRequirements } from '../industry';

export class IndustryView extends BaseComponent {
  constructor(ctx, width, height) {
    super(ctx, width, height);

    // 产业分类配置
    this.industryTypes = [
      { key: 'inn', name: '客栈' },
      { key: 'restaurant', name: '酒楼' },
      { key: 'pawnshop', name: '当铺' },
      { key: 'musicHall', name: '乐坊' }
    ];

    // 升级弹窗状态
    this.showUpgradeModal = false;
    this.upgradeIndustryType = null;
    this.upgradeRequirements = [];
    this.lastViewData = null;
  }

  // 计算产业收入
  calculateIndustryIncome(level) {
    if (level <= 0) return 0;
    const exponent = Math.floor(level / 10);
    return Math.floor(10 * Math.pow(2, exponent));
  }

  // 渲染产业界面
  render(viewData) {
    const { player, industries, industryItems, combatPower, coefficient, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 保存viewData供弹窗使用
    this.lastViewData = viewData;

    // 重置升级按钮数组
    this.upgradeButtons = [];

    // 背景
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, width, this.height);

    // 渲染统一顶部Banner
    this.renderBanner(player, combatPower, coefficient, silverChange);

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
    const cardHeight = 95;
    const cardGap = 10;

    this.industryTypes.forEach((ind, index) => {
      const industry = industries[ind.key];
      const income = this.calculateIndustryIncome(industry.level);
      const cardY = listStartY + index * (cardHeight + cardGap);

      // 卡片背景
      ctx.fillStyle = colors.panel;
      this.drawRoundedRect(padding, cardY, width - padding * 2, cardHeight, 10);
      ctx.fill();
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      this.drawRoundedRect(padding, cardY, width - padding * 2, cardHeight, 10);
      ctx.stroke();

      // 产业名称和等级
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 15px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${ind.name} Lv.${industry.level}`, padding + 15, cardY + 22);

      // 收入
      ctx.fillStyle = colors.gold;
      ctx.font = '13px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.fillText(`${formatNumber(income)}银两/秒`, padding + 15, cardY + 42);

      // 获取升级所需道具
      const requirements = getUpgradeItemRequirements(industry.level, ind.key);

      // 显示所需道具
      if (requirements.length > 0 && industry.level < 100) {
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        let reqText = '升级需要: ';
        requirements.forEach((req, i) => {
          const color = QUALITY_COLORS[req.quality] || colors.textSecondary;
          ctx.fillStyle = color;
          reqText += `${req.name}x${req.count}`;
          if (i < requirements.length - 1) reqText += ', ';
        });
        // 检查道具是否足够
        let canUpgrade = true;
        requirements.forEach(req => {
          const itemKey = `${ind.key}_${req.quality}`;
          const hasCount = industryItems[itemKey] || 0;
          if (hasCount < req.count) canUpgrade = false;
        });
        ctx.fillStyle = canUpgrade ? colors.green : '#e94560';
        ctx.fillText(reqText, padding + 15, cardY + 62);
      } else if (industry.level >= 100) {
        ctx.fillStyle = colors.gold;
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText('已满级', padding + 15, cardY + 62);
      } else {
        ctx.fillStyle = colors.textSecondary;
        ctx.font = '11px PingFang SC, Microsoft YaHei, sans-serif';
        ctx.fillText('点击升级', padding + 15, cardY + 62);
      }

      // 升级按钮
      const btnWidth = 60;
      const btnHeight = 28;
      const btnX = width - padding - btnWidth - 15;
      const btnY = cardY + cardHeight - 38;

      const canUpgrade = industry.level < 100;
      ctx.fillStyle = canUpgrade ? colors.accent : colors.bgLight;
      this.drawRoundedRect(btnX, btnY, btnWidth, btnHeight, 6);
      ctx.fill();

      ctx.fillStyle = canUpgrade ? colors.text : colors.textSecondary;
      ctx.font = '12px PingFang SC, Microsoft YaHei, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(canUpgrade ? '升级' : '满级', btnX + btnWidth / 2, btnY + btnHeight / 2);
      ctx.textBaseline = 'alphabetic';

      // 存储按钮区域供点击检测
      if (!this.upgradeButtons) this.upgradeButtons = [];
      this.upgradeButtons.push({ x: btnX, y: btnY, width: btnWidth, height: btnHeight, type: ind.key });
    });

    // 底部按钮
    this.renderBottomButtons('industry');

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
    this.drawRoundedRect(panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 标题
    const industry = industries[this.upgradeIndustryType];
    const industryName = this.industryTypes.find(t => t.key === this.upgradeIndustryType)?.name || '';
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
    let canUpgrade = requirements.length === 0;
    if (!canUpgrade) {
      canUpgrade = true;
      requirements.forEach(req => {
        const itemKey = `${this.upgradeIndustryType}_${req.quality}`;
        const hasCount = industryItems[itemKey] || 0;
        if (hasCount < req.count) canUpgrade = false;
      });
    }

    ctx.fillStyle = canUpgrade ? colors.accent : colors.bgLight;
    this.drawRoundedRect(confirmBtnX, confirmBtnY, btnWidth, btnHeight, 6);
    ctx.fill();
    ctx.fillStyle = canUpgrade ? colors.text : colors.textSecondary;
    ctx.font = '14px PingFang SC, Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('确认', confirmBtnX + btnWidth / 2, confirmBtnY + btnHeight / 2);

    // 取消按钮
    const cancelBtnX = panelX + panelWidth / 2 + btnGap / 2;
    ctx.fillStyle = colors.bgLight;
    this.drawRoundedRect(cancelBtnX, confirmBtnY, btnWidth, btnHeight, 6);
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
        this.showUpgradeModal = false;
        return { type: 'upgradeIndustry', industryType: this.upgradeIndustryType };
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

    // 底部按钮
    const btnYBottom = this.height - 60;
    const btnWidthBottom = 60;
    const gapBottom = 10;
    const totalWidthBottom = btnWidthBottom * 5 + gapBottom * 4;
    const startXBottom = (this.width - totalWidthBottom) / 2;

    // 5个按钮: 武学, 坊市, 江湖, 产业, 行囊
    if (x >= startXBottom && x <= startXBottom + btnWidthBottom && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'martialArts' };
    }
    if (x >= startXBottom + btnWidthBottom + gapBottom && x <= startXBottom + btnWidthBottom * 2 + gapBottom && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'market' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 2 && x <= startXBottom + btnWidthBottom * 3 + gapBottom * 2 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'main' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 3 && x <= startXBottom + btnWidthBottom * 4 + gapBottom * 3 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'industry' };
    }
    if (x >= startXBottom + (btnWidthBottom + gapBottom) * 4 && x <= startXBottom + btnWidthBottom * 5 + gapBottom * 4 && y >= btnYBottom && y <= btnYBottom + 40) {
      return { type: 'switchView', view: 'inventory' };
    }

    // 升级按钮点击 - 打开弹窗
    if (this.upgradeButtons && this.upgradeButtons.length > 0) {
      for (const btn of this.upgradeButtons) {
        const industry = this.lastViewData?.industries[btn.type];
        if (industry && industry.level < 100 && x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height) {
          this.upgradeIndustryType = btn.type;
          this.showUpgradeModal = true;
          return;
        }
      }
    }

    return null;
  }
}
