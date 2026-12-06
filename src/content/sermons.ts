import { hero2 as hero2 } from "@/content/photos";
import { hero3 as hero3 } from "@/content/photos";
import { choir as choir } from "@/content/photos";
import { candle as candle } from "@/content/photos";
import { baptism as baptism } from "@/content/photos";
import { youth as youth } from "@/content/photos";

export type Sermon = {
  slug: string;
  t: string;
  s: string;
  sp: string;
  d: string;
  len: string;
  img: string;
  ratio: string;
  desc: string;
  video: string; // YouTube video id
  socials: { facebook: string; instagram: string; youtube: string; x: string };
};

const soc = (id: string) => ({
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
  youtube: `https://youtube.com/watch?v=${id}`,
  x: "https://x.com",
});

export const sermons: Sermon[] = [
  { slug: "the-weight-of-glory", t: "The Weight of Glory", s: "Unseen", sp: "Pastor Daniel Okafor", d: "Oct 18, 2026", len: "42 min", img: hero2, ratio: "aspect-[4/5]", video: "ysz5S6PUM-U", desc: "2 Corinthians 4:16–18. What if the things we cannot see are more real than the things we can? A message on fixing our eyes on what lasts." },
  { slug: "songs-in-the-night", t: "Songs in the Night", s: "Psalms", sp: "Rev. Ada Nwosu", d: "Oct 11, 2026", len: "38 min", img: choir, ratio: "aspect-[3/4]", video: "ysz5S6PUM-U", desc: "Psalm 42. Learning to worship when the answers have not yet come, and finding that God sings over us in the dark." },
  { slug: "a-table-for-everyone", t: "A Table for Everyone", s: "Belong", sp: "Pastor Daniel Okafor", d: "Oct 04, 2026", len: "45 min", img: hero3, ratio: "aspect-[16/10]", video: "ysz5S6PUM-U", desc: "Luke 14. Jesus keeps pulling up extra chairs. A message about hospitality, welcome and the family of God." },
  { slug: "light-in-dark-places", t: "Light in Dark Places", s: "Advent", sp: "Samuel Ade", d: "Sep 27, 2026", len: "33 min", img: candle, ratio: "aspect-square", video: "ysz5S6PUM-U", desc: "John 1:5. The light shines in the darkness, and the darkness has not overcome it." },
  { slug: "deep-waters", t: "Deep Waters", s: "Unseen", sp: "Pastor Daniel Okafor", d: "Sep 20, 2026", len: "40 min", img: baptism, ratio: "aspect-[2/3]", video: "ysz5S6PUM-U", desc: "Ezekiel 47. An invitation to go deeper with God than the ankles — into the river that brings life." },
  { slug: "young-and-unafraid", t: "Young & Unafraid", s: "Belong", sp: "Samuel Ade", d: "Sep 13, 2026", len: "29 min", img: youth, ratio: "aspect-[4/3]", video: "ysz5S6PUM-U", desc: "1 Timothy 4:12. A charge to the next generation to lead with courage, purity and love." },
].map((x) => ({ ...x, socials: soc(x.video) }));
