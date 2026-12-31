"use client";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import Image from "next/image";

// Frames rendered from the credited Mini 5 Pro, orbiting from the camera to the tail.
// A fixed canvas keeps the camera centre stable across render resolutions.
function flight(
  section: HTMLElement,
  aircraft: HTMLDivElement,
  canvas: HTMLCanvasElement,
) {
  let ctx: CanvasRenderingContext2D | null = null;
  let model:
    | Awaited<ReturnType<typeof import("@/lib/aircraft").createAircraft>>
    | undefined;
  let started = false;
  const fallback = () => {
    if (disposed || ctx) return;
    model?.dispose();
    model = undefined;
    const plane = aircraft.querySelector<HTMLCanvasElement>(".fallback")!;
    ctx = plane.getContext("2d");
    delete aircraft.dataset.frame;
    if (ctx) {
      load(0);
      load(2);
      load(3);
      for (let i = 43; i <= 47; i++) load(i);
    }
  };
  async function start() {
    started = true;
    try {
      const { createAircraft } = await import("@/lib/aircraft");
      if (disposed) return;
      const aircraft3D = await createAircraft(canvas);
      if (disposed || ctx) aircraft3D.dispose();
      else model = aircraft3D;
    } catch {
      fallback();
    }
  }
  canvas.addEventListener("webglcontextlost", fallback);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const frames: HTMLImageElement[] = [];
  let visible = false,
    frameId = 0,
    scroll = 0,
    goal = 0,
    dx = 0,
    dy = 0,
    x = 0,
    y = 0,
    last = 0,
    shown = -1,
    disposed = false;
  function load(index: number) {
    if (disposed || index > 47) return;
    const img = new window.Image();
    frames[index] = img;
    if (index < 40)
      img.onload = img.onerror = () => load(index === 0 ? 1 : index + 3);
    img.src = "/flight/" + index + ".webp";
  }
  function syncScroll() {
    const { top, height } = section.getBoundingClientRect();
    goal = Math.min(1, Math.max(0, -top / Math.max(1, height * 0.39)));
  }
  function point(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    dx = event.clientX / innerWidth - 0.5;
    dy = event.clientY / innerHeight - 0.5;
  }
  function draw(index: number) {
    if (index === shown) return;
    // Use the closest decoded frame during a fast scroll on a slow connection.
    let i = index;
    while (i >= 0 && !frames[i]?.naturalWidth) i--;
    if (i < 0 || i === shown) return;
    shown = i;
    const w = ctx!.canvas.width,
      h = ctx!.canvas.height;
    ctx!.clearRect(0, 0, w, h);
    ctx!.drawImage(frames[i], 0, 0, w, h);
    aircraft.dataset.frame = String(i);
  }
  function tick(t: number) {
    const dt = Math.min(64, t - last);
    last = t;
    const response = 1 - Math.exp(-dt / 75);
    scroll += (goal - scroll) * response;
    x += (dx - x) * response;
    y += (dy - y) * response;
    const s = scroll,
      bank = Math.sin(Math.PI * s);
    const tilt = bank * -15 + (1 - s) * (x * 3 + Math.sin(t * 0.0012) * 0.9);
    const scale = 1 - 0.98 * s ** 1.48;
    const left =
      (1 - s) * (x * 3 + Math.sin(t * 0.001) * 0.8) - 14 * s + 11 * bank;
    const top =
      (1 - s) * (y * 4 + Math.sin(t * 0.0018) * 1.9) + s * 46 - 13 * bank;
    aircraft.style.transform =
      "translate(" +
      left +
      "%," +
      top +
      "%) rotate(" +
      tilt +
      "deg) scale(" +
      scale +
      ")";
    aircraft.style.opacity = String(Math.min(1, (1 - s) * 9));
    const turn = Math.min(1, s * 1.2);
    if (model && s < 0.999) {
      model.frame(t, turn, x, y);
      aircraft.dataset.frame = "live";
    } else if (ctx) {
      // Five additional frames animate all four rotors while hovering.
      const hover = Math.floor(t / 40) % 6;
      const index = Math.round(turn * 42);
      draw(
        index || (hover && frames[42 + hover]?.naturalWidth ? 42 + hover : 0),
      );
    }
    frameId = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frameId);
    if (reduced.matches) {
      aircraft.removeAttribute("style");
      delete aircraft.dataset.frame;
      shown = -1;
      return;
    }
    if (!visible || document.hidden) return;
    if (!started) void start();
    syncScroll();
    scroll = goal;
    frameId = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(section);
  window.addEventListener("scroll", syncScroll, { passive: true });
  window.addEventListener("resize", syncScroll);
  window.addEventListener("pointermove", point);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  return () => {
    disposed = true;
    canvas.removeEventListener("webglcontextlost", fallback);
    model?.dispose();
    observer.disconnect();
    cancelAnimationFrame(frameId);
    window.removeEventListener("scroll", syncScroll);
    window.removeEventListener("resize", syncScroll);
    window.removeEventListener("pointermove", point);
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", sync);
  };
}
export default function Hero({ play }: { play: () => void }) {
  const section = useRef<HTMLElement>(null),
    aircraft = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(
    () => flight(section.current!, aircraft.current!, canvas.current!),
    [],
  );
  return (
    <section className="hero" ref={section} id="home">
      <div className="horizon">
        <div className="hero-content">
          <div className="aircraft" ref={aircraft} aria-hidden="true">
            <Image
              src="/flight/0.webp"
              width={1280}
              height={800}
              priority
              alt=""
              unoptimized
            />
            <canvas className="fallback" width={960} height={600} />
            <canvas className="live" ref={canvas} width={1280} height={800} />
          </div>
          <div className="pitch">
            <h1>
              GET SEEN FROM
              <br />A NEW ANGLE<span>.</span>
            </h1>
            <p>
              Drone photography and film for businesses, places and people
              across Norfolk and East Anglia.
            </p>
            <div className="hero-actions">
              <a href="#quote" className="cta">
                Request a quote <ArrowUpRight />
              </a>
              <button type="button" onClick={play}>
                <span className="circle">
                  <Play fill="currentColor" size={16} />
                </span>
                Watch film
              </button>
            </div>
          </div>
        </div>
        <a
          href="#gallery"
          className="circle explore"
          aria-label="Scroll to selected work"
        >
          <ArrowDown />
        </a>
      </div>
    </section>
  );
}
