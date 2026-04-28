import { Link, useLocation } from "@tanstack/react-router";
import { Home, ClipboardList, Users, Wifi, WifiOff, CloudOff, Shield, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatHeaderDate } from "@/lib/visitor-store";
import { useActiveGuard } from "@/lib/guard-store";

export function AppLayout({
  children,
  pendingCount = 0,
}: {
  children: React.ReactNode;
  pendingCount?: number;
}) {
  const location = useLocation();
  const path = location.pathname;
  const today = formatHeaderDate();
  const { guard } = useActiveGuard();

  // Default to true on first render to match SSR; update on mount.
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
      <header className="sticky top-0 z-40 w-full px-4 h-12 flex items-center justify-between bg-primary text-primary-foreground">
        <Link to="/" className="text-[16px] font-semibold tracking-tight">
          Visit Byimana
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-[12px] opacity-90">{today}</span>
          <Link
            to="/guards"
            className="text-[11px] font-medium px-2 h-6 inline-flex items-center rounded-full bg-white/15"
            title={guard ? `Signed in as ${guard.name}` : "Sign in"}
          >
            {guard ? guard.name.split(" ")[0] : "Sign in"}
          </Link>
          <span
            title={online ? "Online" : "Offline — saving locally"}
            className="flex items-center gap-1 text-[11px] opacity-95"
          >
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}
          </span>
        </div>
      </header>

      {pendingCount > 0 && (
        <div className="bg-amber-100 text-amber-900 text-[12px] font-medium px-4 py-1.5 flex items-center gap-2 border-b border-amber-200">
          <CloudOff size={13} />
          {pendingCount} record{pendingCount === 1 ? "" : "s"} waiting to sync
        </div>
      )}

      <main className="flex-1 pb-[60px] w-full max-w-[640px] mx-auto">{children}</main>

      <footer className="text-center text-[11px] text-muted-foreground py-3 px-4 mb-[60px]">
        Built with love by ICT-club to ES-Byimana
      </footer>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 bg-card"
        style={{ borderTop: "1px solid var(--color-border)", height: 60 }}
      >
        <NavTab to="/" active={path === "/"} icon={<Home size={20} strokeWidth={2} />} label="Home" />
        <NavTab to="/check-in" active={path.startsWith("/check-in")} icon={<ClipboardList size={20} strokeWidth={2} />} label="Check In" />
        <NavTab to="/visitors" active={path.startsWith("/visitors")} icon={<Users size={20} strokeWidth={2} />} label="Visitors" />
        <NavTab to="/report" active={path.startsWith("/report")} icon={<BarChart3 size={20} strokeWidth={2} />} label="Report" />
        <NavTab to="/guards" active={path.startsWith("/guards")} icon={<Shield size={20} strokeWidth={2} />} label="Guards" />
      </nav>
    </div>
  );
}

function NavTab({
  to,
  active,
  icon,
  label,
}: {
  to: "/" | "/check-in" | "/visitors" | "/report" | "/guards";
  active: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="relative flex flex-col items-center justify-center gap-1"
      style={{
        color: active ? "var(--color-primary)" : "#6B7280",
        fontSize: 12,
        fontWeight: 500,
        height: 60,
      }}
    >
      {active && (
        <span
          className="absolute top-0 left-0 right-0 bg-primary"
          style={{ height: 2 }}
        />
      )}
      {icon}
      <span>{label}</span>
    </Link>
  );
}
