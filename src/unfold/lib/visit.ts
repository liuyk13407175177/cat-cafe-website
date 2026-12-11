export type VisitPiece = {
  label: string;
  asset: string;
  alt: string;
  kind: "metro" | "bus" | "door";
};

/** Transit and shop facts remain placeholders until the merchant confirms them. */
export const VISIT_PIECES: Record<string, VisitPiece> = {
  "visit-metro": { label: "地铁入口", asset: "assets/visit/metro-entrance-v1.png", alt: "带绿色标志的水彩地铁入口纸片", kind: "metro" },
  "visit-door": { label: "猫咖店门", asset: "assets/visit/cafe-door-v1.png", alt: "粉色雨篷下的猫咖店门纸片", kind: "door" },
  "visit-bus-stop": { label: "公交站", asset: "assets/visit/bus-stop-v1.png", alt: "粉色雨篷与长椅的公交站纸片", kind: "bus" },
  "visit-bus": { label: "小公交车", asset: "assets/visit/minibus-v1.png", alt: "奶油色与樱花粉色的小公交车纸片", kind: "bus" },
};

export const VISIT_FIELDS: Record<VisitPiece["kind"], string[]> = {
  metro: ["线路与站点", "出站口", "步行路线与时间"],
  bus: ["线路与下车站", "下车后的步行路线", "步行时间"],
  door: ["店铺地址", "地图链接", "到店地标照片"],
};
