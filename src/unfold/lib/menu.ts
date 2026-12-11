export type MenuPiece = {
  label: string;
  asset: string;
  alt: string;
  kind: "menu" | "space";
};

/** Click targets in the menu room; merchant information remains unconfirmed. */
export const MENU_PIECES: Record<string, MenuPiece> = {
  "coffee-bar": { label: "咖啡台", asset: "assets/menu/coffee-bar-v2-perspective.png", alt: "带绘制透视的木质咖啡台、咖啡机与甜品柜", kind: "space" },
  "menu-window": { label: "樱花窗", asset: "assets/cats/cherry-window-front-v1.png", alt: "窗外的樱花", kind: "space" },
  "round-table": { label: "圆桌", asset: "assets/menu/round-table-v2-no-tab.png", alt: "浅木色圆桌", kind: "space" },
  "stool-left": { label: "左侧木凳", asset: "assets/menu/stool-v2-no-tab.png", alt: "浅木色圆凳", kind: "space" },
  "stool-right": { label: "右侧木凳", asset: "assets/menu/stool-v2-no-tab.png", alt: "浅木色圆凳", kind: "space" },
  latte: { label: "咖啡", asset: "assets/menu/latte-v2-no-tab.png", alt: "一杯拉花咖啡", kind: "menu" },
  cake: { label: "甜品", asset: "assets/menu/cake-v2-no-tab.png", alt: "一块草莓奶油蛋糕", kind: "menu" },
};
