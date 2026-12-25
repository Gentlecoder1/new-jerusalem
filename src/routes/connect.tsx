import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { PageHero } from "@/components/site/Chrome";
import { Reveal } from "@/components/site/Reveal";
import { REASONS } from "@/content/ministry";
import { submitMinistryRequest } from "@/lib/requests";
import { asRecord, useSiteContent, withoutEmDashes } from "@/content/site-content";

export const Route = createFileRoute("/connect")({
  validateSearch: (s: Record<string, unknown>): { reason?: string | undefined } => ({ reason: typeof s["reason"] === "string" ? s["reason"] : undefined }),
  head: () => ({
    meta: [
      { title: "Connect | The New Jerusalem Deliverance Ministry" },
      { name: "description", content: "Request baptism, counselling, prayer, a minister's visit or an appointment with The New Jerusalem Deliverance Ministry." },
      { property: "og:title", content: "Connect with the City of Truth" },
      { property: "og:description", content: "Baptism, counselling, prayer, visitation, appointments and emergency help, one form." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Connect,
});

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().max(30),
  reason: z.enum(REASONS),
  message: z.string().trim().max(2000),
});

function Connect() {
  const { content } = useSiteContent();
  const hero = asRecord(content["connect-hero"]);
  const intro = asRecord(content["connect-intro"]);
  const copy = asRecord(content["connect-copy"]);
  const { reason } = Route.useSearch();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const initial = REASONS.find((r) => r === reason) ?? REASONS[0];
  const field = "w-full border-b border-border bg-transparent py-3 outline-none focus:border-clay";
  return (
    <>
      <PageHero image={hero["image"] ?? ""} eyebrow={hero["eyebrow"] ?? ""} script={hero["script"] ?? ""} title={hero["title"] ?? ""} />
      <section className="mx-auto grid max-w-[1400px] gap-16 px-6 py-28 md:grid-cols-12 md:px-12">
        <div className="md:col-span-5">
          <Reveal><p className="eyebrow text-clay">{intro["eyebrow"]}</p></Reveal>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">{intro["heading"]}</h2>
          <p className="mt-6 text-muted-foreground">{intro["body"]}</p>
          <p className="mt-8 font-display text-2xl italic text-gold">{intro["script"]}</p>
        </div>
        <form
          className="space-y-6 md:col-span-7"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
            if (!r.success) { setErr(r.error.issues[0]?.message ?? "Please check the form"); return; }
            setSending(true);
            setErr("");
            try {
              await submitMinistryRequest({ ...r.data, source: "website" });
              setSent(true);
            } catch (error) {
              setErr(error instanceof Error ? error.message : "We could not send your request. Please try again.");
            } finally {
              setSending(false);
            }
          }}
        >
          {sent ? (
            <p className="font-display text-3xl italic text-clay">{copy["success"]}</p>
          ) : (
            <>
              <label className="block"><span className="eyebrow text-muted-foreground">Reason</span>
                <select name="reason" defaultValue={initial} className={field}>{REASONS.map((x) => <option key={x} value={x}>{withoutEmDashes(x)}</option>)}</select>
              </label>
              <label className="block"><span className="eyebrow text-muted-foreground">Full name</span><input name="name" maxLength={100} className={field} /></label>
              <div className="grid gap-6 md:grid-cols-2">
                <label className="block"><span className="eyebrow text-muted-foreground">Email</span><input name="email" type="email" maxLength={255} className={field} /></label>
                <label className="block"><span className="eyebrow text-muted-foreground">Phone</span><input name="phone" maxLength={30} className={field} /></label>
              </div>
              <label className="block"><span className="eyebrow text-muted-foreground">Message</span><textarea name="message" rows={5} maxLength={2000} className={field} /></label>
              {err && <p className="text-sm text-destructive">{err}</p>}
              <button disabled={sending} className="eyebrow rounded-full bg-ink px-8 py-4 text-cream transition-transform hover:scale-105 disabled:opacity-60">{sending ? "Sending…" : "Send"}</button>
            </>
          )}
        </form>
      </section>
    </>
  );
}
