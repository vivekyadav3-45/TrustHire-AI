import { Building2, RefreshCw, ScanSearch, UserCheck } from "lucide-react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getHistory } from "../api/jobAnalyzer";
import { riskColors, type Risk } from "../mock";
import { Badge, Empty, Page, Skeleton } from "../ui";
import type { Report } from "../api/jobAnalyzer";

function riskName(value: Report["overall_assessment"]): Risk {
  if (value.startsWith("High")) return "High";
  if (value.startsWith("Medium")) return "Medium";
  if (value.startsWith("Low")) return "Low";
  return "Inconclusive";
}

export default function Dashboard() {
  const history = useQuery({ queryKey: ["job-investigations"], queryFn: getHistory, retry: 1 });
  const investigations = history.data ?? [];
  const risks = Object.entries(riskColors).map(([name, fill]) => ({ name, fill, value: investigations.filter((item) => riskName(item.overall_assessment) === name).length }));
  const stats = [
    ["Total investigations", investigations.length],
    ["High risk", risks.find((item) => item.name === "High")?.value ?? 0],
    ["Verified company checks", 0],
    ["Inconclusive", risks.find((item) => item.name === "Inconclusive")?.value ?? 0],
  ] as const;
  const now = new Date();
  const trend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const count = investigations.filter((item) => {
      const created = new Date(item.created_at);
      return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth();
    }).length;
    return { month: date.toLocaleString(undefined, { month: "short" }), count };
  });

  return (
    <Page title="Overview" sub="Your recruitment checks at a glance.">
      <div className="flex flex-wrap gap-2"><Link className="btn primary" to="/analyzer"><ScanSearch size={16} />Analyze a job offer</Link><Link className="btn" to="/company"><Building2 size={16} />Check a company</Link><Link className="btn" to="/recruiter"><UserCheck size={16} />Check a recruiter</Link><button className="btn ml-auto" onClick={() => history.refetch()} disabled={history.isFetching}><RefreshCw size={15} className={history.isFetching ? "animate-spin" : ""} />Refresh</button></div>
      {history.isError && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">Could not load live dashboard data. Check that the backend is running.</p>}
      {history.isLoading ? <section className="card"><Skeleton /></section> : <>
        <dl className="card grid grid-cols-2 gap-5 lg:grid-cols-4">{stats.map(([label, value]) => <div key={label}><dt className="text-muted text-sm">{label}</dt><dd className="text-3xl font-semibold tabular-nums">{value}</dd></div>)}</dl>
        <div className="grid gap-5 lg:grid-cols-3">
          <section className="card lg:col-span-2"><h2 className="mb-3 font-medium">Monthly investigations</h2>{investigations.length ? <ResponsiveContainer width="100%" height={220}><AreaChart data={trend}><XAxis dataKey="month" stroke="var(--muted)" fontSize={12} /><YAxis allowDecimals={false} width={28} stroke="var(--muted)" fontSize={12} /><Tooltip /><Area dataKey="count" name="Checks" stroke="#6366f1" fill="#6366f133" /></AreaChart></ResponsiveContainer> : <Empty text="Your monthly trend will appear after your first investigation." />}</section>
          <section className="card"><h2 className="font-medium">Risk distribution</h2>{investigations.length ? <><ResponsiveContainer width="100%" height={180}><PieChart><Pie data={risks} dataKey="value" innerRadius={50} outerRadius={75}>{risks.map((item) => <Cell key={item.name} fill={item.fill} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><ul className="grid grid-cols-2 text-sm">{risks.map((item) => <li key={item.name}><span style={{ color: item.fill }}>●</span> {item.name}: {item.value}</li>)}</ul></> : <Empty text="No risk data yet." />}</section>
        </div>
        <section className="card"><div className="mb-3 flex items-center justify-between"><h2 className="font-medium">Recent investigations</h2><Link className="text-accent text-sm" to="/history">View all</Link></div>{investigations.length ? <ul className="divide-line divide-y">{investigations.slice(0, 5).map((item) => <li key={item.investigation_id} className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-0 flex-1"><span className="block text-sm font-medium">Job posting analysis</span><span className="text-muted block truncate text-xs">{item.investigation_id} · {new Date(item.created_at).toLocaleString()}</span></span><Badge risk={riskName(item.overall_assessment)} /></li>)}</ul> : <Empty text="No investigations yet. Start by analyzing a job offer." />}</section>
      </>}
    </Page>
  );
}
