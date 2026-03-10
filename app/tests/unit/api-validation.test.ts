import { describe, expect, it } from "vitest";

import { generateSlug, isValidSlug } from "@/lib/slug";
import { CreateLinkSchema, UpdateLinkSchema } from "@/lib/validations";

describe("slug utilities", () => {
  it("generates a 7-character alphanumeric slug", () => {
    const slug = generateSlug();
    expect(slug).toMatch(/^[a-z0-9]{7}$/);
  });

  it("generates unique slugs on repeated calls", () => {
    const slugs = new Set(Array.from({ length: 20 }, () => generateSlug()));
    expect(slugs.size).toBeGreaterThan(15);
  });

  it("validates correct slugs", () => {
    expect(isValidSlug("abc")).toBe(true);
    expect(isValidSlug("hello-world")).toBe(true);
    expect(isValidSlug("abc123")).toBe(true);
  });

  it("rejects invalid slugs", () => {
    expect(isValidSlug("ab")).toBe(false); // too short
    expect(isValidSlug("Hello")).toBe(false); // uppercase
    expect(isValidSlug("hello world")).toBe(false); // space
    expect(isValidSlug("a".repeat(65))).toBe(false); // too long
  });
});

describe("CreateLinkSchema", () => {
  it("accepts a valid URL", () => {
    const result = CreateLinkSchema.safeParse({ destinationUrl: "https://example.com" });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid URL", () => {
    const result = CreateLinkSchema.safeParse({ destinationUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("accepts optional slug matching the pattern", () => {
    const result = CreateLinkSchema.safeParse({
      destinationUrl: "https://example.com",
      slug: "my-slug",
    });
    expect(result.success).toBe(true);
  });

  it("rejects slug with uppercase letters", () => {
    const result = CreateLinkSchema.safeParse({
      destinationUrl: "https://example.com",
      slug: "MySlug",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional fields", () => {
    const result = CreateLinkSchema.safeParse({
      destinationUrl: "https://example.com",
      title: "My Link",
      expiresAt: "2030-01-01T00:00:00Z",
      tags: ["marketing", "social"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects more than 10 tags", () => {
    const result = CreateLinkSchema.safeParse({
      destinationUrl: "https://example.com",
      tags: Array.from({ length: 11 }, (_, i) => `tag${i}`),
    });
    expect(result.success).toBe(false);
  });
});

describe("UpdateLinkSchema", () => {
  it("accepts partial updates", () => {
    const result = UpdateLinkSchema.safeParse({ title: "Updated title" });
    expect(result.success).toBe(true);
  });

  it("accepts empty object", () => {
    const result = UpdateLinkSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts null to clear expiresAt", () => {
    const result = UpdateLinkSchema.safeParse({ expiresAt: null });
    expect(result.success).toBe(true);
  });

  it("rejects invalid URL", () => {
    const result = UpdateLinkSchema.safeParse({ destinationUrl: "not-a-url" });
    expect(result.success).toBe(false);
  });
});
