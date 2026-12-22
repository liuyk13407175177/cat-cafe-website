import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { HandArrow } from "./Hand";
import "./CatArchive.css";

// Sample records for the photo sheet, separate from the five room cutouts.
const samples = [
  ["墨墨", "安静", "窗台", "先闻闻手"],
  ["芝麻", "沉稳", "发呆", "耐心陪伴"],
  ["奥利奥", "好奇", "探险", "陪我玩耍"],
  ["奶盖", "慢热", "晒太阳", "等我靠近"],
  ["豆包", "活泼", "追小球", "轻轻招手"],
  ["摩卡", "亲人", "靠着休息", "轻声说话"],
  ["橘子", "开朗", "逗猫棒", "摸摸下巴"],
  ["可可", "害羞", "纸箱", "给我空间"],
  ["云朵", "温柔", "午睡", "等我睡醒"],
];
const fan = [7, 0, 1, 2, 3, 4, 5, 6, 8];
type Mode = "closed" | "fan" | "preview" | "grid" | "detail";

function Portrait({ id }: { id: number }) {
  return <span className="archive-photo" style={{ backgroundPosition: `${id % 3 * 50}% ${Math.floor(id / 3) * 50}%` }} />;
}

function Identity({ id }: { id: number }) {
  const [name, personality, hobby, tip] = samples[id];
  return (
    <span className="identity">
      <span className="portrait-frame"><Portrait id={id} /></span>
      <span className="archive-mark" aria-hidden="true" />
      <span className="identity-copy">
        <strong>{name}</strong>
        <span><b>性格</b>{personality}</span>
        <span><b>喜欢</b>{hobby}</span>
        <span><b>相处</b>{tip}</span>
      </span>
    </span>
  );
}

function ArchiveCard({ id, label, onActivate, preview = false, enlarged = false }: {
  id: number;
  label: string;
  onActivate: (target: HTMLButtonElement) => void;
  preview?: boolean;
  enlarged?: boolean;
}) {
  const [photo, setPhoto] = useState(false);
  return (
    <div className={enlarged ? "expanded-id" : "archive-card"}>
      <button className="card-main" aria-label={label} onClick={event => onActivate(event.currentTarget)}>
        <span className="card-sides" data-photo={photo} data-preview={preview}>
          <span className="print-face"><Portrait id={id} /></span>
          <Identity id={id} />
        </span>
      </button>
      <button className="flip-card" aria-label={`${samples[id][0]}：${photo ? "翻回档案" : "翻到照片"}`}
        onClick={() => setPhoto(value => !value)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 10a8 8 0 0 1 14-3l2 3V4M20 10h-6M20 14a8 8 0 0 1-14 3l-2-3v6M4 14h6" />
        </svg>
        {photo ? "档案" : "翻面"}
      </button>
    </div>
  );
}

export default function CatArchive({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<Mode>("closed");
  const [first, setFirst] = useState(3);
  const [selected, setSelected] = useState(3);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<DOMRect | null>(null);
  const focusArea = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const browsing = mode === "grid" || mode === "detail";
  const focused = mode === "preview" || mode === "detail";

  useLayoutEffect(() => {
    const page = dialog.current!;
    page.showModal();
    return () => page.close();
  }, []);

  useLayoutEffect(() => {
    const card = focusArea.current?.querySelector<HTMLButtonElement>(".card-main");
    const start = origin.current;
    if (!card || !start) return;
    card.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = card.getBoundingClientRect();
    const faceWidth = mode === "preview" ? card.querySelector<HTMLElement>(".print-face")!.offsetWidth : end.width;
    const dx = start.left + start.width / 2 - end.left - end.width / 2;
    const dy = start.top + start.height / 2 - end.top - end.height / 2;
    card.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${start.width / faceWidth})` },
      { transform: "none" },
    ], { duration: 550, easing: "cubic-bezier(.2,.65,.22,1)" });
  }, [mode]);

  function back() {
    if (mode === "closed" || mode === "fan") onClose();
    else if (mode === "detail") setMode("grid");
    else setMode("fan");
  }

  function pick(id: number, target: HTMLElement) {
    origin.current = target.getBoundingClientRect();
    setSelected(id);
    if (!browsing) setFirst(id);
    setMode(browsing ? "detail" : "preview");
  }

  function showGrid() {
    setMode("grid");
    requestAnimationFrame(() => grid.current?.focus({ preventScroll: true }));
  }

  return (
    <dialog className="cat-archive" ref={dialog} aria-label="猫咪档案"
      onCancel={event => { event.preventDefault(); back(); }}
      onWheel={event => { if (mode === "preview" && event.deltaY > 0) showGrid(); }}>
      <header>
        <button onClick={back} className="archive-back" aria-label={mode === "detail" ? "返回卡片列表" : mode === "fan" || mode === "closed" ? "返回立体书" : "返回展开的文件夹"}>
          <HandArrow flip />
          <img src={`${import.meta.env.BASE_URL}assets/room-titles/返回.png`} alt="返回" />
        </button>
        <img src={`${import.meta.env.BASE_URL}assets/room-titles/猫咪档案.png`} alt="猫咪档案" />
      </header>
      <div className="archive-body">
        {!browsing && (
          <div className="photo-stack" data-open={mode !== "closed"} inert={focused}>
            {fan.map((id, index) => {
              const slot = index - 4;
              return (
                <button key={id} className="print" aria-label={samples[id][0]}
                  style={{ "--slot": slot, "--depth": Math.abs(slot), "--drop": slot * slot } as CSSProperties}
                  disabled={mode === "closed"} onClick={event => pick(id, event.currentTarget)}>
                  <Portrait id={id} />
                </button>
              );
            })}
            <button className="folder-flap" aria-label={mode === "closed" ? "打开文件夹" : "收起照片"}
              onClick={() => setMode(mode === "closed" ? "fan" : "closed")}>
              <img src={`${import.meta.env.BASE_URL}assets/cats/archive-folder.png`} alt="" />
            </button>
          </div>
        )}
        {browsing && (
          <div className="archive-grid" tabIndex={-1} ref={grid} inert={focused}>
            {[first, ...fan.filter(id => id !== first)].map((id, index) => (
              <div key={id} className="grid-entry" style={{ animationDelay: `${index * 55}ms` }}>
                <ArchiveCard id={id} label={`放大${samples[id][0]}的档案`} onActivate={target => pick(id, target)} />
              </div>
            ))}
          </div>
        )}
        {focused && (
          <div className="archive-focus" ref={focusArea} onClick={event => {
            if (event.target === event.currentTarget) mode === "preview" ? showGrid() : back();
          }}>
            <ArchiveCard id={selected} enlarged preview={mode === "preview"}
              label={mode === "preview" ? "浏览全部卡片" : "返回卡片列表"}
              onActivate={mode === "preview" ? showGrid : back} />
            {mode === "preview" && <button className="browse-ids" onClick={showGrid} aria-label="向下浏览全部卡片"><HandArrow /></button>}
          </div>
        )}
      </div>
    </dialog>
  );
}
