import path from "node:path";

import { describe, expect, it } from "vitest";

import { DATABASE_FILE_PATH } from "@/db/client";
import { clicks, linkTags, links, tags, users } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/constants";

describe("foundation scaffold", () => {
  it("uses the expected SQLite database location", () => {
    expect(DATABASE_FILE_PATH.endsWith(path.join("drizzle", "local.db"))).toBe(true);
  });

  it("defines the initial tables for the benchmark", () => {
    expect(users.id.name).toBe("id");
    expect(links.slug.name).toBe("slug");
    expect(clicks.linkId.name).toBe("link_id");
  });

  it("defines tags and linkTags tables", () => {
    expect(tags.name.name).toBe("name");
    expect(linkTags.linkId.name).toBe("link_id");
    expect(linkTags.tagId.name).toBe("tag_id");
  });

  it("keeps the dummy user stable for future feature slices", () => {
    expect(DEMO_USER_ID).toBe("demo-user");
  });
});