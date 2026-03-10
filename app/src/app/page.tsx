import { APP_NAME } from "@/lib/constants";
import LinksTable from "@/components/links-table";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME}</h1>
            <p className="mt-1 text-sm text-zinc-500">Manage and track your short links.</p>
          </div>
        </header>

        <section className="flex flex-col gap-4">
          <LinksTable />
        </section>
      </div>
    </main>
  );
}

