import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db/client";
import { linkTags, links, tags } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/constants";
import { and, eq } from "drizzle-orm";
import EditLinkForm from "./edit-link-form";

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata = { title: "Edit link" };

export default async function EditLinkPage({ params }: Props) {
  const { id } = await params;

  const [link] = await db
    .select()
    .from(links)
    .where(and(eq(links.id, id), eq(links.userId, DEMO_USER_ID)))
    .limit(1);

  if (!link || link.deletedAt) notFound();

  const tagRows = await db
    .select({ name: tags.name })
    .from(linkTags)
    .innerJoin(tags, eq(linkTags.tagId, tags.id))
    .where(eq(linkTags.linkId, id));

  const tagNames = tagRows.map((r) => r.name);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-xl">
        <nav className="mb-6 text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-800 hover:underline">
            Dashboard
          </Link>
          <span className="mx-2 text-zinc-300">/</span>
          <span className="text-zinc-700">Edit link</span>
        </nav>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="mb-1 text-xl font-semibold text-zinc-900">Edit link</h1>
          <p className="mb-6 text-sm text-zinc-500">/{link.slug}</p>
          <EditLinkForm
            linkId={link.id}
            defaultValues={{
              destinationUrl: link.destinationUrl,
              slug: link.slug,
              title: link.title ?? undefined,
              expiresAt: link.expiresAt ?? undefined,
              tags: tagNames,
            }}
          />
        </div>
      </div>
    </main>
  );
}
