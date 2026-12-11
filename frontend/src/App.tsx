import { Bell, Building2, History as HistoryIcon, LayoutDashboard, Menu, Moon, PanelLeft, ScanSearch, Search, Settings as Cog, ShieldCheck, Sun, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Verify from "./pages/Verify";
import { Empty, Page, Toast } from "./ui";

const nav = [["/", "Overview", LayoutDashboard], ["/analyzer", "Job analyzer", ScanSearch], ["/company", "Company check", Building2], ["/recruiter", "Recruiter check", UserCheck], ["/history", "History", HistoryIcon], ["/settings", "Settings", Cog]] as const;

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [slim, setSlim] = useState(false);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"alerts" | "profile" | null>(null);
  const [toast, setToast] = useState("");
  const go = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => { setOpen(false); setPanel(null); }, [pathname]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <Toast.Provider value={setToast}>
      <div className="flex min-h-screen">
        {open && <button aria-label="Close menu" className="fixed inset-0 z-10 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
        <aside className={`fixed inset-y-0 left-0 z-20 shrink-0 bg-[#101a33] p-3 text-slate-300 transition-all md:sticky md:top-0 md:h-screen ${open ? "" : "max-md:invisible max-md:-translate-x-full"} ${slim ? "w-60 md:w-16" : "w-60"}`}>
          <p className="mb-6 flex items-center gap-2 p-2 font-semibold text-white"><ShieldCheck className="shrink-0 text-violet-400" /><span className={slim ? "md:hidden" : ""}>TrustHire AI</span></p>
          <nav className="space-y-1">
            {nav.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end title={label} aria-label={label} className={({ isActive }) => `flex items-center gap-3 rounded-lg p-2.5 text-sm transition ${isActive ? "bg-indigo-500/30 text-white" : "hover:bg-white/10"}`}>
                <Icon size={18} className="shrink-0" /><span className={slim ? "md:hidden" : ""}>{label}</span>
              </NavLink>
            ))}
          </nav>
          <button className="absolute bottom-4 left-5 hidden md:block" aria-label="Collapse sidebar" aria-pressed={slim} onClick={() => setSlim(!slim)}><PanelLeft size={18} /></button>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="bg-surface border-line sticky top-0 z-[5] flex items-center gap-2 border-b px-4 py-3">
            <button className="btn md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={16} /></button>
            <form className="relative max-w-sm flex-1" role="search" onSubmit={(e) => { e.preventDefault(); go(`/history?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")))}`); }}>
              <Search size={15} className="text-muted absolute top-3 left-3" />
              <input name="q" aria-label="Search investigations" placeholder="Search investigations" className="field !pl-9 text-sm" />
            </form>
            <div className="ml-auto flex gap-2">
              <button className="btn" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
              <button className="btn" aria-label="Notifications" aria-expanded={panel === "alerts"} onClick={() => setPanel(panel === "alerts" ? null : "alerts")}><Bell size={16} /></button>
              <button className="btn primary" aria-label="Profile" aria-expanded={panel === "profile"} onClick={() => setPanel(panel === "profile" ? null : "profile")}>GU</button>
            </div>
            {panel && (
              <div className="card absolute top-16 right-4 w-64 text-sm">
                {panel === "alerts" ? <Empty text="No notifications yet." /> : <><p className="font-medium">Guest user</p><p className="text-muted mb-3">Sign-in isn’t built yet.</p><Link className="btn" to="/settings">Open settings</Link></>}
              </div>
            )}
          </header>
          <main className="p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analyzer" element={<Verify key="a" kind="analyzer" />} />
              <Route path="/company" element={<Verify key="c" kind="company" />} />
              <Route path="/recruiter" element={<Verify key="r" kind="recruiter" />} />
              <Route path="/history" element={<History />} />
              <Route path="/settings" element={<Settings dark={dark} setDark={setDark} />} />
              <Route path="*" element={<Page title="Page not found" sub="This address doesn’t exist."><Link className="btn" to="/">Go to overview</Link></Page>} />
            </Routes>
          </main>
        </div>
        {toast && <div role="status" className="card fixed right-4 bottom-4 z-30 max-w-xs text-sm">{toast}</div>}
      </div>
    </Toast.Provider>
  );
}
