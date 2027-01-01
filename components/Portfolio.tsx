"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, Maximize2, Plus, Minus } from "lucide-react";
import Image from "next/image";
import gallery from "@/data/home/gallery.json";
import Hero from "./Hero";

const pinned = [14, 2, 19];
const localPhotos = [
  [7, "Windmill at dusk"],
  [5, "Limestone cliffs above turquoise water"],
  [32, "Steam train crossing a bridge"],
  [17, "Autumn woodland"],
  [10, "Paraglider over the fields"],
  [37, "A windmill in the morning mist"],
] as const;
const galleryPhotos = gallery.map((src, i) => ({
  src,
  alt: "Aerial photograph " + (i + 1),
}));
const photos = [
  ...pinned.map((number) => galleryPhotos[number - 1]),
  ...localPhotos.map(([id, alt]) => ({ src: "/work/" + id + ".webp", alt })),
  ...galleryPhotos.filter(
    (_, i) => !pinned.includes(i + 1) && !localPhotos.some(([id]) => id === i + 5),
  ),
];
// The first tile spans both columns on mobile. Desktop rows cap at 1500px.
function previewSizes(index: number) {
  return `(max-width: 800px) ${index === 0 ? "90vw" : "45vw"}, (max-width: 1667px) 30vw, 486px`;
}

function ViewerPhoto({ index }: { index: number }) {
  const { src, alt } = photos[index];
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="viewer">
      {!loaded && (
        <Image
          src={src}
          alt=""
          fill
          sizes={previewSizes(index)}
          loading="eager"
        />
      )}
      <Image
        src={src}
        alt={alt}
        unoptimized
        width={0}
        height={0}
        loading="eager"
        style={{ opacity: loaded ? 1 : 0 }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

export default function Portfolio() {
  const video = useRef<HTMLVideoElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [expanded, expand] = useState(false),
    [current, select] = useState<number | null>(null);
  function move(dir: number) {
    select((i) =>
      i === null ? null : (i + dir + photos.length) % photos.length,
    );
  }
  useEffect(() => {
    const film = video.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.1 && !document.fullscreenElement)
          film.pause();
        else if (
          entry.intersectionRatio > 0.35 &&
          !started &&
          !reduced.matches
        ) {
          started = true;
          void film.play().catch(() => {});
        }
      },
      { threshold: [0, 0.1, 0.36] },
    );
    observer.observe(film);
    return () => observer.disconnect();
  }, []);
  function play() {
    const film = video.current!;
    film.scrollIntoView({ block: "center" });
    void film.play().catch(() => {});
  }
  return (
    <>
      <Hero play={play} />
      <section id="gallery" className="section">
        <div className="section-head">
          <h2>Selected work</h2>
        </div>
        <video
          ref={video}
          controls
          playsInline
          muted
          preload="none"
          poster="/film.jpg"
          aria-label="Silent aerial tour through the rooms and grounds of a country house"
          src="/hero-video.mp4"
        />
        <div className="caption">
          <span>Country house flythrough</span>
          <span>Property film · 00:44</span>
        </div>
        <div className="photos">
          {photos
            .slice(0, expanded ? photos.length : pinned.length)
            .map(({ src, alt }, i) => (
              <button
                key={src}
                onClick={() => {
                  select(i);
                  dialog.current?.showModal();
                }}
              >
                <Image
                  src={src}
                  alt={alt}
                  sizes={previewSizes(i)}
                  fill
                  loading="lazy"
                />
                <Maximize2 />
              </button>
            ))}
        </div>
        <button
          className="more"
          aria-expanded={expanded}
          onClick={() => {
            expand(!expanded);
            if (expanded) document.getElementById("gallery")?.scrollIntoView();
          }}
        >
          {expanded ? "Show less" : "View all photos"}{" "}
          {expanded ? <Minus /> : <Plus />}
        </button>
        <dialog
          ref={dialog}
          aria-label="Photo viewer"
          onClose={() => select(null)}
          onClick={(e) => {
            if (e.target instanceof Element && !e.target.closest("img, button")) {
              e.currentTarget.close();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}
        >
          <button
            aria-label="Close viewer"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {current !== null && <ViewerPhoto key={current} index={current} />}
          <div className="controls">
            <button aria-label="Previous" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            {current !== null && `${current + 1} / ${photos.length}`}
            <button aria-label="Next" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </dialog>
      </section>
    </>
  );
}
