"use client";

import { useEffect } from "react";

export function ScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>(".site-header");

    // Line under the top bar once the page has scrolled
    const onScroll = () => {
      header?.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Fade-in on scroll: skipped for "reduce motion" and old browsers,
    // so the content simply stays visible
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supported = "IntersectionObserver" in window;
    let observer: IntersectionObserver | undefined;

    if (!reduceMotion && supported) {
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(".reveal")
      );
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      observer = io;

      for (const el of targets) {
        // Anything already on screen stays visible, so nothing flashes
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        } else {
          io.observe(el);
        }
      }
      root.classList.add("reveal-ready");
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}