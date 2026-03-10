/**
 * reset-db.ts — deletes all data from every table and re-seeds with fixtures.
 * Used by Playwright globalSetup to guarantee a clean starting state.
 */
import path from "node:path";

import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import { db, sqlite } from "../src/db/client";
import { clicks, linkTags, links, tags, users } from "../src/db/schema";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_USER_NAME,
} from "../src/lib/constants";

try {
  migrate(db, {
    migrationsFolder: path.resolve(process.cwd(), "drizzle/migrations"),
  });

  // Wipe in dependency order (FK-safe)
  db.delete(clicks).run();
  db.delete(linkTags).run();
  db.delete(links).run();
  db.delete(tags).run();
  db.delete(users).run();

  // Re-seed user
  db.insert(users)
    .values({ id: DEMO_USER_ID, email: DEMO_USER_EMAIL, displayName: DEMO_USER_NAME })
    .run();

  // Re-seed tags
  const tagRows = [
    { id: "tag-docs", name: "docs", userId: DEMO_USER_ID },
    { id: "tag-tools", name: "tools", userId: DEMO_USER_ID },
    { id: "tag-social", name: "social", userId: DEMO_USER_ID },
  ];
  for (const tag of tagRows) {
    db.insert(tags).values(tag).run();
  }

  const now = new Date();
  const pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const expiredDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const linkRows = [
    {
      id: "link-active-1",
      slug: "docs",
      destinationUrl: "https://nextjs.org/docs",
      title: "Next.js Docs",
      userId: DEMO_USER_ID,
      createdAt: pastDate,
      updatedAt: pastDate,
      expiresAt: futureDate,
      deletedAt: null,
    },
    {
      id: "link-active-2",
      slug: "drizzle",
      destinationUrl: "https://orm.drizzle.team",
      title: "Drizzle ORM",
      userId: DEMO_USER_ID,
      createdAt: pastDate,
      updatedAt: pastDate,
      expiresAt: null,
      deletedAt: null,
    },
    {
      id: "link-expired-1",
      slug: "old-promo",
      destinationUrl: "https://example.com/promo",
      title: "Old Promotion",
      userId: DEMO_USER_ID,
      createdAt: pastDate,
      updatedAt: pastDate,
      expiresAt: expiredDate,
      deletedAt: null,
    },
    {
      id: "link-deleted-1",
      slug: "gone",
      destinationUrl: "https://example.com/gone",
      title: "Deleted Link",
      userId: DEMO_USER_ID,
      createdAt: pastDate,
      updatedAt: pastDate,
      expiresAt: null,
      deletedAt: pastDate,
    },
    {
      id: "link-active-3",
      slug: "gh",
      destinationUrl: "https://github.com",
      title: "GitHub",
      userId: DEMO_USER_ID,
      createdAt: pastDate,
      updatedAt: pastDate,
      expiresAt: null,
      deletedAt: null,
    },
  ];
  for (const link of linkRows) {
    db.insert(links).values(link).run();
  }

  const linkTagRows = [
    { linkId: "link-active-1", tagId: "tag-docs" },
    { linkId: "link-active-1", tagId: "tag-tools" },
    { linkId: "link-active-2", tagId: "tag-tools" },
    { linkId: "link-active-3", tagId: "tag-social" },
  ];
  for (const lt of linkTagRows) {
    db.insert(linkTags).values(lt).run();
  }

  const clickRows = [
    { id: "click-1", linkId: "link-active-1", clickedAt: pastDate, referer: "https://google.com" },
    { id: "click-2", linkId: "link-active-1", clickedAt: now.toISOString(), referer: null },
    { id: "click-3", linkId: "link-active-2", clickedAt: pastDate, referer: null },
    { id: "click-4", linkId: "link-active-3", clickedAt: now.toISOString(), referer: "https://twitter.com" },
    { id: "click-5", linkId: "link-expired-1", clickedAt: pastDate, referer: null },
  ];
  for (const click of clickRows) {
    db.insert(clicks).values(click).run();
  }

  console.log("DB reset: wiped and re-seeded.");
} finally {
  sqlite.close();
}
