import { and, count, desc, eq, max } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";

import { db } from "@/db/client";
import { clicks, links } from "@/db/schema";
import { DEMO_USER_ID } from "@/lib/constants";

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata = { title: "Link analytics" };

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-zinc-900">{value}</p>
    </div>
  );
}

const RECENT_DAYS = 7;

export default async function AnalyticsPage({ params }: Props) {
  const { id } = await params;

  const [link] = await db
    .select()
    .from(links)
    .where(and(eq(links.id, id), eq(links.userId, DEMO_USER_ID)))
    .limit(1);

  if (!link) notFound();

  const now = new Date();
  const recentCutoff = new Date(now.getTime() - RECENT_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const [totalRow] = await db
    .select({ total: count() })
    .from(clicks)
    .where(eq(clicks.linkId, id));

  const [lastRow] = await db
    .select({ lastAt: max(clicks.clickedAt) })
    .from(clicks)
    .where(eq(clicks.linkId, id));

  // Fetch last 50 clicks and compute recent count in-process
  const recentClicks = await db
    .select()
    .from(clicks)
    .where(eq(clicks.linkId, id))
    .orderBy(desc(clicks.clickedAt))
    .limit(50);

  const recentCount = recentClicks.filter((c) => c.clickedAt >= recentCutoff).length;

  const totalClicks = totalRow?.total ?? 0;
  const lastClickedAt = lastRow?.lastAt ?? null;

  // Status
  const isDeleted = !!link.deletedAt;
  const isExpired = !isDeleted && !!link.expiresAt && link.expiresAt < now.toISOString();
  const status = isDeleted ? "deleted" : isExpired ? "expired" : "active";

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-800 hover:underline">
            Dashboard
          </Link>
          <span className="mx-2 text-zinc-300">/</span>
          <span className="text-zinc-700">Analytics</span>
        </nav>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {link.title ?? <span className="italic text-zinc-400">Untitled</span>}
          </h1>
          <div className="flex items-center gap-3 text-sm text-zinc-500">
            <code className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-700">
              /{link.slug}
            </code>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                status === "active"
                  ? "bg-emerald-100 text-emerald-700"
                  : status === "expired"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {status}
            </span>
          </div>
          <a
            href={link.destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 truncate text-sm text-zinc-500 hover:text-zinc-800 hover:underline"
          >
            {link.destinationUrl}
          </a>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total clicks" value={totalClicks} />
          <StatCard label={`Clicks (last ${RECENT_DAYS}d)`} value={recentCount} />
          <StatCard label="Last clicked" value={formatDate(lastClickedAt)} />
        </div>

        {/* Click history */}
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-100 px-5 py-4">
            <h2 className="text-sm font-medium text-zinc-900">Recent clicks</h2>
            <p className="text-xs text-zinc-500">Last {Math.min(recentClicks.length, 50)} events</p>
          </div>

          {recentClicks.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-zinc-400">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
              </svg>
              <p className="text-sm">No clicks recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-100 text-sm">
                <thead className="bg-zinc-50 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Referer</th>
                    <th className="px-5 py-3">User agent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {recentClicks.map((click) => (
                    <tr key={click.id} className="hover:bg-zinc-50/60">
                      <td className="whitespace-nowrap px-5 py-3 text-zinc-600">
                        {formatDateShort(click.clickedAt)}
                      </td>
                      <td className="px-5 py-3 max-w-[200px]">
                        {click.referer ? (
                          <span className="truncate block text-zinc-600" title={click.referer}>
                            {click.referer}
                          </span>
                        ) : (
                          <span className="text-zinc-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3 max-w-[300px]">
                        {click.userAgent ? (
                          <span className="truncate block text-zinc-400 text-xs" title={click.userAgent}>
                            {click.userAgent}
                          </span>
                        ) : (
                          <span className="text-zinc-300">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          {!isDeleted && (
            <Link
              href={`/links/${link.id}/edit`}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-300"
            >
              Edit link
            </Link>
          )}
          <Link
            href="/"
            className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-300"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
