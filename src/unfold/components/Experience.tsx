"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Book from "./Book";
import CatProfiles from "./CatProfiles";
import CatArchive from "./CatArchive";
import MenuDetails from "./MenuDetails";
import VisitDetails from "./VisitDetails";
import EventDetails from "./EventDetails";
import AboutDetails from "./AboutDetails";
import { CAT_PROFILES } from "@/lib/cats";
import { MENU_PIECES } from "@/lib/menu";
import { VISIT_PIECES } from "@/lib/visit";
import { EVENT_PIECES } from "@/lib/events";
import { HandArrow } from "./Hand";
import { N, logicalOf, physicalOf } from "@/lib/fold";
import { ROOMS } from "@/lib/roomsCafe";
import { book } from "@/lib/store";
import { buildTextures, type BookTextures } from "@/lib/textures";

const FONT = "Caveat";

export default function Experience() {
  const [tex, setTex] = useState<BookTextures | null>(null);
  const [room, setRoom] = useState(0); // logical index
  const [open, setOpen] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [captionRoom, setCaptionRoom] = useState<number | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [catView, setCatView] = useState<string | null>(null);
  const [menuView, setMenuView] = useState<string | null>(null);
  const [visitView, setVisitView] = useState<string | null>(null);
  const [eventView, setEventView] = useState<string | null>(null);
  const [aboutView, setAboutView] = useState(false);
  const drag = useRef({ x: 0, startX: 0, active: false });

  // Draw every surface once the handwriting font is ready.
  useEffect(() => {
    let alive = true;
    (async () => {
      const loadImage = (path: string) => new Promise<HTMLImageElement | null>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = `${import.meta.env.BASE_URL}${path}`;
      });
      const [cover, coverLogo] = await Promise.all([
        loadImage("assets/cat-cafe-cover-blank-v2.png"),
        loadImage("assets/cat-cafe-logo-reference-v1.jpg"),
      ]);
      const assets: Record<string, HTMLImageElement> = {};
      const paths = [...new Set(ROOMS.flatMap((item) => [item.leftDecal?.asset, item.rightDecal?.asset, ...item.popups.map((popup) => popup.asset)].filter((asset): asset is string => Boolean(asset))))];
      await Promise.all(paths.map((path) => new Promise<void>((resolve) => {
        const image = new Image();
        image.onload = () => { assets[path] = image; resolve(); };
        image.onerror = () => resolve();
        image.src = `${import.meta.env.BASE_URL}${path}`;
      })));
      try {
        await Promise.all([document.fonts.load(`700 64px ${FONT}`), document.fonts.load(`500 64px ${FONT}`)]);
      } catch {
        /* fall back to whatever cursive font is around */
      }
      if (alive) setTex(buildTextures(`${FONT}, cursive`, cover, coverLogo, assets));
    })();
    return () => {
      alive = false;
    };
  }, []);

  const goTo = useCallback((logical: number) => {
    const li = Math.max(0, Math.min(N - 1, logical));
    book.target = physicalOf(li);
    setRoom(li);
  }, []);

  const setBookOpen = useCallback((v: boolean) => {
    book.openTarget = v ? 1 : 0;
    setOpen(v);
  }, []);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (zooming || catView || menuView || visitView || eventView || aboutView) return;
      if (ev.key === "ArrowRight") {
        if (open) goTo(room + 1);
      } else if (ev.key === "ArrowLeft") {
        if (open) {
          if (room === 0) setBookOpen(false);
          else goTo(room - 1);
        }
      } else if (ev.key === "Escape") setBookOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, room, goTo, setBookOpen, zooming, catView, menuView, visitView, eventView, aboutView]);

  // Drag sideways to page through: content follows your finger.
  const onDown = (ev: React.PointerEvent) => {
    drag.current = { x: ev.clientX, startX: ev.clientX, active: true };
    (ev.target as HTMLElement).setPointerCapture?.(ev.pointerId);
    if (open) book.dragging = true;
  };
  const onMove = (ev: React.PointerEvent) => {
    if (!drag.current.active || !open) return;
    const dx = ev.clientX - drag.current.x;
    drag.current.x = ev.clientX;
    book.f = Math.max(0, Math.min(N - 1, book.f + dx / 170));
  };
  const onUp = (ev: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const moved = Math.abs(ev.clientX - drag.current.startX);
    if (!open) {
      if (moved < 6) setBookOpen(true);
      return;
    }
    book.dragging = false;
    goTo(logicalOf(Math.round(book.f)));
  };

  return (
    <main className={open ? "stage is-open" : "stage"} data-zooming={zooming}>
      <aside className="brand" inert={open}>
        <div className="brand-content">
          <div className="brand-cat">
            <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
              <filter id="cat-paper" colorInterpolationFilters="sRGB">
                <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 -4 0 0 3.85" />
              </filter>
            </svg>
            <img src={`${import.meta.env.BASE_URL}assets/sakura-cat.jpg`} alt="" />
          </div>
          <h1>SAKURA<br />CITY</h1>
          <div className="brand-name">落樱成 CATCAFE</div>
        </div>
        <a className="brand-social" href="https://xhslink.com/o/5wgliIMrUiZ" target="_blank" rel="noopener noreferrer">
          <img src={`${import.meta.env.BASE_URL}assets/xiaohongshu.png`} alt="落樱成小红书" />
        </a>
      </aside>
      <header className="topbar" aria-hidden="true" />
      <div ref={frame} aria-hidden="true" />

      <div className="canvas-wrap" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {tex && (
          <Canvas orthographic flat linear dpr={[1, 2]} camera={{ position: [0, 2, 10], zoom: 200, near: 0.1, far: 100 }} gl={{ alpha: true, antialias: true }}>
            <Book
              tex={tex}
              frame={frame}
              onZoomChange={setZooming}
              onCaptionChange={setCaptionRoom}
              onSpot={(li, spot) => {
                // move in on the spot, then open its close-up
                book.zoomTarget = 1;
                if (li === 0 && CAT_PROFILES.some((cat) => cat.id === spot)) {
                  setTimeout(() => setCatView(spot), 380);
                } else if (li === 1 && MENU_PIECES[spot]) {
                  setTimeout(() => setMenuView(spot), 380);
                } else if (li === 2 && VISIT_PIECES[spot]) {
                  setTimeout(() => setVisitView(spot), 380);
                } else if (li === 3 && EVENT_PIECES[spot]) {
                  setTimeout(() => setEventView(spot), 380);
                } else if (li === 4 && spot === "about-cafe") {
                  setTimeout(() => setAboutView(true), 380);
                } else {
                  book.zoomTarget = 0;
                }
              }}
            />
            <ContactShadows position={[0, -0.04, 0]} scale={5} resolution={512} far={1.4} blur={2.4} opacity={0.2} color="#a78267" frames={Infinity} />
          </Canvas>
        )}
        {!tex && <div className="loading">正在展开纸页…</div>}
      </div>

      <button
        className={`arrow arrow-left ${open ? "" : "is-off"} ${catView || menuView || visitView || eventView || aboutView ? "is-hidden" : ""}`}
        aria-label={room === 0 ? "合上书" : "上一间房"}
        onClick={() => (room === 0 ? setBookOpen(false) : goTo(room - 1))}
        disabled={!open}
      >
        <HandArrow flip />
      </button>
      <button
        className={`arrow arrow-right ${!open || room < N - 1 ? "" : "is-off"} ${catView || menuView || visitView || eventView || aboutView ? "is-hidden" : ""}`}
        aria-label={open ? "下一间房" : "打开书"}
        onClick={() => (open ? goTo(room + 1) : setBookOpen(true))}
        disabled={open && room === N - 1}
      >
        <HandArrow />
      </button>

      <footer className="caption">
        {ROOMS.map(({ name }, index) => {
          const visible = open && captionRoom === index && room === index;
          return (
            <div className="room-title" key={name} aria-hidden={!visible} inert={!visible}>
              <img className="room-name" src={`${import.meta.env.BASE_URL}assets/room-titles/${name}.png`} alt={name} />
              {index === 0 && (
                <button className="more-cats" type="button" disabled={zooming || !!catView} onClick={() => setCatView("list")}>
                  了解更多
                </button>
              )}
            </div>
          );
        })}
        {!open && <div className="room-mood">点击封面打开</div>}
      </footer>
      {catView === "list" && <CatArchive onClose={() => setCatView(null)} />}
      {catView && catView !== "list" && <CatProfiles view={catView} onClose={() => { setCatView(null); book.zoomTarget = 0; }} />}
      {menuView && <MenuDetails view={menuView} onClose={() => { setMenuView(null); book.zoomTarget = 0; }} />}
      {visitView && <VisitDetails view={visitView} onClose={() => { setVisitView(null); book.zoomTarget = 0; }} />}
      {eventView && <EventDetails view={eventView} onClose={() => { setEventView(null); book.zoomTarget = 0; }} />}
      {aboutView && <AboutDetails onClose={() => { setAboutView(false); book.zoomTarget = 0; }} />}
    </main>
  );
}
