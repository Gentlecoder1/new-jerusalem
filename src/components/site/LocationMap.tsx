import { Reveal } from "@/components/site/Reveal";

const QUERY = "Checkpoint, Okene, Kogi State, Nigeria";
const embed = `https://www.google.com/maps?q=${encodeURIComponent(QUERY)}&z=15&output=embed`;
const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(QUERY)}`;

export function LocationMap() {
  return (
    <section className="mx-auto max-w-[1400px] px-6 py-28 md:px-12">
      <div className="grid items-end gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal><p className="eyebrow text-clay">Find us</p></Reveal>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Checkpoint, <em className="text-clay">Okene</em></h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Grace Haven Church, Checkpoint, Okene, Kogi State, Nigeria. Tap below and the map will guide you right to our doors.
          </p>
          <a href={directions} target="_blank" rel="noreferrer" className="eyebrow mt-8 inline-block rounded-full bg-ink px-7 py-4 text-cream transition-colors hover:bg-clay">
            Get directions
          </a>
        </div>
        <Reveal variant="clip" className="md:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-lift md:aspect-[16/10]">
            <iframe title="Map to Grace Haven Church" src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0 grayscale-[35%] sepia-[15%]" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
