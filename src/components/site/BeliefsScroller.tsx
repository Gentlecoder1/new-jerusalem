import { useEffect, useRef } from "react";

type Belief = { title: string; text: string; image: string };

export function BeliefsScroller({ items, eyebrow, heading }: { items: Belief[]; eyebrow?: string | undefined; heading?: string | undefined }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !section.current || !track.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const t = track.current!;
        const distance = () => {
          const cards = t.children;
          const last = cards[cards.length - 1] as HTMLElement;
          // move until last card's center reaches screen center
          return last.offsetLeft + last.offsetWidth / 2 - window.innerWidth / 2;
        };
        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => "+=" + distance(),
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      }, section);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div>
    <section ref={section} className="relative flex h-screen flex-col justify-center overflow-hidden bg-background">
      <div className="mx-auto mb-10 w-full max-w-[1400px] px-6 md:px-12">
        <p className="eyebrow text-clay">{eyebrow}</p>
        <h2 className="mt-3 font-display text-5xl md:text-5xl">
          {heading}
        </h2>
      </div>
      <div
        ref={track}
        className="flex w-max gap-6 will-change-transform md:gap-10"
        style={{ paddingLeft: "calc(50vw - min(40vw, 210px))" }}
      >
        {items.map((b, n) => (
          <article
            key={b.title}
            className="group relative h-[60vh] w-[80vw] max-w-[420px] shrink-0 overflow-hidden bg-ink text-cream shadow-lift"
          >
            <img src={b.image} alt={b.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-110" />
            <div className="veil absolute inset-0" />
            <div className="relative flex h-full flex-col justify-between p-8 md:p-10">
              <span className="font-display text-2xl italic text-gold-soft">0{n + 1}</span>
              <div>
                <h3 className="font-display text-5xl md:text-5xl">{b.title}</h3>
                <p className="mt-4 max-w-xs text-cream/80">{b.text}</p>
              </div>
            </div>
          </article>
        ))}
        <div className="w-[10vw] shrink-0" />
      </div>
    </section>
    </div>
  );
}
