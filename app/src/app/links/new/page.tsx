import Link from "next/link";
import LinkForm from "@/components/link-form";

export const metadata = { title: "New link" };

export default function NewLinkPage() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-xl">
        <nav className="mb-6 text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-800 hover:underline">
            Dashboard
          </Link>
          <span className="mx-2 text-zinc-300">/</span>
          <span className="text-zinc-700">New link</span>
        </nav>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="mb-6 text-xl font-semibold text-zinc-900">Create a new link</h1>
          <LinkForm mode="create" />
        </div>
      </div>
    </main>
  );
}
