import { and, count, eq, gt, isNull, lt, max, or, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { clicks, linkTags, links, tags, users } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/constants";
import { generateSlug } from "@/lib/slug";
import { CreateLinkSchema } from "@/lib/validations";

function getLinkStatus(link: { deletedAt: string | null; expiresAt: string | null }) {
  if (link.deletedAt) return "deleted";
  if (link.expiresAt && link.expiresAt < new Date().toISOString()) return "expired";
  return "active";
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim() ?? "";
  const status = searchParams.get("status") ?? "all";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));
  const offset = (page - 1) * limit;

  const now = new Date().toISOString();

  const conditions = [eq(links.userId, DEMO_USER_ID)];

  if (q) {
    conditions.push(
      or(
        sql`${links.slug} LIKE ${"%" + q + "%"}`,
        sql`${links.title} LIKE ${"%" + q + "%"}`,
        sql`${links.destinationUrl} LIKE ${"%" + q + "%"}`,
        sql`EXISTS (
          SELECT 1 FROM ${linkTags}
          INNER JOIN ${tags} ON ${linkTags.tagId} = ${tags.id}
          WHERE ${linkTags.linkId} = ${links.id}
          AND ${tags.name} LIKE ${"%" + q + "%"}
        )`,
      )!,
    );
  }

  if (status === "active") {
    conditions.push(isNull(links.deletedAt));
    conditions.push(or(isNull(links.expiresAt), gt(links.expiresAt, now))!);
  } else if (status === "expired") {
    conditions.push(isNull(links.deletedAt));
    conditions.push(lt(links.expiresAt, now));
  } else if (status === "deleted") {
    conditions.push(sql`${links.deletedAt} IS NOT NULL`);
  }
  // "all" → no extra filter

  const where = and(...conditions);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(links)
      .where(where)
      .orderBy(sql`${links.createdAt} DESC`)
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(links).where(where),
  ]);

  // Enrich with tags + click counts
  const linkIds = rows.map((r) => r.id);

  const [tagRows, clickCounts] = await Promise.all([
    linkIds.length > 0
      ? db
          .select({ linkId: linkTags.linkId, name: tags.name })
          .from(linkTags)
          .innerJoin(tags, eq(linkTags.tagId, tags.id))
          .where(sql`${linkTags.linkId} IN ${linkIds}`)
      : Promise.resolve([]),
    linkIds.length > 0
      ? db
          .select({ linkId: clicks.linkId, count: count(), lastClickedAt: max(clicks.clickedAt) })
          .from(clicks)
          .where(sql`${clicks.linkId} IN ${linkIds}`)
          .groupBy(clicks.linkId)
      : Promise.resolve([]),
  ]);

  const tagsByLink = new Map<string, string[]>();
  for (const t of tagRows) {
    if (!tagsByLink.has(t.linkId)) tagsByLink.set(t.linkId, []);
    tagsByLink.get(t.linkId)!.push(t.name);
  }

  const clicksByLink = new Map<string, { count: number; lastClickedAt: string | null }>(
    clickCounts.map((c) => [c.linkId, { count: c.count, lastClickedAt: c.lastClickedAt ?? null }]),
  );

  const data = rows.map((link) => ({
    ...link,
    status: getLinkStatus(link),
    tags: tagsByLink.get(link.id) ?? [],
    clickCount: clicksByLink.get(link.id)?.count ?? 0,
    lastClickedAt: clicksByLink.get(link.id)?.lastClickedAt ?? null,
  }));

  return NextResponse.json({
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 422 });
  }

  const { destinationUrl, title, expiresAt, tags: tagNames } = parsed.data;

  // Generate or use provided slug
  let slug = parsed.data.slug;
  if (!slug) {
    // Generate and ensure uniqueness (up to 5 attempts)
    for (let i = 0; i < 5; i++) {
      const candidate = generateSlug();
      const existing = await db
        .select({ id: links.id })
        .from(links)
        .where(eq(links.slug, candidate))
        .limit(1);
      if (existing.length === 0) {
        slug = candidate;
        break;
      }
    }
  } else {
    // Check slug not already in use
    const existing = await db
      .select({ id: links.id })
      .from(links)
      .where(eq(links.slug, slug))
      .limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
  }

  if (!slug) {
    return NextResponse.json({ error: "Could not generate unique slug" }, { status: 500 });
  }

  // Ensure demo user exists
  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, DEMO_USER_ID))
    .limit(1);
  if (existingUser.length === 0) {
    await db.insert(users).values({
      id: DEMO_USER_ID,
      email: "demo@example.com",
      displayName: "Demo User",
    });
  }

  const [link] = await db
    .insert(links)
    .values({
      slug,
      destinationUrl,
      title: title ?? null,
      expiresAt: expiresAt ?? null,
      userId: DEMO_USER_ID,
    })
    .returning();

  // Handle tags
  if (tagNames && tagNames.length > 0) {
    for (const name of tagNames) {
      // Upsert tag
      let [tag] = await db
        .select({ id: tags.id })
        .from(tags)
        .where(and(eq(tags.name, name), eq(tags.userId, DEMO_USER_ID)))
        .limit(1);
      if (!tag) {
        [tag] = await db.insert(tags).values({ name, userId: DEMO_USER_ID }).returning({ id: tags.id });
      }
      await db.insert(linkTags).values({ linkId: link.id, tagId: tag.id }).onConflictDoNothing();
    }
  }

  const linkWithTags = {
    ...link,
    status: getLinkStatus(link),
    tags: tagNames ?? [],
    clickCount: 0,
  };

  return NextResponse.json({ data: linkWithTags }, { status: 201 });
}
