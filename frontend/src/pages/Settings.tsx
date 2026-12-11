import { useQuery } from "@tanstack/react-query";
import { Page, Skeleton } from "../ui";

async function getHealth(): Promise<{ status: string; database: string }> {
  const res = await fetch("/api/v1/health");
  if (!res.ok) throw new Error("API error");
  return res.json();
}

export default function Settings({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const h = useQuery({ queryKey: ["health"], queryFn: getHealth, retry: 1 });
  return (
    <Page title="Settings" sub="Appearance and system status.">
      <section className="card flex items-center justify-between">
        <label htmlFor="dark">Dark theme</label>
        <input id="dark" type="checkbox" className="size-5 accent-indigo-600" checked={dark} onChange={(e) => setDark(e.target.checked)} />
      </section>
      <section className="card space-y-3" aria-live="polite">
        <h2 className="font-medium">System status</h2>
        {h.isFetching ? <Skeleton /> : h.isError ? <p className="text-sm">The API can’t be reached. Start the backend, then check again.</p>
          : <p className="text-sm">API: {h.data?.status}. Database: {h.data?.database.replace("_", " ")}.</p>}
        <button className="btn" onClick={() => h.refetch()}>Check again</button>
      </section>
    </Page>
  );
}
