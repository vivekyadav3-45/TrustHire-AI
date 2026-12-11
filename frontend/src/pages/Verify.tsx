import { AlertTriangle, CheckCircle2, FileText, Info, LoaderCircle, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { analyzeJob, type Report } from "../api/jobAnalyzer";
import { investigateCompany, type CompanyReport } from "../api/companyIntelligence";
import { Badge, Empty, Page } from "../ui";

const copy = {
  analyzer: { title: "AI job analyzer", sub: "Paste a job post or recruiter message." },
  company: { title: "Company verification", sub: "Company verification is not connected yet." },
  recruiter: { title: "Recruiter verification", sub: "Recruiter verification is not connected yet." },
};

type Kind = keyof typeof copy;
type Mode = "Text" | "URL" | "File";

function riskName(value: Report["overall_assessment"]): "High" | "Medium" | "Low" | "Inconclusive" {
  if (value.startsWith("High")) return "High";
  if (value.startsWith("Medium")) return "Medium";
  if (value.startsWith("Low")) return "Low";
  return "Inconclusive";
}

function ReportView({ report, onClear }: { report: Report; onClear: () => void }) {
  const risk = riskName(report.overall_assessment);
  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-muted text-xs">Investigation result</p><h2 className="text-xl font-semibold">{report.overall_assessment}</h2></div>
        <Badge risk={risk} />
      </div>
      <div className="bg-bg rounded-xl p-4">
        <div className="flex items-end justify-between"><span className="text-muted">Rule-based risk score</span><strong className="text-3xl tabular-nums">{report.risk_score}<span className="text-muted text-base">/100</span></strong></div>
        <div className="bg-line mt-3 h-2 overflow-hidden rounded-full"><div className="h-full rounded-full bg-accent" style={{ width: `${report.risk_score}%` }} /></div>
        <p className="text-muted mt-2 text-xs">This is a heuristic score, not a probability that the job is fraudulent.</p>
      </div>
      <section className="space-y-2">
        <h3 className="font-semibold">Findings ({report.findings.length})</h3>
        {report.findings.length === 0 ? <p className="text-muted rounded-lg border border-line p-3">No known warning patterns matched. This does not prove the offer is genuine.</p> : report.findings.map((finding, index) => (
          <details key={`${finding.indicator}-${index}`} className="border-line rounded-lg border p-3" open={index === 0}>
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 font-medium"><AlertTriangle size={15} className="text-amber-500" />{finding.indicator}<span className="text-muted ml-auto text-xs capitalize">{finding.severity} · {finding.confidence} confidence</span></summary>
            <p className="text-muted mt-2">{finding.explanation}</p>
            <blockquote className="bg-bg mt-2 rounded-md p-3 text-xs">Evidence: “{finding.evidence}”</blockquote>
          </details>
        ))}
      </section>
      <section><h3 className="mb-2 font-semibold">Recommended actions</h3><ul className="list-disc space-y-1 pl-5">{report.recommendations.map((item, i) => <li key={i}>{item}</li>)}</ul></section>
      <section className="bg-bg rounded-lg p-3"><h3 className="mb-2 flex items-center gap-2 font-semibold"><Info size={15} />Verification limitations</h3><ul className="list-disc space-y-1 pl-5 text-muted">{report.verification_limitations.map((item, i) => <li key={i}>{item}</li>)}</ul></section>
      <p className="text-muted text-xs">Saved to investigation history · ID: {report.investigation_id}</p>
      <button type="button" className="btn" onClick={onClear}>Clear report</button>
    </div>
  );
}

function CompanyReportView({ report }: { report: CompanyReport }) {
  return <div className="space-y-4 text-sm">
    <div><p className="text-muted text-xs">Saved company investigation</p><h2 className="text-xl font-semibold">{report.company.name_submitted}</h2><p className="text-muted text-xs">{new Date(report.created_at).toLocaleString()} · {report.investigation_id}</p></div>
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950"><strong>Not independently verified yet</strong><p className="mt-1 text-xs">This report provides research destinations, not verified registry or employee-review results. Missing registration or reviews are not proof of fraud.</p></div>
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="bg-bg rounded-lg p-3"><strong>Registration</strong><p className="text-muted mt-1">{report.registration.status.replaceAll("_", " ")}</p><p className="text-xs text-muted">{report.registration.note}</p></div>
      <div className="bg-bg rounded-lg p-3"><strong>Employee reputation</strong><p className="text-muted mt-1">{report.reputation.status.replaceAll("_", " ")}</p><p className="text-xs text-muted">{report.reputation.note}</p></div>
      <div className="bg-bg rounded-lg p-3"><strong>Department ratings</strong><p className="text-muted mt-1">{report.departments.status.replaceAll("_", " ")}</p><p className="text-xs text-muted">{report.departments.note}</p></div>
      <div className="bg-bg rounded-lg p-3"><strong>Recruiter affiliation</strong><p className="text-muted mt-1">{report.recruiter.status.replaceAll("_", " ")}</p><p className="text-xs text-muted">{report.recruiter.note}</p></div>
    </div>
    <section><h3 className="font-semibold mb-2">Research sources</h3><ul className="space-y-2">{report.research_sources.map(source => <li key={source.name} className="border-line rounded-lg border p-3"><a className="font-medium text-accent underline" href={source.url} target="_blank" rel="noreferrer">{source.name}</a><p className="text-muted text-xs mt-1">{source.purpose}</p></li>)}</ul></section>
    <section><h3 className="font-semibold mb-2">Investigation guidance</h3><ul className="list-disc space-y-1 pl-5">{report.risk_guidance.map((item, i) => <li key={i}>{item}</li>)}</ul></section>
    <section><h3 className="font-semibold mb-2">Next steps</h3><ol className="list-decimal space-y-1 pl-5">{report.next_steps.map((item, i) => <li key={i}>{item}</li>)}</ol></section>
  </div>;
}

export default function Verify({ kind }: { kind: Kind }) {
  const { title, sub } = copy[kind];
  const [mode, setMode] = useState<Mode>("Text");
  const [description, setDescription] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyCin, setCompanyCin] = useState("");
  const [companyGstin, setCompanyGstin] = useState("");
  const [recruiterEmail, setRecruiterEmail] = useState("");
  const [companyReport, setCompanyReport] = useState<CompanyReport | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (kind !== "analyzer") return;
    if (mode === "File") {
      setError("File text extraction is not implemented yet. Please switch to Text and paste the job description.");
      return;
    }
    if (!description.trim()) {
      setError("Paste the job description or recruiter message before running the check.");
      return;
    }
    setLoading(true); setError(""); setReport(null);
    try {
      const result = await analyzeJob(description.trim(), mode === "URL" ? jobUrl.trim() : undefined);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (kind === "company") {
    const submitCompany = async (event: FormEvent) => {
      event.preventDefault(); if (!companyName.trim()) return; setLoading(true); setError(""); setCompanyReport(null);
      try { setCompanyReport(await investigateCompany({ company_name: companyName.trim(), website: companyWebsite.trim() || undefined, cin: companyCin.trim() || undefined, gstin: companyGstin.trim() || undefined, recruiter_email: recruiterEmail.trim() || undefined })); }
      catch (err) { setError(err instanceof Error ? err.message : "Company research could not be started."); } finally { setLoading(false); }
    };
    return <Page title="Company intelligence" sub="Research company identity, registration and workplace reputation without treating missing data as fraud.">
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form className="card space-y-3" onSubmit={submitCompany}>
          <h2 className="font-semibold">Investigate a company</h2>
          <label className="block text-sm font-medium">Company name *<input required minLength={2} maxLength={240} className="field mt-1" placeholder="e.g. Example Technologies" value={companyName} onChange={e => setCompanyName(e.target.value)} /></label>
          <label className="block text-sm font-medium">Official website (optional)<input type="url" className="field mt-1" placeholder="https://company.com" value={companyWebsite} onChange={e => setCompanyWebsite(e.target.value)} /></label>
          <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-medium">CIN / LLPIN (optional)<input className="field mt-1" placeholder="Legal registration ID" value={companyCin} onChange={e => setCompanyCin(e.target.value)} /></label><label className="block text-sm font-medium">GSTIN (optional)<input className="field mt-1" placeholder="GST registration ID" value={companyGstin} onChange={e => setCompanyGstin(e.target.value)} /></label></div>
          <label className="block text-sm font-medium">Recruiter email (optional)<input type="email" className="field mt-1" placeholder="recruiter@company.com" value={recruiterEmail} onChange={e => setRecruiterEmail(e.target.value)} /></label>
          {error && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <button className="btn primary" type="submit" disabled={loading || !companyName.trim()}>{loading ? <><LoaderCircle size={16} className="animate-spin"/>Preparing investigation...</> : <><CheckCircle2 size={16}/>Investigate company</>}</button>
          <p className="text-muted text-xs">This first release creates a sourced research checklist and saves the investigation. It does not yet query MCA, GST or review-platform databases automatically.</p>
        </form>
        <section className="card min-h-56 space-y-4" aria-live="polite">
          {!companyReport && !loading && <Empty text="Your company profile, verification checklist and research links will appear here."/>}
          {loading && <div className="grid min-h-48 place-items-center"><LoaderCircle className="animate-spin text-accent"/></div>}
          {companyReport && <CompanyReportView report={companyReport}/>}
        </section>
      </div>
    </Page>;
  }
  if (kind === "recruiter") {
    return <Page title={title} sub="Recruiter verification is the next integration phase."><section className="card flex items-start gap-3 text-sm"><Info className="mt-0.5 shrink-0 text-accent"/><p>Recruiter identity and company affiliation are not independently verified yet. Use the Company Intelligence page to collect company research links; do not treat an email domain or LinkedIn profile alone as proof of identity.</p></section></Page>;
  }

  return (
    <Page title={title} sub={sub}>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form className="card space-y-4" onSubmit={submit}>
          <div className="flex gap-2">{(["Text", "URL", "File"] as Mode[]).map((item) => <button type="button" key={item} aria-pressed={mode === item} className={`btn ${mode === item ? "primary" : ""}`} onClick={() => { setMode(item); setError(""); }}>{item}</button>)}</div>
          {mode === "URL" && <label className="block text-sm font-medium">Job posting URL<input className="field mt-1" type="url" placeholder="https://company.com/jobs/role" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} /><span className="text-muted mt-1 block text-xs">The URL is recorded as context but is not opened or crawled. Paste the job text below for analysis.</span></label>}
          {mode === "File" ? (
            <div className="border-line grid place-items-center gap-3 rounded-xl border-2 border-dashed p-8 text-center text-sm"><Upload /><p>File parsing is not connected yet.</p><p className="text-muted text-xs">Switch to Text mode and paste the extracted job description.</p><button type="button" className="btn" onClick={() => setMode("Text")}>Use text mode</button></div>
          ) : (
            <label className="block text-sm font-medium">Job description or message<textarea required rows={10} maxLength={20000} className="field mt-1 resize-y" placeholder="Paste the complete job post, recruiter email or message here..." value={description} onChange={(e) => setDescription(e.target.value)} /><span className="text-muted mt-1 block text-xs text-right">{description.length.toLocaleString()} / 20,000 characters</span></label>
          )}
          {error && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          <div className="flex flex-wrap gap-2"><button className="btn primary" type="submit" disabled={loading || mode === "File"}>{loading ? <><LoaderCircle size={16} className="animate-spin" />Analyzing...</> : <><CheckCircle2 size={16} />Run check</>}</button><button type="button" className="btn" onClick={() => { setDescription(""); setJobUrl(""); setReport(null); setError(""); }}>Clear</button></div>
          <p className="text-muted text-xs">Rule-based English text analysis only. No external company, recruiter or website verification is performed.</p>
        </form>
        <section className="card min-h-56" aria-live="polite">
          {loading ? <div className="grid min-h-48 place-items-center gap-3 text-center"><LoaderCircle size={28} className="animate-spin text-accent" /><div><p className="font-medium">Analyzing job description</p><p className="text-muted text-xs">Checking known recruitment-risk patterns...</p></div></div> : report ? <ReportView report={report} onClear={() => setReport(null)} /> : <Empty text="Your findings will appear here after you run a check." />}
        </section>
      </div>
    </Page>
  );
}
