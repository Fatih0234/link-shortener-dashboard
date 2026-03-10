import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-zinc-950">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="text-6xl">🔗</span>
        <h1 className="text-3xl font-semibold tracking-tight">Link not found</h1>
        <p className="max-w-sm text-zinc-500">
          This link may have expired, been deleted, or never existed. Double-check the URL and try
          again.
        </p>
        <Link
          href="/"
          className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
