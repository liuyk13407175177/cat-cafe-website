import { useEffect } from "react";
import { CAT_PROFILES } from "@/lib/cats";

export default function CatProfiles({ view, onClose }: {
  view: string;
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

  if (!cat) return null;
  return (
    <div className="cat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cat-sheet" role="dialog" aria-modal="true" aria-label={cat.label + "档案"}>
        <button className="cat-close" type="button" aria-label="关闭猫咪档案" onClick={onClose}>×</button>
            <button className="cat-back" type="button" onClick={onClose}>← 返回房间</button>
            <div className="cat-detail">
              <div className="cat-portrait"><img src={`${import.meta.env.BASE_URL}${cat.asset}`} alt={cat.alt} /></div>
              <div className="cat-copy"><span className="cat-eyebrow">落樱成 · 猫咪档案</span><h2>{cat.label}</h2><p>这是一张视觉占位卡。真实名字、性格、喜好及相处注意事项，待店铺确认后补充。</p><dl><div><dt>名字</dt><dd>待补</dd></div><div><dt>性格</dt><dd>待补</dd></div><div><dt>喜欢</dt><dd>待补</dd></div><div><dt>相处提醒</dt><dd>待补</dd></div></dl></div>
            </div>
      </section>
    </div>
  );
}
