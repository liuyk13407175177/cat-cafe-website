import { useEffect } from "react";
import { EVENT_PIECES } from "@/lib/events";

export default function EventDetails({ view, onClose }: { view: string; onClose: () => void }) {
  const piece = EVENT_PIECES[view];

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
      <section className="cat-sheet visit-sheet" role="dialog" aria-modal="true" aria-label={`${piece.label}资料占位`}>
        <button className="cat-close" type="button" aria-label="关闭活动资料" onClick={onClose}>×</button>
        <div className="cat-detail">
          <div className="cat-portrait visit-portrait"><img src={`${import.meta.env.BASE_URL}${piece.asset}`} alt={piece.alt} /></div>
          <div className="cat-copy">
            <span className="cat-eyebrow">落樱成 · 活动</span>
            <h2>{piece.label}</h2>
            <p>水彩画面仅作主题占位。正式活动资料与照片待店铺确认。</p>
            <dl>{piece.fields.map((field) => <div key={field}><dt>{field}</dt><dd>待确认</dd></div>)}</dl>
          </div>
        </div>
      </section>
    </div>
  );
}
