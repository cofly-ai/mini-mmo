// UI Engine - 主入口文件

// 导出所有组件
export { BaseComponent } from './base.js';
export { Button } from './button.js';
export { TextBlock } from './textBlock.js';
export { TabView } from './tabView.js';
export { ListView } from './listView.js';
export { ProgressBar } from './progressBar.js';
export { ScrollView } from './scrollView.js';
export { HBox, VBox, Container } from './layout.js';
export { Image, Icon } from './image.js';
export { TreeView, TreeItem } from './treeView.js';
export { Panel, Modal, Dialog } from './panel.js';
export { TablePanel } from './tablePanel.js';
export { Sprite, SpriteAnimation } from './sprite.js';

// 导出事件系统
export { EventType, UIEvent, EventManager, EventEmitter } from './event.js';

// 导出动画系统
export { Easing, Tween, TweenManager } from './tween.js';

// 导出粒子系统
export { Particle, Emitter, ParticleSystem } from './particle.js';

// 版本信息
export const VERSION = '1.0.0';
export const ENGINE_NAME = 'WuXia UI Engine';

// 默认颜色主题
export const DEFAULT_THEME = {
  // 背景色
  bg: '#1a1a2e',
  bgLight: '#16213e',
  bgDark: '#0f0f1a',

  // 文字色
  text: '#ffffff',
  textSecondary: '#8892b0',

  // 强调色
  accent: '#e94560',
  accentLight: '#ff6b6b',

  // 功能色
  green: '#5fb344',
  gold: '#f59e0b',
  purple: '#a855f7',
  pink: '#ff69b4',

  // 属性色
  attack: '#e94560',
  defense: '#3b9dfe',
  dodge: '#5fb344',
  physique: '#00ffe1',
  crit: '#ffae00',
  critDamage: '#fff200',
  power: '#a855f7',
  coefficient: '#ff69b4',

  // 面板色
  panel: 'rgba(22, 33, 62, 0.95)',
  border: 'rgba(233, 69, 96, 0.3)'
};

// UIEngine 主类
export class UIEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width || 800;
    this.height = canvas.height || 600;

    // 根容器
    this.root = new Container({
      x: 0,
      y: 0,
      width: this.width,
      height: this.height,
      backgroundColor: options.backgroundColor || DEFAULT_THEME.bg
    });

    // 事件管理器
    this.eventManager = new EventManager();

    // 主题
    this.theme = { ...DEFAULT_THEME, ...options.theme };

    // 动画系统
    this.tweenManager = new TweenManager();
    this.particleSystem = new ParticleSystem();

    // 动画帧
    this.lastTime = 0;
    this.running = false;

    // 绑定事件
    this._bindEvents();
  }

  // 绑定Canvas事件
  _bindEvents() {
    // 点击事件
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleClick(x, y);
    });

    // 鼠标移动事件
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseMove(x, y);
    });

    // 鼠标按下事件
    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseDown(x, y);
    });

    // 鼠标释放事件
    this.canvas.addEventListener('mouseup', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._handleMouseUp(x, y);
    });

    // 鼠标离开事件
    this.canvas.addEventListener('mouseleave', () => {
      this._handleMouseLeave();
    });
  }

  // 处理点击
  _handleClick(x, y) {
    const result = this.root.handleClick(x, y);
    if (result) {
      this.eventManager.emit(EventType.CLICK, result);
    }
  }

  // 处理鼠标移动
  _handleMouseMove(x, y) {
    this.root.handleMouseMove(x, y);
  }

  // 处理鼠标按下
  _handleMouseDown(x, y) {
    const result = this.root.handleMouseDown(x, y);
    if (result) {
      this.eventManager.emit(EventType.MOUSEDOWN, result);
    }
  }

  // 处理鼠标释放
  _handleMouseUp(x, y) {
    const result = this.root.handleMouseUp(x, y);
    if (result) {
      this.eventManager.emit(EventType.MOUSEUP, result);
    }
  }

  // 处理鼠标离开
  _handleMouseLeave() {
    // 清除所有悬停状态
  }

  // 添加根容器子控件
  addChild(child) {
    this.root.addChild(child);
  }

  // 移除根容器子控件
  removeChild(child) {
    this.root.removeChild(child);
  }

  // 开始渲染循环
  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this._loop();
  }

  // 停止渲染循环
  stop() {
    this.running = false;
  }

  // 渲染循环
  _loop() {
    if (!this.running) return;

    const currentTime = performance.now();
    const dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // 更新
    this.update(dt);

    // 渲染
    this.render();

    // 请求下一帧
    requestAnimationFrame(() => this._loop());
  }

  // 更新
  update(dt) {
    const dtMs = dt * 1000;
    this.tweenManager.update(dtMs);
    this.particleSystem.update(dtMs);
    this.root.update(dt);
  }

  // 渲染
  render() {
    // 清空画布
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 渲染粒子
    this.particleSystem.render(this.ctx);

    // 渲染根容器
    this.root.render(this.ctx);
  }

  // 调整尺寸
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.root.setSize(width, height);
  }

  // 添加事件监听
  on(type, handler) {
    this.eventManager.on(type, handler);
  }

  // 移除事件监听
  off(type, handler) {
    this.eventManager.off(type, handler);
  }
}
