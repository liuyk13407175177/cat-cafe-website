import { useEffect } from "react";
import { VISIT_FIELDS, VISIT_PIECES } from "@/lib/visit";

export default function VisitDetails({ view, onClose }: { view: string; onClose: () => void }) {
  const piece = VISIT_PIECES[view];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (view !== "all" && !piece) return null;

  return (
    <div className="cat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cat-sheet visit-sheet" role="dialog" aria-modal="true" aria-label={piece ? `${piece.label}到店信息` : "到店指引详情"}>
        <button className="cat-close" type="button" aria-label="关闭到店指引" onClick={onClose}>×</button>
        {piece ? (
          <div className="cat-detail">
            <div className="cat-portrait visit-portrait"><img src={`${import.meta.env.BASE_URL}${piece.asset}`} alt={piece.alt} /></div>
            <div className="cat-copy">
              <span className="cat-eyebrow">落樱成 · 到店指引</span>
              <h2>{piece.label}</h2>
              <p>这是到店路线的视觉占位。实际交通与店铺信息待确认。</p>
              <dl>{VISIT_FIELDS[piece.kind].map((field) => <div key={field}><dt>{field}</dt><dd>待确认</dd></div>)}</dl>
            </div>
          </div>
        ) : (
          <>
            <span className="cat-eyebrow">落樱成 · 到店指引</span>
            <h2>怎样到店</h2>
            <p className="cat-list-note">地铁与公交路线都通向店门。实际站点、出口、步行时间和地址待店铺确认。</p>
            <div className="visit-grid">
              <section className="visit-route-card metro"><h3>乘地铁</h3><dl>{VISIT_FIELDS.metro.map((field) => <div key={field}><dt>{field}</dt><dd>待确认</dd></div>)}</dl></section>
              <section className="visit-route-card bus"><h3>乘公交</h3><dl>{VISIT_FIELDS.bus.map((field) => <div key={field}><dt>{field}</dt><dd>待确认</dd></div>)}</dl></section>
            </div>
            <div className="visit-address"><strong>店铺地址</strong><span>待确认 · 后续补地图链接与地标照片</span></div>
          </>
        )}
      </section>
    </div>
  );
}
