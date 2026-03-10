import { eq, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { db } from "@/db/client";
import { clicks, links } from "@/db/schema";

interface RedirectPageProps {
  params: Promise<{ slug: string }>;
}

export default async function RedirectPage({ params }: RedirectPageProps) {
  const { slug } = await params;

  const link = await db.query.links.findFirst({
    where: eq(links.slug, slug),
  });

  if (!link || link.deletedAt) {
    notFound();
  }

  const now = new Date().toISOString();
  if (link.expiresAt && link.expiresAt < now) {
    notFound();
  }

  const headersList = await headers();
  const referer = headersList.get("referer") ?? null;
  const userAgent = headersList.get("user-agent") ?? null;

  await db.insert(clicks).values({
    linkId: link.id,
    referer,
    userAgent,
  });

  redirect(link.destinationUrl);
}
