export type CompanyReport = {
  investigation_id: string; created_at: string;
  company: { name_submitted: string; website_submitted: string | null; cin_submitted: string | null; gstin_submitted: string | null; recruiter_email_submitted: string | null };
  identity_status: string;
  registration: { status: string; legal_name: string | null; cin_or_llpin: string | null; incorporation_date: string | null; company_status: string | null; gstin_status: string; note: string };
  reputation: { status: string; overall_rating: number | null; review_count: number | null; sources: unknown[]; note: string };
  departments: { status: string; items: { department: string; rating: number; review_count: number; source: string }[]; note: string };
  recruiter: { status: string; email: string | null; note: string };
  risk_guidance: string[]; research_sources: { name: string; url: string; purpose: string }[]; next_steps: string[];
};
export async function investigateCompany(input: { company_name: string; website?: string; cin?: string; gstin?: string; recruiter_email?: string }): Promise<CompanyReport> {
  const response = await fetch("/api/v1/companies/investigate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (!response.ok) { const body = await response.json().catch(() => null); throw new Error(body?.detail ?? `Company investigation failed (${response.status})`); }
  return response.json();
}
