import { createFileRoute } from "@tanstack/react-router";
import { LocationMap } from "@/components/site/LocationMap";
import { Reveal } from "@/components/site/Reveal";
import { PageHero, Marquee } from "@/components/site/Chrome";
import { BeliefsScroller } from "@/components/site/BeliefsScroller";
import { asList, asRecord, useSiteContent } from "@/content/site-content";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Our story, beliefs and the people who lead The New Jerusalem Deliverance Ministry in Upogo, Okene, Kogi State." },
      { property: "og:title", content: "About The New Jerusalem Deliverance Ministry" },
      { property: "og:description", content: "Faith, family and grace in Upogo, Okene, Kogi State." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  const { content } = useSiteContent();
  const hero = asRecord(content["about-hero"]);
  const story = asRecord(content["about-story"]);
  const timeline = asList(content["about-timeline"]);
  const beliefs = asList(content["about-beliefs"]);
  const testimonies = asList(content["home-testimonies"]);
  const team = asList(content["about-team"]);
  const copy = asRecord(content["about-copy"]);
  const lead = team[0];
  const others = team.slice(1);
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />

      <section className="mx-auto max-w-[1400px] px-6 py-32 md:px-12">
        <Reveal>
          <p className="max-w-5xl font-display text-4xl leading-snug md:text-5xl">{story["heading"]}</p>
          {story["body"] && <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">{story["body"]}</p>}
          {story["image"] && <Reveal variant="clip" className="mt-12 aspect-[16/9] overflow-hidden"><img src={story["image"]} alt="" loading="lazy" className="h-full w-full object-cover" /></Reveal>}
        </Reveal>
      </section>

      {/* Timeline with scattered imagery */}
      <section className="grain relative bg-ink py-40 text-cream slant-top slant-bottom">
        <div className="mx-auto grid max-w-[1400px] gap-20 px-6 md:grid-cols-2 md:px-12">
          <div className="relative hidden h-[900px] md:block">
            <Reveal variant="clip" className="absolute left-0 top-0 h-[520px] w-[60%]">
              <img src={timeline[0]?.["image"]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
            <Reveal variant="clip" delay={200} className="absolute bottom-0 right-0 aspect-[4/3] w-[70%]">
              <img src={timeline[1]?.["image"] ?? timeline[0]?.["image"]} alt="" loading="lazy" className="h-full w-full object-cover" />
            </Reveal>
          </div>
          <div>
            <p className="eyebrow text-gold-soft">{copy["journeyEyebrow"]}</p>
            {timeline.map((item, n) => (
              <Reveal key={`${item["year"]}-${n}`} delay={n * 120} className="border-b border-cream/15 py-10">
                <p className="font-display text-6xl italic text-gold-gradient">{item["year"]}</p>
                <p className="mt-2 max-w-sm text-lg text-cream/70">{item["text"]}</p>
                {item["image"] && <img src={item["image"]} alt="" loading="lazy" className="mt-6 aspect-[4/3] w-full max-w-md object-cover md:hidden" />}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Beliefs — pinned horizontal scroll */}
      <BeliefsScroller
        items={beliefs.map((item) => ({ title: item["title"] ?? "", text: item["text"] ?? "", image: item["image"] ?? "" }))} eyebrow={copy["beliefsEyebrow"]} heading={copy["beliefsHeading"]}
      />

      <Marquee words={(copy["marqueeWords"] ?? "").split(",").map((w) => w.trim()).filter(Boolean)} />

      {/* Testimonies */}
      <section className="bg-secondary py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <Reveal><p className="eyebrow text-clay">{copy["testimoniesEyebrow"]}</p></Reveal>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">{copy["testimoniesHeading"]}</h2>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {testimonies.map((item, n) => (
              <Reveal key={`${item["name"]}-${n}`} delay={n * 120} className={n === 1 ? "md:mt-12" : ""}>
                <figure className="flex h-full flex-col justify-between bg-card p-8 shadow-lift">
                  <blockquote className="font-display text-2xl italic leading-snug">“{item["quote"]}”</blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <img src={item["image"]} alt={item["name"] ?? ""} loading="lazy" className="h-14 w-14 rounded-full object-cover" />
                    <span><span className="block font-display text-xl">{item["name"]}</span><span className="eyebrow text-muted-foreground">{item["since"]}</span></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>


      {/* Leadership */}
      <section className="mx-auto max-w-[1400px] px-6 pb-32 pt-32 md:px-12">
        <div className="grid items-center gap-16 md:grid-cols-12">
          <Reveal variant="clip" className="md:col-span-5 aspect-[3/4]">
            <img src={lead?.["image"]} alt={lead?.["name"] ?? ""} loading="lazy" className="h-full w-full object-cover" />
          </Reveal>
          <div className="md:col-span-6 md:col-start-7">
            <p className="eyebrow text-clay">{lead?.["role"]}</p>
            <h2 className="mt-4 font-display text-5xl md:text-5xl">{lead?.["name"]}</h2>
            <Reveal delay={150}>
              <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
                {lead?.["bio"]}
              </p>
              <p className="script mt-10 text-5xl text-clay">{lead?.["name"]?.split(" ")[0]}</p>
            </Reveal>
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-6 pb-32 md:px-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((person, n) => (
              <Reveal key={`${person["name"]}-${n}`} delay={n * 100}>
                <div className="aspect-[4/5] overflow-hidden"><img src={person["image"]} alt={person["name"] ?? ""} loading="lazy" className="h-full w-full object-cover" /></div>
                <p className="eyebrow mt-4 text-clay">{person["role"]}</p>
                <p className="font-display text-2xl">{person["name"]}</p>
                {person["bio"] && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{person["bio"]}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}
      <LocationMap />
    </>
  );
}
