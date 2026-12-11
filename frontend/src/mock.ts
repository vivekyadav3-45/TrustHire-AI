// SAMPLE DATA for UI development only. Companies are fictional; nothing here was verified.
export type Risk = "High" | "Medium" | "Low" | "Inconclusive";
export const investigations: { id: string; role: string; company: string; risk: Risk; date: string; note: string }[] = [
  { id: "S-1048", role: "Data Entry Executive", company: "Example Infotech", risk: "High", date: "2026-12-10", note: "Message asks for a ₹2,500 registration fee." },
  { id: "S-1047", role: "HR Associate", company: "Sample Logistics", risk: "Medium", date: "2026-12-08", note: "Recruiter writes from a free email address." },
  { id: "S-1046", role: "Frontend Developer", company: "Demo Labs", risk: "Low", date: "2026-12-05", note: "No warning signs matched. This does not prove the offer is genuine." },
  { id: "S-1045", role: "Operations Intern", company: "Placeholder Foods", risk: "Inconclusive", date: "2026-11-29", note: "No company website was supplied." },
];
export const trend = [["Jul", 0], ["Aug", 0], ["Sep", 0], ["Oct", 0], ["Nov", 1], ["Dec", 3]].map(([month, count]) => ({ month, count }));
export const riskColors: Record<Risk, string> = { High: "#e11d48", Medium: "#d97706", Low: "#0d9488", Inconclusive: "#8b93a7" };
