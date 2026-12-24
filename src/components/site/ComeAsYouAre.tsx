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
    let media: { revert: () => void } | undefined;
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    let refreshFrame = 0;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !wrap.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const matchMedia = gsap.matchMedia();
      media = matchMedia;
      matchMedia.add("(prefers-reduced-motion: no-preference)", () => {
        const initialClip =
          window.innerWidth < 768
            ? "inset(12% 5% round 24px)"
            : "inset(20% 14% round 32px)";
        gsap.set(box.current, { clipPath: initialClip });
        gsap.set(img.current, { opacity: 0, scale: 1.12 });
        gsap.set(veil.current, { opacity: 0 });
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => `+=${Math.max(1, (wrap.current?.offsetHeight ?? window.innerHeight) - window.innerHeight)}`,
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: -10,
          },
        })
          .fromTo(
            box.current,
            { clipPath: initialClip },
            { clipPath: "inset(0% 0% round 0px)", duration: 1 },
            0,
          )
          .fromTo(img.current, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.9 }, 0.05)
          .fromTo(veil.current, { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0.1);
      });
      ScrollTrigger.refresh();
      // Earlier pinned sections and late font loading can move this shared banner.
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => { if (!cancelled) ScrollTrigger.refresh(); });
      });
      if (wrap.current.parentElement) observer.observe(wrap.current.parentElement);
      void document.fonts.ready.then(() => { if (!cancelled) ScrollTrigger.refresh(); });
    })();
    return () => { cancelled = true; observer?.disconnect(); cancelAnimationFrame(refreshFrame); media?.revert(); };
  }, [cta["image"]]);

  return (
    <div ref={wrap} className="visit-zoom-stage relative bg-background">
    <section className="sticky top-0 flex h-svh items-center justify-center overflow-hidden" aria-label="Come as you are">
      <div ref={box} className="visit-zoom-surface absolute inset-0 overflow-hidden bg-ink" aria-hidden="true">
        <img ref={img} src={cta["image"]} alt="" width={1920} height={1088} onLoad={() => window.dispatchEvent(new Event("resize"))} className="absolute inset-0 h-full w-full object-cover opacity-0" />
        <div ref={veil} className="absolute inset-0 bg-ink/55 opacity-0 backdrop-blur-sm" />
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
