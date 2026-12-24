import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Chrome";
import { useChurchLocation } from "@/content/location";
import { normalizeGuests, submitVisitRequest } from "@/lib/requests";
import { asList, asRecord, useSiteContent } from "@/content/site-content";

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

function Visit() {
  const { content } = useSiteContent();
  const hero = asRecord(content["visit-hero"]);
  const expect = asList(content["visit-expect"]);
  const copy = asRecord(content["visit-copy"]);
  const gatherings = asList(content["home-gatherings"]);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const address = useChurchLocation();
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <Reveal><p className="eyebrow text-clay">{copy["expectEyebrow"]}</p></Reveal>
        <h2 className="mt-4 max-w-2xl font-display text-4xl md:text-5xl">{copy["expectHeading"]}</h2>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {expect.map((item, n) => (
            <Reveal key={`${item["title"]}-${n}`} delay={n * 120} className={n === 1 ? "md:mt-16" : ""}>
              <div className={`${n === 1 ? "aspect-[3/4]" : "aspect-[4/3]"} overflow-hidden`}>
                <img src={item["image"]} alt={item["title"] ?? ""} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <p className="mt-6 font-display text-3xl italic">{item["title"]}</p>
              <p className="mt-2 text-muted-foreground">{item["text"]}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="grain bg-ink py-28 text-cream">
        <div className="mx-auto grid max-w-[1400px] gap-16 px-6 md:grid-cols-2 md:px-12">
          <div>
            <p className="eyebrow text-gold-soft">{copy["findUs"]}</p>
            <h2 className="mt-4 font-display text-3xl md:text-4xl">{address}</h2>
            <div className="mt-10 space-y-6 text-cream/75">
              {gatherings.map((gathering, n) => (
                <p key={`${gathering["day"]}-${n}`}><span className="eyebrow block text-gold-soft">{gathering["day"]}</span>{gathering["name"]} · {gathering["time"]}</p>
              ))}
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
            <p className="font-display text-3xl italic">{copy["formHeading"]}</p>
            {sent ? (
              <p className="text-gold-soft">{copy["success"]}</p>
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
        <p className="text-muted-foreground">{copy["question"]}</p>
        <Link to="/about" className="eyebrow link-draw mt-4 inline-block pb-1">{copy["questionLink"]}</Link>
      </section>
    </>
  );
}
