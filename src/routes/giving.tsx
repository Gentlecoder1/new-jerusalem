import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { candle as candle } from "@/content/photos";
import { hero3 as hero3 } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Chrome";

export const Route = createFileRoute("/giving")({
  head: () => ({
    meta: [
      { title: "Giving — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Give generously to the mission of The New Jerusalem Deliverance Ministry — tithes, offerings and outreach." },
      { property: "og:title", content: "Giving — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Your generosity fuels hope across our city." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Giving,
});

const amounts = [5000, 10000, 25000, 50000];
const funds = ["Tithe & Offering", "City Outreach", "Building Fund", "Missions"];

function Giving() {
  const [amt, setAmt] = useState(10000);
  const [fund, setFund] = useState(funds[0]);
  const [freq, setFreq] = useState("Once");
  return (
    <>
      <PageHero image={candle} eyebrow="Giving" script="cheerful hearts" title="Generosity changes everything" />

      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <div className="grid gap-20 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-clay">Why we give</p></Reveal>
            <h2 className="mt-6 font-display text-5xl leading-[0.95] md:text-5xl">
              <Reveal variant="line">Not because</Reveal>
              <Reveal variant="line" delay={120}>we have to —</Reveal>
              <Reveal variant="line" delay={240}><em className="text-clay">because we get to.</em></Reveal>
            </h2>
            <Reveal delay={300}>
              <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
                Every gift feeds families, mentors young people, supports missionaries and keeps our doors open to anyone who needs a place to belong.
              </p>
              <p className="mt-10 font-display text-2xl italic">“Each of you should give what you have decided in your heart to give.” <span className="eyebrow not-italic text-clay">2 Cor 9:7</span></p>
            </Reveal>
          </div>

          {/* Giving form */}
          <Reveal delay={200} className="md:col-span-7">
            <div className="grain relative bg-ink p-8 text-cream shadow-lift md:p-14">
              <p className="script text-5xl text-gold">Give online</p>
              <div className="mt-10 grid grid-cols-3 border border-cream/20">
                {["Once", "Weekly", "Monthly"].map((f) => (
                  <button key={f} onClick={() => setFreq(f)} className={`eyebrow py-4 transition-colors duration-500 ${freq === f ? "bg-gold text-ink" : "text-cream/70 hover:text-cream"}`}>{f}</button>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                {amounts.map((a) => (
                  <button key={a} onClick={() => setAmt(a)} className={`border py-6 font-display text-3xl transition-all duration-500 ${amt === a ? "border-gold text-gold" : "border-cream/20 hover:border-cream/50"}`}>
                    ₦{(a / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
              <label className="mt-8 block">
                <span className="eyebrow text-cream/60">Custom amount</span>
                <input type="number" value={amt} onChange={(e) => setAmt(Number(e.target.value))} className="mt-3 w-full border-b border-cream/30 bg-transparent pb-3 font-display text-5xl outline-none focus:border-gold" />
              </label>
              <div className="mt-10">
                <span className="eyebrow text-cream/60">Direct my gift to</span>
                <div className="mt-4 flex flex-wrap gap-2">
                  {funds.map((f) => (
                    <button key={f} onClick={() => setFund(f)} className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-500 ${fund === f ? "border-gold bg-gold/15 text-gold-soft" : "border-cream/20 text-cream/70"}`}>{f}</button>
                  ))}
                </div>
              </div>
              <button className="eyebrow mt-12 w-full rounded-full bg-gold py-5 text-ink transition-transform duration-500 hover:scale-[1.02]">
                Give ₦{amt.toLocaleString()} {freq !== "Once" ? freq.toLowerCase() : ""}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Impact — bento grid */}
      <section className="bg-secondary pb-40 pt-32">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <Reveal>
            <h2 className="font-display text-5xl md:text-6xl">This year, <em className="text-clay">together</em></h2>
          </Reveal>
          <div className="mt-20 grid auto-rows-[200px] grid-cols-2 gap-4 md:grid-cols-4">
            <Reveal variant="clip" className="col-span-2 row-span-2 overflow-hidden">
              <img src={hero3} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal className="flex flex-col justify-end bg-ink p-8 text-cream">
              <p className="font-display text-5xl text-gold">12,400</p>
              <p className="mt-2 text-cream/70">meals shared</p>
            </Reveal>
            <Reveal variant="clip" delay={150} className="row-span-2 overflow-hidden">
              <img src={baptism} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal delay={100} className="flex flex-col justify-end bg-gold p-8 text-ink">
              <p className="font-display text-5xl">214</p>
              <p className="mt-2">new lives baptised</p>
            </Reveal>
            <Reveal variant="clip" delay={200} className="col-span-2 overflow-hidden md:col-span-3">
              <img src={youth} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal delay={150} className="col-span-2 flex flex-col justify-end border border-border p-8 md:col-span-1">
              <p className="font-display text-5xl text-clay">860</p>
              <p className="mt-2 text-muted-foreground">young people mentored</p>
            </Reveal>
          </div>
          <Reveal className="mx-auto mt-32 max-w-3xl border-t border-border pt-12 text-center">
            <p className="eyebrow text-clay">Other ways to give</p>
            <p className="mt-6 font-display text-3xl leading-snug">
              Bank transfer to <em>The New Jerusalem Deliverance Ministry</em> · GTBank 0123456789 — or give in person any Sunday.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
