"use client";

import Lenis from "lenis";
import Link from "next/link";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./landing.module.css";

// Smooth scrolling for the marketing page. Off when the visitor prefers reduced motion.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, anchors: { offset: -72 } });
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}

const ease = [0.22, 1, 0.36, 1] as const;

// Fades and lifts its children in the first time they scroll into view (ScrollReveal does the watching).
// The content is in the page's HTML and stays visible if scripts never run.
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li";
}) {
  return (
    <Tag data-reveal className={className} style={delay ? ({ ["--d" as string]: `${delay}s` } as React.CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}

// A link button that leans a little towards the pointer
export function MagneticLink({
  href,
  children,
  variant = "primary",
  size = "md",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  size?: "md" | "sm";
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });
  const cls = `${s.btn} ${variant === "ghost" ? s.btnGhost : s.btnPrimary} ${size === "sm" ? s.btnSm : ""}`;
  const isAnchor = href.startsWith("#");
  const inner = <span className={s.btnLabel}>{children}</span>;
  return (
    <motion.span
      className={s.magnet}
      style={reduce ? undefined : { x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
    >
      {isAnchor ? (
        <a className={cls} href={href}>
          {inner}
        </a>
      ) : (
        <Link className={cls} href={href}>
          {inner}
        </Link>
      )}
    </motion.span>
  );
}

// Counts up to a number when it scrolls into view
export function CountUp({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.2, ease, onUpdate: setVal });
    return () => c.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}
