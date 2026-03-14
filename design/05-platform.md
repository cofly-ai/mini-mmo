# 5. 平台能力

## 5.1 排行榜

**功能**：
- 上报玩家战力成绩
- 获取好友排行榜（需开放能力支持）
- 本地排行榜数据存储

## 5.2 数据持久化

**存储方式**：tt.setStorageSync

**存储键值**：
| 键名 | 数据内容 |
|------|----------|
| wuxia_player_data | 玩家数据 |
| wuxia_inventory_data | 背包物品（装备） |
| wuxia_martial_arts_data | 已学会的武学 |
| wuxia_industry_data | 产业等级数据 |
| wuxia_industry_items_data | 产业升级道具 |
| wuxia_rank_data | 排行榜数据 |

**自动保存**：每10秒自动保存一次
