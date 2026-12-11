import { useEffect } from "react";

const fields = ["品牌故事", "店铺空间与照片", "营业信息", "顾客评价与来源", "官方联系渠道"];

export default function AboutDetails({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="cat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cat-sheet visit-sheet" role="dialog" aria-modal="true" aria-label="关于我们资料占位">
        <button className="cat-close" type="button" aria-label="关闭关于我们" onClick={onClose}>×</button>
        <div className="cat-detail">
          <div className="cat-portrait visit-portrait"><img src={`${import.meta.env.BASE_URL}assets/about/cafe-storefront-v1.png`} alt="樱花树旁的水彩咖啡小屋纸片" /></div>
          <div className="cat-copy">
            <span className="cat-eyebrow">落樱成 · 关于我们</span>
            <h2>关于我们</h2>
            <p>小屋画面用于展示空间气氛。品牌资料、真实照片与营业信息等待店铺确认。</p>
            <dl>{fields.map((field) => <div key={field}><dt>{field}</dt><dd>待确认</dd></div>)}</dl>
          </div>
        </div>
      </section>
    </div>
  );
}
