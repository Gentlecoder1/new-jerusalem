import {
  DASHBOARD_KEY,
  DEFAULT_LOCATION,
  LOCATION_CHANGED,
  LOCATION_SECTION,
} from "@/content/location-constants";
import { asRecord, useSiteContent } from "@/content/site-content";

export { DASHBOARD_KEY, DEFAULT_LOCATION, LOCATION_CHANGED, LOCATION_SECTION };

export function locationFromDraft(raw: string | null): string {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (value && typeof value === "object" && LOCATION_SECTION in value) {
      const section = value[LOCATION_SECTION];
      if (section && typeof section === "object" && "address" in section && typeof section.address === "string") {
        return section.address.trim() || DEFAULT_LOCATION;
      }
    }
  } catch { /* A damaged draft must not hide the public map. */ }
  return DEFAULT_LOCATION;
}

export function mapLinks(address: string) {
  const query = encodeURIComponent(address.trim() || DEFAULT_LOCATION);
  return {
    embed: `https://www.google.com/maps?q=${query}&z=15&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${query}`,
  };
}

export function useChurchLocation() {
  const { content } = useSiteContent();
  const address = asRecord(content[LOCATION_SECTION])["address"]?.trim();
  return address || DEFAULT_LOCATION;
}
