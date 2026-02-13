// 游戏入口文件
import { Game } from './src/main';

// 创建游戏实例
let game = null;

// 初始化游戏
function initGame() {
  game = new Game();
  game.init();

  // 监听页面显示/隐藏
  tt.onShow(() => {
    if (game) game.onResume();
  });

  tt.onHide(() => {
    if (game) game.onPause();
  });
}

// 页面加载完成后初始化
if (typeof document !== 'undefined' && document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
