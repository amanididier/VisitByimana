import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LogOut, UserPlus, LogIn, Shield } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import {
  useActiveGuard,
  useGuards,
  registerGuard,
  loginGuard,
  setActiveGuard,
} from "@/lib/guard-store";

function formatRwPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  const prefix = digits.slice(0, 3);
  if (["078", "072", "073", "079"].includes(prefix)) {
    return digits.slice(0, 10);
  }
  return digits;
}

export const Route = createFileRoute("/guards")({
  head: () => ({
    meta: [
      { title: "Guards — Visit Byimana" },
      { name: "description", content: "Sign in or register a school guard." },
    ],
  }),
  component: GuardsPage,
});

function GuardsPage() {
  const { guard } = useActiveGuard();
  const { guards, refresh } = useGuards();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || pin.length < 4) {
      toast.error("Name and 4-digit PIN are required");
      return;
    }
    setBusy(true);
    try {
      const g =
        mode === "login"
          ? await loginGuard(name, pin)
          : await registerGuard(name, pin, phone, email);
      setActiveGuard(g);
      toast.success(`Welcome, ${g.name}`);
      setName(""); setPin(""); setPhone(""); setEmail("");
      refresh();
    } catch (err: any) {
      toast.error(err?.message || "Could not sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppLayout>
      <div className="px-4 py-5">
        {guard ? (
          <div className="bg-card border border-[var(--color-border)] rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[var(--color-surface-alt)] text-primary flex items-center justify-center">
                <Shield size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-semibold text-foreground truncate">
                  {guard.name}
                </div>
                <div className="text-[12px] text-muted-foreground">
                  Signed in as guard
                </div>
              </div>
              <button
                onClick={() => { setActiveGuard(null); toast("Signed out"); }}
                className="inline-flex items-center gap-1 text-[13px] text-foreground border border-[var(--color-border)] rounded-lg px-3 h-9"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-[22px] font-semibold text-foreground">
              {mode === "login" ? "Sign in as guard" : "Register a new guard"}
            </h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Each check-in will be tagged with your name.
            </p>

            <form onSubmit={onSubmit} className="mt-4 space-y-3">
              <div>
                <label className="field-label">Guard name</label>
                <input
                  className="field-input"
                  placeholder="e.g. Jean Bosco"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">4-digit PIN</label>
                <input
                  className="field-input"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              {mode === "register" && (
                <div>
                  <label className="field-label">Phone (optional)</label>
                  <input
                    className="field-input"
                    inputMode="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(formatRwPhone(e.target.value))}
                  />
                </div>
              )}
              {mode === "register" && (
                <div>
                  <label className="field-label">Email (optional)</label>
                  <input
                    className="field-input"
                    type="email"
                    inputMode="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}

              <button type="submit" disabled={busy} className="btn-primary mt-2">
                {mode === "login" ? <LogIn size={16} className="mr-2" /> : <UserPlus size={16} className="mr-2" />}
                {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
              </button>
            </form>

            <button
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="mt-3 text-[13px] text-primary font-medium"
            >
              {mode === "login" ? "New here? Register a guard" : "Already registered? Sign in"}
            </button>
          </>
        )}

        <h2 className="mt-8 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          All guards ({guards.length})
        </h2>
        <div className="space-y-2">
          {guards.length === 0 && (
            <p className="text-[13px] text-muted-foreground">No guards yet.</p>
          )}
          {guards.map((g) => (
            <div
              key={g.id}
              className="bg-card border border-[var(--color-border)] rounded-xl px-4 py-3 flex items-center justify-between"
            >
              <div className="text-[14px] font-medium text-foreground">{g.name}</div>
              {g.phone && (
                <div className="text-[12px] text-muted-foreground">{g.phone}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
