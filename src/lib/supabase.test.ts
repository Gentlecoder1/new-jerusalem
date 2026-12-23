import { describe, expect, it } from "vitest";

import {
  IMAGE_PLACEHOLDER,
  buildPublicStorageUrl,
  safeUploadFilename,
  siteImagePath,
  validateImageFile,
} from "./supabase";

describe("Supabase site images", () => {
  it("builds the public URL for a named image slot", () => {
    expect(siteImagePath("hero-1")).toBe("slots/hero-1");
    expect(
      buildPublicStorageUrl("https://example.supabase.co/", "site-images", "slots/hero-1", 123),
    ).toBe("https://example.supabase.co/storage/v1/object/public/site-images/slots/hero-1?v=123");
  });

  it("uses the local placeholder until Supabase is configured", () => {
    expect(buildPublicStorageUrl(undefined, "site-images", "slots/hero-1")).toBe(IMAGE_PLACEHOLDER);
  });

  it("rejects non-image and oversized uploads", () => {
    expect(validateImageFile(new File(["hello"], "notes.txt", { type: "text/plain" }))).toMatch(
      /JPG, PNG/,
    );
    expect(
      validateImageFile(
        new File([new Uint8Array(10 * 1024 * 1024 + 1)], "big.jpg", {
          type: "image/jpeg",
        }),
      ),
    ).toMatch(/larger than 10 MB/);
    expect(validateImageFile(new File(["image"], "church.jpg", { type: "image/jpeg" }))).toBeNull();
  });

  it("makes dashboard upload filenames storage-safe", () => {
    expect(safeUploadFilename("Sunday Service (Final).JPG")).toBe("sunday-service-final.jpg");
  });
});
