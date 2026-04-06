"use client";

import { useEffect, useState } from "react";

export function useInViewSection(ref) {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        console.log("🔥 calendar visible:", entry.isIntersecting);
        setIsInView(entry.isIntersecting);
      },
      {
        threshold: 0.2, // 👈 important
      }
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref]);

  return isInView;
}