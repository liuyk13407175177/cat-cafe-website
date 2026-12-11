import { useEffect } from "react";
import { CAT_PROFILES } from "@/lib/cats";

export default function CatProfiles({ view, onSelect, onClose }: {
  view: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const cat = CAT_PROFILES.find((item) => item.id === view);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="cat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cat-sheet" role="dialog" aria-modal="true" aria-label={cat ? cat.label + "档案" : "猫咪卡片档案"}>
        <button className="cat-close" type="button" aria-label="关闭猫咪档案" onClick={onClose}>×</button>
        {cat ? (
          <>
            <button className="cat-back" type="button" onClick={() => onSelect("list")}>← 全部猫咪</button>
            <div className="cat-detail">
              <div className="cat-portrait"><img src={`${import.meta.env.BASE_URL}${cat.asset}`} alt={cat.alt} /></div>
              <div className="cat-copy"><span className="cat-eyebrow">落樱成 · 猫咪档案</span><h2>{cat.label}</h2><p>这是一张视觉占位卡。真实名字、性格、喜好及相处注意事项，待店铺确认后补充。</p><dl><div><dt>名字</dt><dd>待补</dd></div><div><dt>性格</dt><dd>待补</dd></div><div><dt>喜欢</dt><dd>待补</dd></div><div><dt>相处提醒</dt><dd>待补</dd></div></dl></div>
            </div>
          </>
        ) : (
          <>
            <span className="cat-eyebrow">落樱成 · 猫咪档案</span><h2>认识五位小店长</h2><p className="cat-list-note">猫咪形象暂用水彩剪片，真实档案资料待店铺提供。</p>
            <div className="cat-card-grid">{CAT_PROFILES.map((item) => <button key={item.id} type="button" className="cat-card" onClick={() => onSelect(item.id)}><img src={`${import.meta.env.BASE_URL}${item.asset}`} alt="" /><span>{item.label}</span><small>查看档案 →</small></button>)}</div>
          </>
        )}
      </section>
    </div>
  );
}
