"use client";

import { useRef } from "react";

export default function NewsSlider({ children }) {
  const ref = useRef(null);
  const move = (dir) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth, behavior: "smooth" });

  const button =
    "absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-black/60 text-white text-2xl leading-none hover:bg-[#BB131A]";

  return (
    <div className="relative">
      <div ref={ref} className="flex gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]">
        {children}
      </div>
      <button type="button" aria-label="আগের খবর" onClick={() => move(-1)} className={`${button} left-0`}>
        ‹
      </button>
      <button type="button" aria-label="পরের খবর" onClick={() => move(1)} className={`${button} right-0`}>
        ›
      </button>
    </div>
  );
}