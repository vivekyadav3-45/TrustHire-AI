import { Inbox } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import { riskColors, type Risk } from "./mock";

export const Toast = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(Toast);

export const Page = ({ title, sub, sample, children }: { title: string; sub: string; sample?: boolean; children: ReactNode }) => (
  <div className="mx-auto max-w-6xl space-y-5">
    <header>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted text-sm">{sub}</p>
    </header>
    {sample && <p role="note" className="rounded-lg border border-dashed border-accent px-3 py-2 text-sm">Sample data. These are fictional examples, not verified cases.</p>}
    {children}
  </div>
);
export const Badge = ({ risk }: { risk: Risk }) => (
  <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
    <i className="size-2 rounded-full" style={{ background: riskColors[risk] }} />{risk}
  </span>
);
export const Empty = ({ text }: { text: string }) => (
  <div className="text-muted grid place-items-center gap-2 py-10 text-center text-sm"><Inbox aria-hidden />{text}</div>
);
export const Skeleton = () => (
  <div role="status" aria-label="Loading" className="animate-pulse space-y-3">
    {[100, 80, 60].map((w) => <div key={w} className="bg-line h-4 rounded" style={{ width: `${w}%` }} />)}
  </div>
);
