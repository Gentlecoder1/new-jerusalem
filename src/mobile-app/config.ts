// Replace with the church's YouTube channel id to stream live services.
export const YOUTUBE_CHANNEL_ID = "UC_x5XG1OV2P6uZZ5FSM9Ttw";
export const liveEmbed = (id = YOUTUBE_CHANNEL_ID) => `https://www.youtube.com/embed/live_stream?channel=${id}&autoplay=1`;
export const SERVICES = [
  { day: 0, hour: 9, name: "Sunday Worship & Teachings" },
  { day: 3, hour: 17, name: "Wednesday Bible Study & Prayers" },
  { day: 5, hour: 17, name: "Friday Fellowship & Care" },
];
export function nextService(now = new Date()) {
  let best: { name: string; at: Date } | null = null;
  for (const s of SERVICES) {
    const at = new Date(now);
    at.setDate(now.getDate() + ((s.day - now.getDay() + 7) % 7));
    at.setHours(s.hour, 0, 0, 0);
    if (at < now) at.setDate(at.getDate() + 7);
    if (!best || at < best.at) best = { name: s.name, at };
  }
  return best!;
}
