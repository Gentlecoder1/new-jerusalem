import { describe, expect, it } from "vitest";
import { DEFAULT_LOCATION, locationFromDraft, mapLinks } from "./location";

describe("Church location settings", () => {
  it("uses the user's real Upogo address by default", () => {
    expect(locationFromDraft(null)).toBe("Upogo, Checkpoint, Okene, Kogi State, Nigeria");
  });
  it("uses the dashboard address for both the embedded map and directions", () => {
    const address = locationFromDraft(JSON.stringify({ "church-location": { address: "New church location, Okene" } }));
    expect(new URL(mapLinks(address).embed).searchParams.get("q")).toBe("New church location, Okene");
    expect(new URL(mapLinks(address).directions).searchParams.get("destination")).toBe("New church location, Okene");
  });
  it("keeps the real location when a draft is invalid or blank", () => {
    expect(locationFromDraft("broken")).toBe(DEFAULT_LOCATION);
    expect(locationFromDraft('{"church-location":{"address":" "}}')).toBe(DEFAULT_LOCATION);
  });
});