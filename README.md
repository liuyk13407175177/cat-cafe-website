# 落樱成猫咖｜立体书网站

当前版本是基于 [Unfold](https://github.com/Dksie09/unfold) 改造的五房间 2.5D 水彩立体书。点击方形封面打开，使用箭头、键盘左右键或横向拖动换房；点击房间里的指定纸片查看内容占位。当前封面使用用户提供的“落樱成 / SAKURA CITY”标志。

五间房依次为：猫咪档案、菜单与价格、到店指引、活动、关于我们。只有猫咪房间在标题下显示“了解更多”，进入五只猫咪的卡片列表。真实猫咪身份、菜单价格、交通与经营资料、活动记录和评价尚未确认，页面中均为可替换占位。

## 本地运行

需要 Node.js 20 或更新版本。

    npm ci
    npm run dev

运行构建和站点打包检查：

    npm run build
    npm run test:sites

网站入口是 src/main.jsx，当前页面在 src/unfold/，房间构图与素材路径在 src/unfold/lib/roomsCafe.ts。当前页面素材位于 public/assets/。设计参考、五间房最终静态评审稿和素材说明见 [design/unfold-static/README.md](design/unfold-static/README.md)；原始规划交接见 [design/plan-handoff/00-从这里开始.md](design/plan-handoff/00-从这里开始.md)。

Unfold 来源代码依其 [MIT 许可](src/unfold/LICENSE) 保留许可文件。当前版本的资料内容与标志应用仍可继续按店铺确认结果修改。
