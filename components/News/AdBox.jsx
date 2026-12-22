
"use client";

import { useEffect, useState } from "react";
import { base_api_url } from "@/config/config";

const API = base_api_url.replace(/\/+$/, "");

export default function AdBox({ position, className = "" }) {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAd() {
      try {
        setLoading(true);
        setAd(null);

        const res = await fetch(`${API}/api/ads`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`API Error: ${res.status}`);
        }

        const data = await res.json();

        const ads = Array.isArray(data)
          ? data
          : data?.ads || data?.data?.ads || data?.data || [];

        const found = ads.find(
          (item) =>
            item.position?.toLowerCase() === position?.toLowerCase() &&
            item.image &&
            item.isActive !== false
        );

        if (!controller.signal.aborted) {
          setAd(found || null);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Advertisement Error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAd();

    return () => controller.abort();
  }, [position]);

  const imageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) return image;

    return `${API}/${image.replace(/^\/+/, "")}`;
  };

  if (loading || !ad) {
    return (
      <div
        className={`flex items-center justify-center border border-gray-300 text-xs text-gray-400 ${className}`}
      >
        {loading ? "বিজ্ঞাপন" : "বিজ্ঞাপন"}
      </div>
    );
  }

  const image = (
    <img
      src={imageUrl(ad.image)}
      alt={ad.title || "Advertisement"}
      className="h-full w-full object-cover"
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      {ad.link ? (
        <a
          href={ad.link}
          target="_blank"
          rel="noopener noreferrer"
          className="block h-full w-full"
        >
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
}
