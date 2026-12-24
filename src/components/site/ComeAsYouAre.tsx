import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { asRecord, useSiteContent } from "@/content/site-content";
import { Button } from "@/components/ui/button";

export function ComeAsYouAre() {
  const { content } = useSiteContent();
  const cta = asRecord(content["cta"]);
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapEl = wrap.current;
    const boxEl = box.current;
    const imgEl = img.current;
    const veilEl = veil.current;
    if (!wrapEl || !boxEl || !imgEl || !veilEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
    const update = () => {
      frame = 0;
      if (reduced.matches) {
        boxEl.style.clipPath = "inset(0% 0% round 0px)";
        imgEl.style.opacity = "1";
        imgEl.style.transform = "scale(1)";
        veilEl.style.opacity = "1";
        return;
      }
      const rect = wrapEl.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      // Start revealing as the stage enters the viewport, then finish while
      // the sticky screen is held, before the stage scrolls away.
      const progress = clamp01(
        (window.innerHeight - rect.top) / (window.innerHeight + scrollable),
      );
      const mobile = window.innerWidth < 768;
      const insetY = (mobile ? 12 : 20) * (1 - progress);
      const insetX = (mobile ? 5 : 14) * (1 - progress);
      const radius = (mobile ? 24 : 32) * (1 - progress);
      boxEl.style.clipPath = `inset(${insetY}% ${insetX}% round ${radius}px)`;
      const imageProgress = clamp01((progress - 0.05) / 0.9);
      imgEl.style.opacity = String(imageProgress);
      imgEl.style.transform = `scale(${1.12 - 0.12 * imageProgress})`;
      veilEl.style.opacity = String(clamp01((progress - 0.1) / 0.7));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, [cta["image"]]);

  return (
    <div ref={wrap} className="visit-zoom-stage relative bg-background" style={{ height: "220svh" }}>
    <section className="sticky top-0 flex h-svh items-center justify-center overflow-hidden" style={{ position: "sticky", top: 0, height: "100svh" }} aria-label="Come as you are">
      <div ref={box} className="visit-zoom-surface absolute inset-0 overflow-hidden bg-ink" style={{ clipPath: "inset(20% 14% round 32px)" }} aria-hidden="true">
        <img ref={img} src={cta["image"]} alt="" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover opacity-0 will-change-transform" />
        <div ref={veil} className="absolute inset-0 bg-ink/55 opacity-0 will-change-[opacity]" />
      </div>
        <div className="relative mx-auto w-[82%] max-w-2xl px-4 text-center text-cream md:w-[64%] md:px-6">
          <div className="relative">
            <p className="script text-4xl text-gold md:text-5xl">{cta["script"]}</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl leading-tight md:text-5xl">{cta["heading"]}</h2>
            {cta["text"] && <p className="mx-auto mt-4 max-w-xl text-cream/75">{cta["text"]}</p>}
            <Button asChild className="eyebrow mt-8 h-auto rounded-full bg-gold px-8 py-4 text-ink hover:bg-gold-soft">
              <Link to="/visit">{cta["button"]}</Link>
            </Button>
          </div>
        </div>
    </section>
    </div>
  );
}
