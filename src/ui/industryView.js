// 产业界面组件
// 继承自 Viewport，使用标准UI控件

import { Viewport } from '../engine/viewport';
import { TextBlock } from '../engine/textBlock.js';
import { Button } from '../engine/button.js';
import { formatNumber, QUALITY_COLORS } from '../utils';
import { getUpgradeItemRequirements } from '../industry';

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
    this.lastViewData = null;

    // ========== 预创建标准控件 ==========

    // 标题文本
    this.titleText = new TextBlock({
      text: '产业系统',
      font: 'bold 16px PingFang SC, Microsoft YaHei, sans-serif',
      color: null, // 使用 theme
      textAlign: 'center'
    });
    this.addChild(this.titleText);

    // 总收入文本
    this.totalIncomeText = new TextBlock({
      text: '',
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      color: null, // 使用 theme gold
      textAlign: 'center'
    });
    this.addChild(this.totalIncomeText);

    // 创建4个产业的卡片控件
    this.industryCards = [];
    for (let i = 0; i < 4; i++) {
      const card = {
        // 卡片背景Panel（预留）
        panel: null,
        // 产业名称和等级
        nameText: new TextBlock({
          font: 'bold 15px PingFang SC, Microsoft YaHei, sans-serif',
          color: null,
          textAlign: 'left'
        }),
        // 每秒收入
        incomeText: new TextBlock({
          font: '13px PingFang SC, Microsoft YaHei, sans-serif',
          color: null, // gold
          textAlign: 'right'
        }),
        // 产业介绍
        descText: new TextBlock({
          font: '12px PingFang SC, Microsoft YaHei, sans-serif',
          color: null, // textSecondary
          textAlign: 'left'
        }),
        // 升级按钮
        upgradeBtn: new Button({
          text: '升级',
          normalColor: null,
          pressedColor: null,
          textColor: null,
          font: '12px PingFang SC, Microsoft YaHei, sans-serif',
          borderRadius: 6,
          enabled: true,
          action: 'openUpgradeModal',
          actionData: {}
        })
      };
      this.industryCards.push(card);
      this.addChild(card.nameText);
      this.addChild(card.incomeText);
      this.addChild(card.descText);
      this.addChild(card.upgradeBtn);
    }

    // 弹窗标题
    this.upgradeTitleText = new TextBlock({
      font: 'bold 16px PingFang SC, Microsoft YaHei, sans-serif',
      color: null,
      textAlign: 'center'
    });

    // 升级需求文本（最多3个）
    this.upgradeReqTexts = [];
    for (let i = 0; i < 3; i++) {
      const reqText = new TextBlock({
        font: '13px PingFang SC, Microsoft YaHei, sans-serif',
        color: null,
        textAlign: 'left'
      });
      this.upgradeReqTexts.push(reqText);
    }

    // 确认按钮
    this.confirmBtn = new Button({
      text: '确认',
      normalColor: null,
      pressedColor: null,
      textColor: null,
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 6
    });

    // 取消按钮
    this.cancelBtn = new Button({
      text: '取消',
      normalColor: null,
      pressedColor: null,
      textColor: null,
      font: '14px PingFang SC, Microsoft YaHei, sans-serif',
      borderRadius: 6
    });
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
    const { player, industries, industryItems, combatPower, attackSpeed, silverChange } = viewData;
    const { ctx, width, padding, colors, topSafeArea } = this;

    // 保存viewData供弹窗使用
    this.lastViewData = viewData;

    // 内容区域从Banner下方开始
    const bannerHeight = 50;
    const contentStartY = topSafeArea + bannerHeight;

    // 标题位置（x为内容区域左边缘，width为内容区域宽度，这样居中才能正确计算）
    this.titleText.setPosition(padding, contentStartY + 25);
    this.titleText.setSize(width - padding * 2, 30);
    this.titleText.setColor(colors.text);
    this.titleText.render(ctx);

    // 计算总收入
    let totalIncome = 0;
    this.industryTypes.forEach(ind => {
      const industry = industries[ind.key];
      totalIncome += this.calculateIndustryIncome(industry.level);
    });

    // 总收入文本
    this.totalIncomeText.setText(`每秒收入: ${formatNumber(totalIncome)}银两`);
    this.totalIncomeText.setPosition(padding, contentStartY + 55);
    this.totalIncomeText.setSize(width - padding * 2, 25);
    this.totalIncomeText.setColor(colors.gold);
    this.totalIncomeText.render(ctx);

    // 渲染产业卡片
    const listStartY = contentStartY + 85;
    const cardHeight = 85;
    const cardGap = 10;
    const cardWidth = width - padding * 2;

    this.industryTypes.forEach((ind, index) => {
      const industry = industries[ind.key];
      const income = this.calculateIndustryIncome(industry.level);
      const cardY = listStartY + index * (cardHeight + cardGap);
      const canUpgrade = industry.level < 100;

      // 卡片背景（使用原生绘制）
      ctx.fillStyle = colors.panel;
      this.drawRoundedRect(ctx, padding, cardY, cardWidth, cardHeight, 10);
      ctx.fill();
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      this.drawRoundedRect(ctx, padding, cardY, cardWidth, cardHeight, 10);
      ctx.stroke();

      const card = this.industryCards[index];

      // 产业名称和等级
      card.nameText.setText(`${ind.name} Lv.${industry.level}`);
      card.nameText.setPosition(padding + 15, cardY + 20);
      card.nameText.setColor(colors.text);

      // 每秒收入
      card.incomeText.setText(`${formatNumber(income)}银两/秒`);
      card.incomeText.setPosition(padding + cardWidth - 15, cardY + 20);
      card.incomeText.setColor(colors.gold);

      // 产业介绍
      card.descText.setText(ind.desc);
      card.descText.setPosition(padding + 15, cardY + 42);
      card.descText.setColor(colors.textSecondary);

      // 升级按钮
      const btnWidth = 60;
      const btnHeight = 28;
      const btnX = padding + cardWidth - btnWidth - 15;
      const btnY = cardY + cardHeight - 38;

      card.upgradeBtn.setPosition(btnX, btnY);
      card.upgradeBtn.setSize(btnWidth, btnHeight);
      card.upgradeBtn.setText(canUpgrade ? '升级' : '满级');
      card.upgradeBtn.setEnabled(canUpgrade);
      card.upgradeBtn.setNormalColor(canUpgrade ? colors.accent : colors.bgLight);
      card.upgradeBtn.setPressedColor(canUpgrade ? colors.accent : colors.bgLight);
      card.upgradeBtn.setTextColor(canUpgrade ? colors.text : colors.textSecondary);
      card.upgradeBtn.actionData = { industryType: ind.key };

      // 渲染文本和按钮
      card.nameText.render(ctx);
      card.incomeText.render(ctx);
      card.descText.render(ctx);
      card.upgradeBtn.render(ctx);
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

    const industry = industries[this.upgradeIndustryType];
    const industryInfo = this.industryTypes.find(t => t.key === this.upgradeIndustryType);
    const industryName = industryInfo ? industryInfo.name : '';

    // 弹窗位置
    const panelWidth = width - 80;
    const panelHeight = 200;
    const panelX = 40;
    const panelY = height / 2 - 100;

    // 绘制半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, width, height);

    // 绘制弹窗背景
    ctx.fillStyle = colors.panel;
    this.drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 12);
    ctx.fill();

    // 标题
    this.upgradeTitleText.setText(`${industryName}升级确认`);
    this.upgradeTitleText.setPosition(panelX, panelY + 30);
    this.upgradeTitleText.setSize(panelWidth, 30);
    this.upgradeTitleText.setColor(colors.text);

    // 升级需求
    const requirements = getUpgradeItemRequirements(industry.level, this.upgradeIndustryType);
    const reqY = panelY + 60;

    // 检查是否可以升级
    let canUpgrade = true;
    requirements.forEach(req => {
      const itemKey = `${this.upgradeIndustryType}_${req.quality}`;
      const hasCount = industryItems[itemKey] || 0;
      if (hasCount < req.count) canUpgrade = false;
    });
    this.lastCanUpgrade = canUpgrade;

    // 显示需求
    this.upgradeReqTexts.forEach((reqText, index) => {
      if (index < requirements.length) {
        const req = requirements[index];
        const itemKey = `${this.upgradeIndustryType}_${req.quality}`;
        const hasCount = industryItems[itemKey] || 0;
        const hasEnough = hasCount >= req.count;

        reqText.setText(`[${req.name}] ${hasCount} / ${req.count}`);
        reqText.setPosition(panelX + 20, reqY + index * 22);
        // 材料充足显示绿色，不足显示红色
        reqText.setColor(hasEnough ? '#5FB344' : '#e94560');
      } else if (index === 0 && requirements.length === 0) {
        reqText.setText(`升级到Lv.${industry.level + 1}`);
        reqText.setPosition(panelX + 20, reqY);
        reqText.setColor(colors.textSecondary);
      }
      reqText.render(ctx);
    });

    // 按钮位置
    const btnWidth = 80;
    const btnHeight = 32;
    const btnGap = 20;
    const btnY = panelY + panelHeight - 50;

    // 确认按钮
    this.confirmBtn.setPosition(panelX + panelWidth / 2 - btnWidth - btnGap / 2, btnY);
    this.confirmBtn.setSize(btnWidth, btnHeight);
    this.confirmBtn.setText(canUpgrade ? '确认' : '材料不足');
    this.confirmBtn.setEnabled(canUpgrade);
    this.confirmBtn.setNormalColor(canUpgrade ? colors.accent : colors.bgLight);
    this.confirmBtn.setPressedColor(canUpgrade ? colors.accent : colors.bgLight);
    this.confirmBtn.setTextColor(canUpgrade ? colors.text : colors.textSecondary);
    this.confirmBtn.render(ctx);

    // 取消按钮
    this.cancelBtn.setPosition(panelX + panelWidth / 2 + btnGap / 2, btnY);
    this.cancelBtn.setSize(btnWidth, btnHeight);
    this.cancelBtn.setNormalColor(colors.accent);
    this.cancelBtn.setPressedColor(colors.accent);
    this.cancelBtn.setTextColor(colors.text);
    this.cancelBtn.render(ctx);

    // 渲染标题
    this.upgradeTitleText.render(ctx);
  }

  // 处理点击
  handleClick(x, y) {
    // 处理弹窗按钮点击
    if (this.showUpgradeModal) {
      // 确认按钮
      if (this.confirmBtn.contains && this.confirmBtn.contains(x, y) && this.confirmBtn.enabled) {
        if (this.lastCanUpgrade) {
          this.showUpgradeModal = false;
          return { type: 'upgradeIndustry', industryType: this.upgradeIndustryType };
        }
        return;
      }

      // 取消按钮
      if (this.cancelBtn.contains && this.cancelBtn.contains(x, y)) {
        this.showUpgradeModal = false;
        return;
      }

      // 点击遮罩关闭（点击弹窗外部）
      // 弹窗区域
      const panelWidth = this.width - 80;
      const panelHeight = 200;
      const panelX = 40;
      const panelY = this.height / 2 - 100;
      const clickInPanel = x >= panelX && x <= panelX + panelWidth && y >= panelY && y <= panelY + panelHeight;
      if (!clickInPanel) {
        this.showUpgradeModal = false;
        return;
      }
    }

    // 升级按钮点击 - 打开弹窗
    for (const card of this.industryCards) {
      if (card.upgradeBtn.contains && card.upgradeBtn.contains(x, y) && card.upgradeBtn.enabled) {
        this.upgradeIndustryType = card.upgradeBtn.actionData.industryType;
        this.showUpgradeModal = true;
        return;
      }
    }

    return null;
  }
}
