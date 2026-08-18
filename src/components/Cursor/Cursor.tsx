"use client";

import { ReactNode, useEffect, useRef } from "react";
import gsap from "gsap";

import styles from "./Cursor.module.scss";

const spring = { duration: 0.5, ease: "elastic.out(1, 0.6)" };

type Props = { children: ReactNode };

export function Cursor({ children }: Props) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 1, autoAlpha: 0 });

    const moveX = gsap.quickTo(el, "x", { ...spring });
    const moveY = gsap.quickTo(el, "y", { ...spring });

    let isGrowing = false;
    let hasEntered = false;

    const onMouseMove = (event: PointerEvent) => {
      // First movement: position instantly, then reveal
      if (!hasEntered) {
        hasEntered = true;
        gsap.set(el, { x: event.clientX, y: event.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 1.2 });
        return;
      }

      moveX(event.clientX);
      moveY(event.clientY);

      const target = event.target as HTMLElement;
      const shouldGrow = !!target.closest("a, [data-cursor-animate]");

      if (shouldGrow === isGrowing) return;

      isGrowing = shouldGrow;

      gsap.to(el, {
        scale: shouldGrow ? 2 : 1,
        rotation: shouldGrow ? 180 : 0,
        ...spring,
        duration: 0.8,
      });
    };

    window.addEventListener("pointermove", onMouseMove);
    return () => {
      window.removeEventListener("pointermove", onMouseMove);
    };
  }, []);

  return (
    <>
      <div ref={ref} className={styles.container} />
      {children}
    </>
  );
}
