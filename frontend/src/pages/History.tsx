import { ChevronDown, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { getHistory, type Report } from "../api/jobAnalyzer";
import { riskColors, type Risk } from "../mock";
import { Badge, Empty, Page, Skeleton } from "../ui";

function riskName(value: Report["overall_assessment"]): Risk {
  if (value.startsWith("High")) return "High";
  if (value.startsWith("Medium")) return "Medium";
  if (value.startsWith("Low")) return "Low";
  return "Inconclusive";
}

function ReportRows({ rows }: { rows: Report[] }) {
  const [open, setOpen] = useState("");
  if (!rows.length) return <Empty text="No saved investigations yet. Run a job analysis to create your first report." />;
  return <ul className="divide-line divide-y">{rows.map((report) => {
    const risk = riskName(report.overall_assessment);
    const expanded = open === report.investigation_id;
    return <li key={report.investigation_id}>
      <button className="flex w-full cursor-pointer items-center gap-3 py-3 text-left" aria-expanded={expanded} onClick={() => setOpen(expanded ? "" : report.investigation_id)}>
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">Job posting analysis</span><span className="text-muted block truncate text-xs">{report.investigation_id}</span></span>
        <time className="text-muted hidden text-sm sm:block">{new Date(report.created_at).toLocaleString()}</time>
        <span className="w-28"><Badge risk={risk} /></span><ChevronDown size={16} className={`transition ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && <div className="bg-bg mb-3 space-y-3 rounded-lg p-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong>{report.overall_assessment}</strong><span className="text-muted">Heuristic score: {report.risk_score}/100</span></div>
        <p className="font-medium">Findings</p>
        {report.findings.length ? <ul className="list-disc space-y-1 pl-5">{report.findings.map((f, i) => <li key={i}><strong>{f.indicator}:</strong> {f.explanation}<span className="text-muted block text-xs">Evidence: {f.evidence}</span></li>)}</ul> : <p className="text-muted">No known warning patterns matched. This does not prove the offer is genuine.</p>}
        <p className="font-medium">Recommendations</p><ul className="list-disc pl-5">{report.recommendations.map((x, i) => <li key={i}>{x}</li>)}</ul>
      </div>}
    </li>;
  })}</ul>;
}

export default function History() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const risk = params.get("risk") ?? "";
  const set = (key: string, value: string) => { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); setParams(next, { replace: true }); };
  const history = useQuery({ queryKey: ["job-investigations"], queryFn: getHistory, retry: 1 });
  const rows = (history.data ?? []).filter((report) => (!risk || riskName(report.overall_assessment) === risk) && `${report.investigation_id} ${report.overall_assessment} ${report.findings.map((f) => f.indicator).join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return <Page title="Investigation history" sub="Search, filter and open your saved job checks.">
    <div className="flex flex-wrap gap-2"><input className="field max-w-xs" aria-label="Filter by text" placeholder="Finding, risk or ID" value={q} onChange={(e) => set("q", e.target.value)} /><select className="field !w-auto" aria-label="Filter by risk" value={risk} onChange={(e) => set("risk", e.target.value)}><option value="">All risk levels</option>{Object.keys(riskColors).map((value) => <option key={value}>{value}</option>)}</select><button className="btn" onClick={() => history.refetch()} disabled={history.isFetching}><RefreshCw size={15} className={history.isFetching ? "animate-spin" : ""} />Refresh</button></div>
    <section className="card">{history.isLoading ? <Skeleton /> : history.isError ? <div className="space-y-2 text-sm"><p>Could not load history. Make sure the backend is running.</p><button className="btn" onClick={() => history.refetch()}>Try again</button></div> : <ReportRows rows={rows} />}</section>
  </Page>;
}
