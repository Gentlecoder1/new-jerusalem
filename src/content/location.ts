import { useEffect, useState } from "react";

export const DASHBOARD_KEY = "gh-dashboard-draft";
export const LOCATION_SECTION = "church-location";
export const LOCATION_CHANGED = "gh-location-changed";
export const DEFAULT_LOCATION = "Upogo, Checkpoint, Okene, Kogi State, Nigeria";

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
  const [address, setAddress] = useState(DEFAULT_LOCATION);
  useEffect(() => {
    const sync = () => {
      try { setAddress(locationFromDraft(localStorage.getItem(DASHBOARD_KEY))); }
      catch { setAddress(DEFAULT_LOCATION); }
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(LOCATION_CHANGED, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(LOCATION_CHANGED, sync);
    };
  }, []);
  return address;
}