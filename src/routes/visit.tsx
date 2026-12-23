import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { hero3 as hero3 } from "@/content/photos";
import { worship as worship } from "@/content/photos";
import { fellowship as fellowship } from "@/content/photos";
import { youth as youth } from "@/content/photos";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Chrome";
import { useChurchLocation } from "@/content/location";
import { normalizeGuests, submitVisitRequest } from "@/lib/requests";

export const Route = createFileRoute("/visit")({
  head: () => ({
    meta: [
      { title: "Plan a Visit — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "What to expect on your first Sunday at The New Jerusalem Deliverance Ministry in Upogo, Okene, Kogi State." },
      { property: "og:title", content: "Plan a Visit — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Service times, directions and what to expect on your first visit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Visit,
});

const expect = [
  ["Arrive", "Parking opens 30 minutes early. Our welcome team will meet you at the gate and walk you in.", worship],
  ["Worship", "About 90 minutes of songs, prayer and a message from the Bible. Come dressed however you're comfortable.", fellowship],
  ["Kids", "Safe, joyful classes for ages 0–12 during the 10:30 service, led by trained volunteers.", youth],
] as const;

function Visit() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const address = useChurchLocation();
  return (
    <>
      <PageHero image={hero3} eyebrow="Plan a visit" script="we saved you a seat" title="Your first Sunday" />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <Reveal><p className="eyebrow text-clay">What to expect</p></Reveal>
        <h2 className="mt-4 max-w-2xl font-display text-4xl md:text-5xl">No pressure, no performance — just a warm welcome.</h2>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {expect.map(([t, d, img], n) => (
            <Reveal key={t} delay={n * 120} className={n === 1 ? "md:mt-16" : ""}>
              <div className={`${n === 1 ? "aspect-[3/4]" : "aspect-[4/3]"} overflow-hidden`}>
                <img src={img} alt={t} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <p className="mt-6 font-display text-3xl italic">{t}</p>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="grain bg-ink py-28 text-cream">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 md:grid-cols-2 md:px-12">
          <div>
            <p className="eyebrow text-gold-soft">Find us</p>
            <h2 className="mt-4 font-display text-3xl md:text-4xl">{address}</h2>
            <div className="mt-10 space-y-6 text-cream/75">
              <p><span className="eyebrow block text-gold-soft">Sunday</span>Worship & Teachings · 8:00 & 10:30 AM</p>
              <p><span className="eyebrow block text-gold-soft">Wednesday</span>Bible Study & Prayers · 6:30 PM</p>
              <p><span className="eyebrow block text-gold-soft">Friday</span>Fellowship & Care · 6:00 PM</p>
            </div>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              setSending(true);
              setErr("");
              try {
                await submitVisitRequest({
                  name: String(f.get("name") ?? ""),
                  email: String(f.get("email") ?? ""),
                  guests: normalizeGuests(f.get("guests")),
                });
                setSent(true);
              } catch (error) {
                setErr(error instanceof Error ? error.message : "We could not save your visit. Please try again.");
              } finally {
                setSending(false);
              }
            }}
            className="space-y-6 border border-cream/15 p-8 md:p-12"
          >
            <p className="font-display text-3xl italic">Let us know you're coming</p>
            {sent ? (
              <p className="text-gold-soft">Thank you — we can't wait to meet you this Sunday.</p>
            ) : (
              <>
                {([["Your name", "name", "text"], ["Email", "email", "email"], ["Number of guests", "guests", "number"]] as const).map(([l, n, t]) => (
                  <label key={l} className="block">
                    <span className="eyebrow text-cream/60">{l}</span>
                    <input required name={n} type={t} min={t === "number" ? 1 : undefined} max={t === "number" ? 100 : undefined} className="mt-2 w-full border-b border-cream/30 bg-transparent py-2 outline-none focus:border-gold" />
                  </label>
                ))}
                {err && <p className="text-sm text-red-300">{err}</p>}
                <button disabled={sending} className="eyebrow rounded-full bg-gold px-8 py-4 text-ink transition-transform hover:scale-105 disabled:opacity-60">{sending ? "Saving…" : "Save my seat"}</button>
              </>
            )}
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-24 text-center md:px-12">
        <p className="text-muted-foreground">Have a question first?</p>
        <Link to="/about" className="eyebrow link-draw mt-4 inline-block pb-1">Get to know us</Link>
      </section>
    </>
  );
}
