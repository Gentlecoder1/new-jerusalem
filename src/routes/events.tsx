import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, Marquee } from "@/components/site/Chrome";
import { asList, asRecord, useSiteContent } from "@/content/site-content";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events | The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Upcoming gatherings, retreats, youth nights and celebrations at The New Jerusalem Deliverance Ministry." },
      { property: "og:title", content: "Events | The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "There's always a reason to gather. See what's coming up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Events,
});

function dateParts(value: string) {
  const match = value.match(/([A-Za-z]{3,9})\s+(\d{1,2})(?:,\s*(\d{4}))?/);
  if (match) return { mon: match[1]!.slice(0, 3), day: match[2]!.padStart(2, "0"), year: match[3] ?? "" };
  const iso = value.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const date = new Date(`${value}T00:00:00`);
    return { mon: date.toLocaleString("en", { month: "short" }), day: iso[3]!, year: iso[1]! };
  }
  return { mon: "", day: value, year: "" };
}

function Events() {
  const { content } = useSiteContent();
  const hero = asRecord(content["events-hero"]);
  const events = asList(content["events-list"]);
  const copy = asRecord(content["events-copy"]);
  const featured = events[0];
  const featuredDate = dateParts(featured?.["date"] ?? "");
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />

      {/* Featured event, editorial stage */}
      <section className="grain relative overflow-hidden bg-ink py-24 text-cream md:py-32 lg:flex lg:h-svh lg:max-h-svh lg:items-center lg:py-10">
        <div className="mx-auto w-full max-w-[1400px] px-6 md:px-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-cream/15 pb-6 lg:pb-4">
            <p className="eyebrow text-gold-soft">{copy["featuredLabel"]}</p>
            <p className="eyebrow text-cream/45">{featured?.["date"]} · {copy["venueName"]}</p>
          </div>

          <div className="mt-14 grid gap-12 lg:mt-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <Reveal variant="clip" className="relative aspect-[4/5] sm:aspect-[3/2] lg:col-span-7 lg:aspect-auto lg:h-[calc(100svh-12rem)] lg:min-h-0">
              <img src={featured?.["image"]} alt={featured?.["title"] ?? ""} loading="lazy" className="h-full w-full object-cover" />
              <div className="absolute inset-0 veil" />
              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 border-t border-cream/25 pt-5">
                <p className="eyebrow text-cream/75">{featured?.["place"]}</p>
                <p className="font-display text-3xl italic text-gold-soft">{featured?.["time"]}</p>
              </div>
            </Reveal>

            <div className="lg:col-span-5 lg:pl-6">
              <Reveal>
                <div className="flex items-baseline gap-5">
                  <span className="font-display text-8xl leading-none text-gold-gradient md:text-9xl lg:text-7xl">{featuredDate.day}</span>
                  <span className="eyebrow leading-relaxed text-cream/60">{featuredDate.mon}<br />{featuredDate.year}</span>
                </div>
                <h2 className="mt-8 font-display text-5xl leading-[0.95] md:text-6xl lg:mt-5 lg:text-5xl">{featured?.["title"]}</h2>
                <p className="mt-6 max-w-md text-cream/70 lg:mt-4">{featured?.["text"]}</p>
              </Reveal>
              <Reveal delay={160}>
                <dl className="mt-10 grid gap-px border border-cream/15 bg-cream/15 sm:grid-cols-3 lg:mt-6">
                  {([["Date", featured?.["date"] ?? ""], ["Time", featured?.["time"] ?? ""], ["Place", featured?.["place"] ?? ""]] as const).map(([k, v]) => (
                    <div key={k} className="bg-ink px-5 py-4">
                      <dt className="eyebrow text-cream/45">{k}</dt>
                      <dd className="mt-2 font-display text-2xl">{v}</dd>
                    </div>
                  ))}
                </dl>
                {featured?.["link"] ? (
                  <a href={featured["link"]} target="_blank" rel="noreferrer" className="eyebrow mt-10 inline-block rounded-full bg-gold px-9 py-4 text-ink transition-transform duration-500 hover:scale-105 lg:mt-6">{copy["registerLabel"]}</a>
                ) : (
                  <span className="eyebrow mt-10 inline-block rounded-full bg-gold px-9 py-4 text-ink lg:mt-6">{copy["saveDateLabel"]}</span>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <Marquee words={(copy["marqueeWords"] ?? "").split(",").map((w) => w.trim()).filter(Boolean)} />

      {/* Ticket-style cards */}
      <section className="mx-auto max-w-[1400px] px-6 pb-56 pt-32 md:px-12">
        <h2 className="font-display text-5xl md:text-6xl">
          <Reveal variant="line">{copy["heading"]}</Reveal>
        </h2>
        <div className="mt-20 flex flex-col gap-10">
          {events.map((e, n) => { const parts = dateParts(e["date"] ?? ""); return (
            <Reveal key={`${e["title"]}-${n}`} delay={80}>
              <article className={`group grid h-[620px] grid-rows-[auto_minmax(0,1fr)_220px] overflow-hidden bg-card shadow-lift transition-transform duration-700 hover:-translate-y-2 md:h-[360px] md:grid-cols-[180px_minmax(0,1fr)_340px] md:grid-rows-1 ${n % 2 ? "md:ml-24" : "md:mr-24"}`}>
                <div className="flex flex-row items-baseline gap-3 border-b border-dashed border-border bg-ink p-8 text-cream md:flex-col md:items-start md:border-b-0 md:border-r-2">
                  <span className="font-display text-6xl leading-none text-gold">{parts.day}</span>
                  <span className="eyebrow">{parts.mon} {parts.year}</span>
                </div>
                <div className="min-h-0 overflow-hidden p-8 md:p-12">
                  <p className="eyebrow text-clay">{[e["place"], e["time"]].filter(Boolean).join(" · ")}</p>
                  <h3 className="mt-3 line-clamp-2 font-display text-4xl md:text-5xl">{e["title"]}</h3>
                  <p className="mt-4 line-clamp-3 max-w-md text-muted-foreground">{e["text"]}</p>
                  {e["link"] ? <a href={e["link"]} target="_blank" rel="noreferrer" className="eyebrow link-draw mt-8 inline-block pb-1">{copy["registerLabel"]}</a> : <span className="eyebrow mt-8 inline-block pb-1 text-muted-foreground">{copy["saveDateLabel"]}</span>}
                </div>
                <div className="relative h-full min-h-0 overflow-hidden">
                  <img src={e["image"]} alt={e["title"] ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                </div>
              </article>
            </Reveal>
          ); })}
        </div>
      </section>
    </>
  );
}
