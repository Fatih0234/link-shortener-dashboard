import { and, count, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { db } from "@/db/client";
import { clicks, linkTags, links, tags } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/constants";
import { UpdateLinkSchema } from "@/lib/validations";

function getLinkStatus(link: { deletedAt: string | null; expiresAt: string | null }) {
  if (link.deletedAt) return "deleted";
  if (link.expiresAt && link.expiresAt < new Date().toISOString()) return "expired";
  return "active";
}

async function findLink(id: string) {
  const [link] = await db
    .select()
    .from(links)
    .where(and(eq(links.id, id), eq(links.userId, DEMO_USER_ID)))
    .limit(1);
  return link ?? null;
}

async function getLinkTags(linkId: string): Promise<string[]> {
  const rows = await db
    .select({ name: tags.name })
    .from(linkTags)
    .innerJoin(tags, eq(linkTags.tagId, tags.id))
    .where(eq(linkTags.linkId, linkId));
  return rows.map((r) => r.name);
}

async function getLinkClickCount(linkId: string): Promise<number> {
  const [row] = await db
    .select({ count: count() })
    .from(clicks)
    .where(eq(clicks.linkId, linkId));
  return row?.count ?? 0;
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const link = await findLink(id);
  if (!link) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [linkTags_, clickCount] = await Promise.all([getLinkTags(id), getLinkClickCount(id)]);

  return NextResponse.json({
    data: { ...link, status: getLinkStatus(link), tags: linkTags_, clickCount },
  });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const link = await findLink(id);
  if (!link) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (link.deletedAt) {
    return NextResponse.json({ error: "Cannot update a deleted link" }, { status: 409 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = UpdateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 422 });
  }

  const { destinationUrl, slug, title, expiresAt, tags: tagNames } = parsed.data;

  // Check slug uniqueness if changing
  if (slug && slug !== link.slug) {
    const [existing] = await db
      .select({ id: links.id })
      .from(links)
      .where(eq(links.slug, slug))
      .limit(1);
    if (existing) {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
  }

  const updateValues: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  if (destinationUrl !== undefined) updateValues.destinationUrl = destinationUrl;
  if (slug !== undefined) updateValues.slug = slug;
  if (title !== undefined) updateValues.title = title;
  if (expiresAt !== undefined) updateValues.expiresAt = expiresAt;

  const [updated] = await db
    .update(links)
    .set(updateValues)
    .where(eq(links.id, id))
    .returning();

  // Update tags if provided
  if (tagNames !== undefined) {
    // Remove all existing tags
    await db.delete(linkTags).where(eq(linkTags.linkId, id));

    for (const name of tagNames) {
      let [tag] = await db
        .select({ id: tags.id })
        .from(tags)
        .where(and(eq(tags.name, name), eq(tags.userId, DEMO_USER_ID)))
        .limit(1);
      if (!tag) {
        [tag] = await db.insert(tags).values({ name, userId: DEMO_USER_ID }).returning({ id: tags.id });
      }
      await db.insert(linkTags).values({ linkId: id, tagId: tag.id }).onConflictDoNothing();
    }
  }

  const [newTags, clickCount] = await Promise.all([getLinkTags(id), getLinkClickCount(id)]);

  return NextResponse.json({
    data: { ...updated, status: getLinkStatus(updated), tags: newTags, clickCount },
  });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const link = await findLink(id);
  if (!link) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (link.deletedAt) {
    return NextResponse.json({ error: "Already deleted" }, { status: 409 });
  }

  await db
    .update(links)
    .set({ deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    .where(eq(links.id, id));

  return new NextResponse(null, { status: 204 });
}
