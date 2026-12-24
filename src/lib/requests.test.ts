import { describe, expect, it } from "vitest";

import { normalizeGuests } from "./requests";

describe("visit request guests", () => {
  it("keeps guest counts inside the database limits", () => {
    expect(normalizeGuests("4")).toBe(4);
    expect(normalizeGuests(0)).toBe(1);
    expect(normalizeGuests(250)).toBe(100);
    expect(normalizeGuests("not a number")).toBe(1);
  });
});
