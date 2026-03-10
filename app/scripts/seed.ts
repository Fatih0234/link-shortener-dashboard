import { db, sqlite } from "../src/db/client";
import { clicks, links, users } from "../src/db/schema";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_USER_NAME,
} from "../src/lib/constants";

try {
  db.insert(users)
    .values({
      id: DEMO_USER_ID,
      email: DEMO_USER_EMAIL,
      displayName: DEMO_USER_NAME,
    })
    .onConflictDoNothing()
    .run();

  db.insert(links)
    .values({
      slug: "demo-link",
      destinationUrl: "https://example.com",
      title: "Example destination",
      userId: DEMO_USER_ID,
    })
    .onConflictDoNothing()
    .run();

  console.log("Seeded demo user and placeholder link.");

  const clickCount = db.select().from(clicks).all().length;
  console.log(`Current click rows: ${clickCount}`);
} finally {
  sqlite.close();
}