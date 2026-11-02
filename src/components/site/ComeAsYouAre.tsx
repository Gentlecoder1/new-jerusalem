import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import hero1 from "@/assets/hero-1.jpg";

export function ComeAsYouAre() {
  const wrap = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !wrap.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: wrap.current, start: "top top", end: "+=120%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        tl.fromTo(box.current, { width: "72%", height: "60%", borderRadius: 32 }, { width: "100%", height: "100%", borderRadius: 0, ease: "none" }, 0)
          .fromTo(img.current, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, ease: "none" }, 0)
          .fromTo(veil.current, { opacity: 0 }, { opacity: 1, ease: "none" }, 0.2);
      }, wrap);
      ScrollTrigger.refresh();
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <div>
    <section ref={wrap} className="flex h-screen items-center justify-center overflow-hidden bg-background">
      <div ref={box} className="relative flex h-[60%] w-[72%] items-center justify-center overflow-hidden rounded-[32px] bg-ink text-cream">
        <img ref={img} src={hero1} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0" />
        <div className="relative px-6 text-center">
          <div ref={veil} className="absolute -inset-x-6 -inset-y-10 -z-0 rounded-3xl bg-ink/55 opacity-0 backdrop-blur-md md:-inset-x-12" />
          <div className="relative">
            <p className="script text-4xl text-gold md:text-5xl">Come as you are</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl leading-tight md:text-5xl">
              There is a seat saved <em className="text-gold-gradient">for you</em> this Sunday.
            </h2>
            <Link to="/visit" className="eyebrow mt-8 inline-block rounded-full bg-gold px-8 py-4 text-ink transition-transform hover:scale-105">
              Plan a visit
            </Link>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
