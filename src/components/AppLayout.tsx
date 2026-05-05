import { Link, useLocation } from "@tanstack/react-router";
import { Home, ClipboardList, Users, Wifi, WifiOff, CloudOff, RefreshCw, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { formatHeaderDate } from "@/lib/visitor-store";
import { useActiveGuard } from "@/lib/guard-store";
import { useI18n } from "@/lib/i18n";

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
  const { lang, setLang, t } = useI18n();

  // Default to true on first render to match SSR; update on mount.
  const [online, setOnline] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [justSynced, setJustSynced] = useState(false);
  useEffect(() => {
    setMounted(true);
    setOnline(navigator.onLine);
    const on = () => {
      setOnline(true);
      setSyncing(true);
      window.setTimeout(() => setSyncing(false), 2500);
    };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (syncing && pendingCount === 0) {
      const id = window.setTimeout(() => {
        setSyncing(false);
        setJustSynced(true);
        window.setTimeout(() => setJustSynced(false), 1800);
      }, 600);
      return () => window.clearTimeout(id);
    }
  }, [syncing, pendingCount]);

  // Track previous pendingCount; if it drops to zero, briefly show "Synced".
  useEffect(() => {
    if (!mounted) return;
    if (online && pendingCount === 0 && !syncing) return;
  }, [mounted, online, pendingCount, syncing]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased">
      <header className="sticky top-0 z-40 w-full px-4 h-12 flex items-center justify-between bg-primary text-primary-foreground">
        <Link to="/" className="text-[16px] font-semibold tracking-tight">
          {t("appName")}
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLang(lang === "en" ? "rw" : "en")}
            className="text-[11px] font-semibold px-2 h-6 inline-flex items-center rounded-full bg-white/15"
            title="Hindura ururimi / Change language"
            aria-label="Toggle language"
          >
            {lang === "en" ? "RW" : "EN"}
          </button>
          <span className="text-[12px] opacity-90 hidden xs:inline sm:inline">{today}</span>
          <Link
            to="/guards"
            className="text-[11px] font-medium px-2 h-6 inline-flex items-center rounded-full bg-white/15"
            title={guard ? `${t("loggingAs")} ${guard.name}` : t("signIn")}
          >
            {guard ? guard.name.split(" ")[0] : t("signIn")}
          </Link>
          <span
            title={online ? t("online") : t("offlineHint")}
            className="flex items-center gap-1 text-[11px] opacity-95"
          >
            {!mounted || online ? <Wifi size={14} /> : <WifiOff size={14} />}
          </span>
        </div>
      </header>

      {mounted && !online && (
        <div className="bg-amber-100 text-amber-900 text-[12.5px] font-medium px-4 py-2 flex items-center gap-2 border-b border-amber-200">
          <CloudOff size={14} />
          {t("offlineBanner")}
          {pendingCount > 0 && (
            <span className="ml-auto opacity-80">{pendingCount} {t("pending")}</span>
          )}
        </div>
      )}
      {mounted && online && (syncing || pendingCount > 0) && (
        <div className="bg-emerald-100 text-emerald-900 text-[12.5px] font-medium px-4 py-2 flex items-center gap-2 border-b border-emerald-200">
          <RefreshCw size={14} className="animate-spin" />
          {t("syncing")} {pendingCount > 0 ? `${pendingCount} ${pendingCount === 1 ? t("record") : t("records")}` : "…"}
        </div>
      )}
      {mounted && online && justSynced && pendingCount === 0 && !syncing && (
        <div className="bg-emerald-50 text-emerald-800 text-[12.5px] font-medium px-4 py-2 flex items-center gap-2 border-b border-emerald-100">
          <Check size={14} />
          {t("synced")}
        </div>
      )}

      <main className="flex-1 pb-[60px] w-full max-w-[640px] mx-auto">{children}</main>

      <footer className="text-center text-[11px] text-muted-foreground py-3 px-4 mb-[60px]">
        {t("footer")}
      </footer>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-3 bg-card"
        style={{ borderTop: "1px solid var(--color-border)", height: 60 }}
      >
        <NavTab to="/" active={path === "/"} icon={<Home size={20} strokeWidth={2} />} label={t("navHome")} />
        <NavTab to="/check-in" active={path.startsWith("/check-in")} icon={<ClipboardList size={20} strokeWidth={2} />} label={t("navCheckIn")} />
        <NavTab to="/visitors" active={path.startsWith("/visitors")} icon={<Users size={20} strokeWidth={2} />} label={t("navVisitors")} />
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
