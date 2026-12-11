import { useEffect } from "react";
import { MENU_PIECES } from "@/lib/menu";

export default function MenuDetails({ view, onClose }: { view: string; onClose: () => void }) {
  const piece = MENU_PIECES[view];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!piece) return null;
  return (
    <div className="cat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cat-sheet menu-sheet" role="dialog" aria-modal="true" aria-label={`${piece.label}详情`}>
        <button className="cat-close" type="button" aria-label="关闭菜单详情" onClick={onClose}>×</button>
        <div className="cat-detail">
          <div className="cat-portrait menu-portrait"><img src={`${import.meta.env.BASE_URL}${piece.asset}`} alt={piece.alt} /></div>
          <div className="cat-copy">
            <span className="cat-eyebrow">落樱成 · 菜单与价格</span>
            <h2>{piece.label}</h2>
            <p>{piece.kind === "menu" ? "这是菜单画面的视觉占位。正式品项、规格与价格待店铺确认。" : "这是店内空间的视觉占位。正式介绍待店铺确认。"}</p>
            <dl>
              {piece.kind === "menu" ? <>
                <div><dt>品项</dt><dd>待补</dd></div>
                <div><dt>规格</dt><dd>待补</dd></div>
                <div><dt>价格</dt><dd>待补</dd></div>
              </> : <div><dt>说明</dt><dd>待补</dd></div>}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
