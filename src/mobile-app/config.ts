export const YOUTUBE_CHANNEL_ID = "UC_x5XG1OV2P6uZZ5FSM9Ttw";
export const liveEmbed = (id = YOUTUBE_CHANNEL_ID) => `https://www.youtube.com/embed/live_stream?channel=${id}&autoplay=1`;
const DAYS: Record<string, number> = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
export function nextService(gatherings: Record<string, string>[] = [], now = new Date()) {
  let best: { name: string; at: Date } | null = null;
  for (const g of gatherings) {
    const day = DAYS[(g["day"] ?? "").trim().toLowerCase()];
    const match = (g["time"] ?? "").match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
    if (day === undefined || !match) continue;
    let hour = Number(match[1]);
    const minute = Number(match[2] ?? 0);
    const meridiem = match[3]?.toUpperCase();
    if (meridiem === "PM" && hour < 12) hour += 12;
    if (meridiem === "AM" && hour === 12) hour = 0;
    const at = new Date(now);
    at.setDate(now.getDate() + ((day - now.getDay() + 7) % 7));
    at.setHours(hour, minute, 0, 0);
    if (at < now) at.setDate(at.getDate() + 7);
    if (!best || at < best.at) best = { name: g["name"] || "Service", at };
  }
  return best ?? { name: "Service", at: new Date(now.getTime() + 864e5) };
}
