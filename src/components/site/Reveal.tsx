import { useEffect, useRef, useState, type ElementType, type ReactNode, type CSSProperties } from "react";

export function useInView<T extends Element>(threshold = 0.18) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, visible };
}

type Props = {
  as?: ElementType;
  variant?: "up" | "clip" | "line";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Reveal({ as, variant = "up", delay = 0, className = "", style, children }: Props) {
  const { ref, visible } = useInView<HTMLElement>();
  const Tag: ElementType = as ?? (variant === "line" ? "span" : "div");
  const cls = variant === "clip" ? "reveal-clip" : variant === "line" ? "reveal-line" : "reveal";
  return (
    <Tag
      ref={ref}
      className={`${cls} ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {variant === "line" ? <span style={{ transitionDelay: `${delay}ms` }}>{children}</span> : children}
    </Tag>
  );
}

/** Subtle scroll parallax: translateY = (distance from viewport center) * speed */
export function Parallax({ speed = 0.15, className = "", children }: { speed?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.parentElement!.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [speed]);
  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
