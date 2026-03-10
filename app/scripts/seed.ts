import { db, sqlite } from "../src/db/client";
import { clicks, linkTags, links, tags, users } from "../src/db/schema";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_USER_NAME,
} from "../src/lib/constants";

try {
  // Seed demo user
  db.insert(users)
    .values({
      id: DEMO_USER_ID,
      email: DEMO_USER_EMAIL,
      displayName: DEMO_USER_NAME,
    })
    .onConflictDoNothing()
    .run();

  // Seed tags
  const tagRows = [
    { id: "tag-docs", name: "docs", userId: DEMO_USER_ID },
    { id: "tag-tools", name: "tools", userId: DEMO_USER_ID },
    { id: "tag-social", name: "social", userId: DEMO_USER_ID },
  ];
  for (const tag of tagRows) {
    db.insert(tags).values(tag).onConflictDoNothing().run();
  }

  const now = new Date();
  const pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const expiredDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  // Seed links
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
    db.insert(links).values(link).onConflictDoNothing().run();
  }

  // Seed link tags
  const linkTagRows = [
    { linkId: "link-active-1", tagId: "tag-docs" },
    { linkId: "link-active-1", tagId: "tag-tools" },
    { linkId: "link-active-2", tagId: "tag-tools" },
    { linkId: "link-active-3", tagId: "tag-social" },
  ];
  for (const lt of linkTagRows) {
    db.insert(linkTags).values(lt).onConflictDoNothing().run();
  }

  // Seed some click events
  const clickRows = [
    { id: "click-1", linkId: "link-active-1", clickedAt: pastDate, referer: "https://google.com" },
    { id: "click-2", linkId: "link-active-1", clickedAt: now.toISOString(), referer: null },
    { id: "click-3", linkId: "link-active-2", clickedAt: pastDate, referer: null },
    { id: "click-4", linkId: "link-active-3", clickedAt: now.toISOString(), referer: "https://twitter.com" },
    { id: "click-5", linkId: "link-expired-1", clickedAt: pastDate, referer: null },
  ];
  for (const click of clickRows) {
    db.insert(clicks).values(click).onConflictDoNothing().run();
  }

  console.log("Seeded demo user, tags, links, and click events.");
  console.log(`Total links: ${db.select().from(links).all().length}`);
  console.log(`Total clicks: ${db.select().from(clicks).all().length}`);
  console.log(`Total tags: ${db.select().from(tags).all().length}`);
} finally {
  sqlite.close();
}