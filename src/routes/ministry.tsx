import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, Marquee } from "@/components/site/Chrome";
import { Reveal } from "@/components/site/Reveal";
import { asList, asRecord, useSiteContent } from "@/content/site-content";

export const Route = createFileRoute("/ministry")({
  head: () => ({
    meta: [
      { title: "The Ministry — City of Truth | New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Founded and overseen by God Himself on November 3rd, 2016. Mission, doctrine, leaders, mighty acts, books, music and more." },
      { property: "og:title", content: "The Ministry — City of Truth" },
      { property: "og:description", content: "Our foundation is love: mission, doctrine, leaders, mighty acts, books and music." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ministry,
});

function Ministry() {
  const { content } = useSiteContent();
  const hero = asRecord(content["ministry-hero"]);
  const intro = asRecord(content["ministry-intro"]);
  const identityFacts = asList(content["ministry-identity"]).filter(
    (item) => !/^colou?rs?$/i.test((item["label"] ?? "").trim()),
  );
  const foundation = identityFacts.find((item) => /^foundation$/i.test((item["label"] ?? "").trim()));
  const greeting = identityFacts.find((item) => /^greetings?$/i.test((item["label"] ?? "").trim()));
  const identity =
    foundation && greeting
      ? identityFacts
          .filter((item) => item !== greeting)
          .map((item) =>
            item === foundation
              ? {
                  label: "Foundation & greeting",
                  value: [foundation["value"], greeting["value"]].filter(Boolean).join(" — "),
                }
              : item,
          )
      : identityFacts;
  const words = asList(content["ministry-words"]);
  const activities = asList(content["ministry-activities"]);
  const leaders = asList(content["ministry-leaders"]);
  const media = asList(content["ministry-media"]);
  const copy = asRecord(content["ministry-copy"]);
  const actions = asList(content["ministry-actions"]);
  const today = words.length ? words[new Date().getDate() % words.length]?.["quote"] : "";
  const mediaClasses = ["md:col-span-2 md:row-span-2", "", "md:row-span-2", ""];
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-clay">{intro["eyebrow"]}</p></Reveal>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">{intro["heading"]}</h2>
            <p className="mt-6 text-muted-foreground"><strong className="text-foreground">Mission:</strong> {intro["mission"]}</p>
            <p className="mt-4 text-muted-foreground"><strong className="text-foreground">Doctrine:</strong> {intro["doctrine"]}</p>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-border md:col-span-7">
            {identity.map((item, n) => (
              <Reveal key={`${item["label"]}-${n}`} delay={n * 60} className="bg-background p-6">
                <dt className="eyebrow text-muted-foreground">{item["label"]}</dt>
                <dd className="mt-2 font-display text-2xl">{item["value"]}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="grain bg-ink py-24 text-cream">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="eyebrow text-gold-soft">{copy["wordEyebrow"]}</p>
          <p className="mt-6 font-display text-3xl italic md:text-4xl">{today}</p>
          <Link to="/connect" search={{ reason: "Personal prayer request" }} className="eyebrow link-draw mt-10 inline-block pb-1 text-gold-soft">{copy["wordLink"]}</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <h2 className="font-display text-4xl md:text-5xl">{copy["activitiesHeading"]}</h2>
        <div className="mt-14 grid gap-4 md:grid-cols-4">
          {activities.map((item, n) => (
            <Reveal key={`${item["title"]}-${n}`} variant="clip" delay={n * 100} className={`group relative overflow-hidden ${n % 2 ? "aspect-[3/4] md:mt-16" : "aspect-[4/5]"}`}>
              <img src={item["image"]} alt={item["title"] ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
              <p className="absolute bottom-6 left-6 right-6 font-display text-2xl italic text-cream">{item["title"]}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Marquee words={(copy["marqueeWords"] ?? "").split(",").map((w) => w.trim()).filter(Boolean)} />

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <p className="eyebrow text-clay">{copy["leadersEyebrow"]}</p>
        <h2 className="mt-4 font-display text-4xl md:text-5xl">{copy["leadersHeading"]}</h2>
        <div className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
          {leaders.map((leader, n) => (
            <Reveal key={`${leader["role"]}-${n}`} delay={n * 100}>
              <div className="aspect-[4/5] overflow-hidden"><img src={leader["image"]} alt={leader["role"] ?? ""} loading="lazy" className="h-full w-full object-cover" /></div>
              <p className="eyebrow mt-4 text-gold">{leader["role"]}</p>
              <p className="font-display text-xl">{leader["name"]}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-muted-foreground">{copy["membersText"]}</p>
      </section>

      <section className="bg-secondary py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <h2 className="font-display text-4xl md:text-5xl">{copy["mediaHeading"]}</h2>
          <div className="mt-14 grid auto-rows-[240px] gap-4 md:grid-cols-4">
            {media.map((m, n) => (
              <Reveal key={`${m["title"]}-${n}`} variant="clip" delay={n * 100} className={`group relative overflow-hidden ${mediaClasses[n % mediaClasses.length]}`}>
                <img src={m["image"]} alt={m["title"] ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                {m["link"] && <a href={m["link"]} target="_blank" rel="noreferrer" aria-label={m["title"]} className="absolute inset-0 z-10" />}
                <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
                  <p className="font-display text-2xl italic">{m["title"]}</p>
                  <p className="mt-1 text-sm text-cream/75">{m["text"]}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-clay">{copy["involvedEyebrow"]}</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">{copy["involvedHeading"]}</h2>
            <p className="mt-6 text-muted-foreground">{copy["involvedText"]}</p>
            <img src={copy["involvedImage"]} alt="" loading="lazy" className="mt-10 hidden aspect-[3/4] w-full object-cover md:block" />
          </div>
          <div className="md:col-span-8">
            {actions.map((action, n) => (
              <Reveal key={`${action["label"]}-${n}`} delay={n * 60}>
                <Link to="/connect" search={{ reason: action["reason"] }} className="group flex items-baseline justify-between gap-6 border-b border-border py-7 transition-all duration-700 hover:pl-4">
                  <span className="font-display text-3xl transition-colors group-hover:text-clay md:text-4xl">{action["label"]}</span>
                  <span className={`eyebrow ${action["reason"]?.startsWith("Emergency") ? "text-gold" : "text-muted-foreground"}`}>{copy["connectLabel"]}</span>
                </Link>
              </Reveal>
            ))}
            <div className="mt-10 flex flex-wrap gap-6">
              <Link to="/giving" className="eyebrow rounded-full bg-ink px-8 py-4 text-cream">{copy["donationLabel"]}</Link>
              <Link to="/visit" className="eyebrow rounded-full border border-ink px-8 py-4">{copy["visitLabel"]}</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
