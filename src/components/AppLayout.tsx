import { Link, useLocation } from "@tanstack/react-router";
import { ListChecks, UserPlus, RefreshCw, ShieldCheck, WifiOff, Wifi } from "lucide-react";
import { useOnlineStatus, useVisitorRecords } from "@/lib/visitor-store";
import { useState } from "react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const online = useOnlineStatus();
  const { records, markSynced } = useVisitorRecords();
  const pending = records.filter((r) => !r.synced).length;
  const inside = records.filter((r) => r.status === "inside").length;
  const [syncing, setSyncing] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  const handleSync = () => {
    if (!online || pending === 0 || syncing) return;
    setSyncing(true);
    // Placeholder sync — wire to Lovable Cloud when enabled
    setTimeout(() => {
      markSynced();
      setSyncing(false);
      setJustSynced(true);
      setTimeout(() => setJustSynced(false), 1500);
    }, 700);
  };

  const path = location.pathname;
  const isActive = (p: string) => (p === "/" ? path === "/" : path.startsWith(p));

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top status banner */}
      <div
        className={`sticky top-0 z-40 w-full border-b-2 px-4 py-2 flex items-center justify-between text-sm font-bold uppercase tracking-wide ${
          !online
            ? "bg-accent text-accent-foreground border-border-strong"
            : pending > 0
              ? "bg-secondary text-primary border-primary"
              : "bg-card text-muted-foreground border-border"
        }`}
      >
        <div className="flex items-center gap-2">
          {online ? <Wifi className="h-4 w-4" strokeWidth={3} /> : <WifiOff className="h-4 w-4" strokeWidth={3} />}
          <span>
            {!online
              ? "Offline — Saving Locally"
              : pending > 0
                ? `Online — ${pending} Records to Sync`
                : justSynced
                  ? "Sync Complete"
                  : "Online — All Synced"}
          </span>
        </div>
        <span className="font-mono text-xs">{inside} INSIDE</span>
      </div>

      <main className="flex-1 pb-24">{children}</main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t-2 border-border-strong h-[72px] grid grid-cols-4">
        <NavTab to="/" active={isActive("/") && !path.startsWith("/new") && !path.startsWith("/admin")} icon={<ListChecks strokeWidth={2.5} />} label="List" />
        <NavTab to="/new" active={isActive("/new")} icon={<UserPlus strokeWidth={2.5} />} label="New" highlight />
        <button
          onClick={handleSync}
          className={`relative flex flex-col items-center justify-center gap-1 border-r-2 border-border ${
            pending > 0 && online ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <RefreshCw className={`h-6 w-6 ${syncing ? "animate-spin" : ""}`} strokeWidth={2.5} />
          <span className="text-xs font-bold uppercase">Sync</span>
          {pending > 0 && (
            <span className="absolute top-2 right-1/2 translate-x-6 bg-accent text-accent-foreground text-xs font-mono font-bold px-1.5 py-0.5 border-2 border-border-strong rounded-full min-w-[24px] text-center">
              {pending}
            </span>
          )}
        </button>
        <NavTab to="/admin" active={isActive("/admin")} icon={<ShieldCheck strokeWidth={2.5} />} label="Admin" />
      </nav>
    </div>
  );
}

function NavTab({
  to,
  active,
  icon,
  label,
  highlight,
}: {
  to: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  highlight?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`relative flex flex-col items-center justify-center gap-1 border-r-2 border-border ${
        active ? "text-primary" : "text-muted-foreground"
      } ${highlight && !active ? "bg-secondary" : ""}`}
    >
      {active && <span className="absolute top-0 left-2 right-2 h-1 bg-primary" />}
      <div className="h-6 w-6">{icon}</div>
      <span className="text-xs font-bold uppercase">{label}</span>
    </Link>
  );
}