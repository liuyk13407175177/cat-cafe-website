export type EventPiece = {
  label: string;
  asset: string;
  alt: string;
  fields: string[];
};

/** The illustrated subjects show the room's mood; no actual event is implied. */
export const EVENT_PIECES: Record<string, EventPiece> = {
  "event-gallery": {
    label: "活动照片",
    asset: "assets/events/photo-gallery-v1.png",
    alt: "四张猫咖活动主题的水彩照片占位纸片",
    fields: ["活动名称与日期", "正式照片与来源", "活动过程"],
  },
  "event-desserts": {
    label: "活动甜品台",
    asset: "assets/events/dessert-table-v1.png",
    alt: "蛋糕、马卡龙与小点心摆放在木质长桌上的水彩纸片",
    fields: ["活动主题", "甜品与布置", "预约与费用"],
  },
};
