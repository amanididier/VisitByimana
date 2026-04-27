import { Link, useLocation } from "@tanstack/react-router";
import { ClipboardList, Users } from "lucide-react";
import { formatHeaderDate } from "@/lib/visitor-store";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const path = location.pathname;
  const today = formatHeaderDate();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
      {/* Header bar */}
      <header
        className="sticky top-0 z-40 w-full px-4 h-12 flex items-center justify-between"
        style={{ backgroundColor: "#1A6B4A" }}
      >
        <h1 className="text-white" style={{ fontSize: 16, fontWeight: 500 }}>
          Visit Byimana
        </h1>
        <span
          className="text-white"
          style={{ fontSize: 12, fontWeight: 400, opacity: 0.9 }}
        >
          {today}
        </span>
      </header>

      <main className="flex-1 pb-[60px]">{children}</main>

      {/* Bottom nav — 2 tabs */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-2"
        style={{
          backgroundColor: "#FFFFFF",
          borderTop: "1px solid #E5EDE9",
          height: 60,
        }}
      >
        <NavTab to="/" active={path === "/"} icon={<ClipboardList size={20} strokeWidth={2} />} label="Check In" />
        <NavTab to="/visitors" active={path.startsWith("/visitors")} icon={<Users size={20} strokeWidth={2} />} label="Visitors" />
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
  to: "/" | "/visitors";
  active: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="relative flex flex-col items-center justify-center gap-1"
      style={{
        color: active ? "#1A6B4A" : "#6B7280",
        fontSize: 12,
        fontWeight: 500,
        height: 60,
      }}
    >
      {active && (
        <span
          className="absolute top-0 left-0 right-0"
          style={{ height: 2, backgroundColor: "#1A6B4A" }}
        />
      )}
      {icon}
      <span>{label}</span>
    </Link>
  );
}