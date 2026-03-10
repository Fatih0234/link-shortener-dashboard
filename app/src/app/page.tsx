import { APP_NAME, APP_STATUS_COPY, FOUNDATION_STEPS } from "@/lib/constants";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10 text-zinc-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Smoke Scaffold
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">{APP_NAME}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">
            This is the manual foundation pass for the Ralph benchmark. The app shell,
            database wiring, and test runners are in place so later issue-sized Ralph
            runs can focus on feature work instead of bootstrapping.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {APP_STATUS_COPY.map((item) => (
            <article
              key={item.label}
              className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-zinc-500">{item.label}</p>
              <p className="mt-3 text-2xl font-semibold text-zinc-950">{item.value}</p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{item.detail}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold">Dashboard Placeholder</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              CRUD, redirect handling, analytics, and search are intentionally not
              implemented yet. This page exists to prove the Next.js shell boots,
              renders, and gives Playwright a stable target.
            </p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200">
              <table className="min-w-full divide-y divide-zinc-200 text-left text-sm">
                <thead className="bg-zinc-100 text-zinc-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Slug</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Clicks</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  <tr>
                    <td className="px-4 py-6 text-zinc-700">No links yet</td>
                    <td className="px-4 py-6 text-zinc-500">-</td>
                    <td className="px-4 py-6 text-zinc-500">Foundation only</td>
                    <td className="px-4 py-6 text-zinc-500">0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <aside className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold">Next Foundation Tasks</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-zinc-600">
              {FOUNDATION_STEPS.map((step) => (
                <li key={step} className="rounded-2xl bg-zinc-50 px-4 py-3">
                  {step}
                </li>
              ))}
            </ol>
          </aside>
        </section>
      </div>
    </main>
  );
}
