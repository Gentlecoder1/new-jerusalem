import { describe, expect, it } from "vitest";
import { BIBLE_TRANSLATIONS, DEFAULT_BIBLE_TRANSLATION } from "./bible-data";

describe("mobile app Bible translations", () => {
  it("offers at least three complete, public-domain English translations including KJV", () => {
    expect(BIBLE_TRANSLATIONS.length).toBeGreaterThanOrEqual(3);
    expect(BIBLE_TRANSLATIONS.map(({ id }) => id)).toEqual(["kjv", "web", "asv"]);
    expect(DEFAULT_BIBLE_TRANSLATION).toBe("kjv");
  });
});