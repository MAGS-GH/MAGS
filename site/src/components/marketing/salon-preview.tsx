"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

export function SalonPreview() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function stopMotion() {
      if (reduced.matches) clip?.pause();
    }
    // Load the short tour only once it comes into view. Replay is always manual.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clip.pause();
      else if (!reduced.matches && !clip.currentTime && !clip.ended) {
        void clip.play().catch(() => { /* Keep the poster and play control. */ });
      }
    }, { threshold: 0.3 });
    observer.observe(clip);
    reduced.addEventListener("change", stopMotion);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", stopMotion);
    };
  }, []);

  return (
    <div className="salon-preview">
      <video ref={video} muted playsInline preload="none" poster="/salon/salon.webp" src="/salon/preview.mp4"
        aria-label="Kameratur gennem demosalonen" onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
      {!failed && (
        <button type="button" aria-label={playing ? "Sæt rundvisning på pause" : "Afspil rundvisning"} onClick={() => {
          if (playing) video.current?.pause();
          else void video.current?.play().catch(() => setFailed(true));
        }}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
      )}
    </div>
  );
}
