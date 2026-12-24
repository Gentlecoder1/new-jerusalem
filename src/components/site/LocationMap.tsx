import { useState } from "react";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";
import { mapLinks, useChurchLocation } from "@/content/location";
import { asRecord, useSiteContent } from "@/content/site-content";

export function LocationMap() {
  const [mapKey, setMapKey] = useState(0);
  const address = useChurchLocation();
  const { content } = useSiteContent();
  const identity = asRecord(content["site-identity"]);
  const contact = asRecord(content["footer-contact"]);
  const { embed, directions } = mapLinks(address);

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
      <div className="grid items-end gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal><p className="eyebrow text-clay">{identity["findUs"]}</p></Reveal>
          <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">{address}</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            {contact["name"]}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild
              className="eyebrow h-auto rounded-full bg-ink px-7 py-4 text-cream hover:bg-clay"
            >
              <a href={directions} target="_blank" rel="noopener noreferrer">{identity["directions"]}</a>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMapKey((k) => k + 1)}
              className="eyebrow h-auto rounded-full border-ink/25 px-7 py-4 text-ink hover:border-clay hover:text-clay"
            >
              Reset map
            </Button>
          </div>
        </div>
        <Reveal variant="clip" className="md:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-lift md:aspect-[16/10]">
            <iframe
              key={`${address}-${mapKey}`}
              title="Map to The New Jerusalem Deliverance Ministry"
              src={embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0 grayscale-[35%] sepia-[15%]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
