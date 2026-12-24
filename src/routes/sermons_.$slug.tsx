import { createFileRoute, Link } from "@tanstack/react-router";
import { Facebook, Instagram, Youtube, Twitter } from "lucide-react";
import { asRecord, sermonsFromContent, useSiteContent } from "@/content/site-content";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/sermons_/$slug")({
  head: () => ({
    meta: [
      { title: "Sermon — The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Watch a message from The New Jerusalem Deliverance Ministry." },
      { property: "og:type", content: "video.other" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SermonPage,
});

function SermonPage() {
  const { slug } = Route.useParams();
  const { content, loaded } = useSiteContent();
  const copy = asRecord(content["sermons-copy"]);
  const sermons = sermonsFromContent(content["sermons-list"]);
  const s = sermons.find((x) => x.slug === slug);
  if (!s) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background">
        <p className="font-display text-3xl italic">{loaded ? "Sermon not found" : "Loading sermon…"}</p>
        <Link to="/sermons" className="eyebrow link-draw pb-1">{copy["backLabel"]}</Link>
      </div>
    );
  }
  const more = sermons.filter((x) => x.slug !== s.slug).slice(0, 3);
  const socials = [
    { label: "Facebook", href: s.socials.facebook, Icon: Facebook },
    { label: "Instagram", href: s.socials.instagram, Icon: Instagram },
    { label: "YouTube", href: s.socials.youtube, Icon: Youtube },
    { label: "X", href: s.socials.x, Icon: Twitter },
  ].filter((social) => social.href);
  return (
    <>
      <section className="grain bg-ink pb-24 pt-36 text-cream">
        <div className="mx-auto max-w-[1200px] px-6 md:px-12">
          <Link to="/sermons" className="eyebrow link-draw pb-1 text-gold-soft">← {copy["allSermons"]}</Link>
          <Reveal variant="clip" className="mt-8 aspect-video w-full overflow-hidden bg-ink shadow-lift">
            {s.video && /^https?:\/\//i.test(s.video) ? (
              <video src={s.video} poster={s.img} controls className="h-full w-full object-cover" />
            ) : s.video ? (
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${s.video}`}
                title={s.t}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <img src={s.img} alt={s.t} className="h-full w-full object-cover" />
            )}
          </Reveal>
          <div className="mt-12 grid gap-10 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="eyebrow text-gold-soft">{s.d} · Series “{s.s}” · {s.len}</p>
              <h1 className="mt-4 font-display text-4xl md:text-5xl">{s.t}</h1>
              <p className="mt-6 max-w-2xl text-cream/75">{s.desc}</p>
              <p className="script mt-6 text-3xl text-gold">{s.sp}</p>
            </div>
            <div className="md:col-span-4">
              <p className="eyebrow text-gold-soft">{copy["findMessage"]}</p>
              <div className="mt-4 flex gap-3">
                {socials.map(({ label, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/25 text-cream/80 transition-all duration-500 hover:border-gold hover:bg-gold hover:text-ink">
                    <Icon size={18} strokeWidth={1.5} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1200px] px-6 py-24 md:px-12">
        <p className="eyebrow text-clay">{copy["keepListening"]}</p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {more.map((x) => (
            <Link key={x.slug} to="/sermons/$slug" params={{ slug: x.slug }} className="group">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={x.img} alt={x.t} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
              </div>
              <p className="eyebrow mt-4 text-muted-foreground">{x.d}</p>
              <h3 className="mt-1 font-display text-2xl transition-colors group-hover:text-clay">{x.t}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
