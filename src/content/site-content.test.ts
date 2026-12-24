import { describe, expect, it } from "vitest";

import { mergeSiteContent, sermonsFromContent, slugify, youtubeId } from "./site-content";

describe("dynamic site content", () => {
  it("replaces sample sermon cards completely once sermons are published", () => {
    const content = mergeSiteContent({
      "sermons-list": [
        {
          t: "A New Message",
          s: "Faith",
          sp: "Pastor Test",
          d: "Dec 25, 2026",
          len: "30 min",
          desc: "Uploaded from the dashboard.",
          img: "https://example.com/sermon.jpg",
          video: "https://youtu.be/ysz5S6PUM-U",
        },
      ],
    });

    const sermons = sermonsFromContent(content["sermons-list"]);
    expect(sermons).toHaveLength(1);
    expect(sermons[0]?.t).toBe("A New Message");
    expect(sermons[0]?.slug).toBe("a-new-message");
    expect(sermons[0]?.video).toBe("ysz5S6PUM-U");
  });

  it("keeps fallbacks for sections that have not been published", () => {
    const content = mergeSiteContent({});
    expect(sermonsFromContent(content["sermons-list"]).length).toBeGreaterThan(3);
  });

  it("normalizes slugs and YouTube links", () => {
    expect(slugify("God's Love & Truth!")).toBe("gods-love-truth");
    expect(youtubeId("https://www.youtube.com/watch?v=ysz5S6PUM-U")).toBe("ysz5S6PUM-U");
  });
});
