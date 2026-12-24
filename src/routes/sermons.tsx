import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { PageHero } from "@/components/site/Chrome";
import { asRecord, sermonsFromContent, useSiteContent } from "@/content/site-content";

export const Route = createFileRoute("/sermons")({
  head: () => ({
    meta: [
      { title: "Sermons — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Watch and listen to recent messages and sermon series from The New Jerusalem Deliverance Ministry." },
      { property: "og:title", content: "Sermons — The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Messages of hope, truth and grace — watch or listen anytime." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sermons,
});

function Sermons() {
  const { content } = useSiteContent();
  const hero = asRecord(content["sermons-hero"]);
  const list = sermonsFromContent(content["sermons-list"]);
  const copy = asRecord(content["sermons-copy"]);
  const featuredSlug = asRecord(content["sermons-featured"])["slug"];
  const featured = list.find((x) => x.slug === featuredSlug) ?? list[0];
  const series = ["All", ...new Set(list.map((x) => x.s).filter(Boolean))];
  const [f, setF] = useState("All");
  const shown = list.filter((x) => f === "All" || x.s === f);
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />

      {/* Featured */}
      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <div className="grid items-center gap-12 md:grid-cols-12">
          <Reveal variant="clip" className="relative aspect-video md:col-span-8">
            <img src={featured?.img} alt="" loading="lazy" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Link to="/sermons/$slug" params={{ slug: featured?.slug ?? "" }} className="arch-full flex h-28 w-28 items-center justify-center bg-cream/90 font-display text-2xl italic text-ink backdrop-blur transition-transform duration-500 hover:scale-110">
                {copy["playLabel"]}
              </Link>
            </div>
          </Reveal>
          <div className="md:col-span-4">
            <p className="eyebrow text-clay">{copy["featuredLabel"]} · {featured?.s}</p>
            <h2 className="mt-4 font-display text-5xl leading-none">{featured?.t}</h2>
            <p className="mt-6 text-muted-foreground">{featured?.desc}</p>
            <p className="script mt-8 text-4xl text-clay">{featured?.sp}</p>
          </div>
        </div>
      </section>

      {/* Filter + masonry */}
      <section className="grain bg-ink pb-56 pt-40 text-cream slant-top">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-display text-5xl md:text-6xl"><em>{copy["archiveHeading"]}</em></h2>
            <div className="flex flex-wrap gap-2">
              {series.map((s) => (
                <button
                  key={s}
                  onClick={() => setF(s)}
                  className={`eyebrow rounded-full border px-5 py-2.5 transition-all duration-500 ${f === s ? "border-gold bg-gold text-ink" : "border-cream/25 text-cream/70 hover:border-gold"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-20 columns-1 gap-8 md:columns-2 lg:columns-3">
            {shown.map((x, n) => (
              <Reveal key={x.t} delay={(n % 3) * 120} className="mb-12 break-inside-avoid">
                <Link to="/sermons/$slug" params={{ slug: x.slug }} className="group block">
                  <div className={`relative ${x.ratio} overflow-hidden`}>
                    <img src={x.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                    <span className="absolute bottom-6 left-6 translate-y-4 font-display text-2xl italic opacity-0 transition-all duration-700 group-hover:translate-y-0 group-hover:opacity-100">
                      {copy["watchLabel"]} · {x.len}
                    </span>
                    <span className="eyebrow absolute right-0 top-0 bg-gold px-4 py-2 text-ink">{x.s}</span>
                  </div>
                  <p className="eyebrow mt-6 text-gold-soft">{x.d}</p>
                  <h3 className="mt-2 font-display text-4xl leading-tight transition-colors group-hover:text-gold">{x.t}</h3>
                  <p className="mt-1 text-cream/55">{x.sp}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
