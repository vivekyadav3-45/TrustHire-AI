export interface Finding {
  indicator: string;
  explanation: string;
  evidence: string;
  points: number;
  severity: "low" | "medium" | "high";
  confidence: "low" | "medium" | "high";
}

export interface Report {
  investigation_id: string;
  created_at: string;
  input_source: string;
  overall_assessment: "Low risk" | "Medium risk" | "High risk" | "Inconclusive";
  risk_score: number;
  findings: Finding[];
  evidence: string[];
  recommendations: string[];
  verification_limitations: string[];
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error("Cannot reach the TrustHire backend. Check that FastAPI is running on port 8000.");
  }
  if (response.status === 422) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.detail?.[0]?.msg ?? "Check the job text (1–20,000 characters) and URL (http or https).");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? "The check could not be completed. Please try again.");
  }
  return response.json() as Promise<T>;
}

export function analyzeJob(description: string, jobUrl?: string): Promise<Report> {
  return request<Report>("/api/v1/analyze/job", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description, job_url: jobUrl || null, input_source: "paste" }),
  });
}

export function getHistory(): Promise<Report[]> {
  return request<Report[]>("/api/v1/investigations");
}
