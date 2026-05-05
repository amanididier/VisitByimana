import { useEffect, useState } from "react";
import { Wifi, Download, CheckCircle2 } from "lucide-react";

const FLAG = "visitbyimana_installed";

export function PWASetup() {
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined") return;

    // Register service worker (production only — dev/preview iframes skip).
    const isInIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
    const host = window.location.hostname;
    const isPreview =
      host.includes("id-preview--") || host.includes("lovableproject.com");

    if ("serviceWorker" in navigator && !isInIframe && !isPreview) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
    } else if ("serviceWorker" in navigator && (isInIframe || isPreview)) {
      // Clean up any stale SW from earlier sessions in preview.
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => r.unregister()))
        .catch(() => {});
    }

    if (!isInIframe && !isPreview && !localStorage.getItem(FLAG)) {
      setShow(true);
    }
  }, []);

  if (!mounted || !show) return null;

  const handleInstall = async () => {
    setInstalling(true);
    try {
      // Warm the cache by fetching key URLs through the SW.
      const urls = ["/", "/check-in", "/visitors", "/manifest.json"];
      await Promise.all(
        urls.map((u) => fetch(u, { cache: "reload" }).catch(() => null)),
      );
      // Give SW a moment to populate.
      await new Promise((r) => setTimeout(r, 600));
      localStorage.setItem(FLAG, "true");
      setShow(false);
      window.location.href = "/check-in";
    } catch {
      localStorage.setItem(FLAG, "true");
      setShow(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col px-6 py-10">
      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
          <Download size={28} />
        </div>
        <h1 className="text-[24px] font-semibold text-foreground text-balance">
          One-time setup needed
        </h1>
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed">
          Please make sure you have WiFi right now. The app will download
          everything it needs to work offline. This only happens once.
        </p>
        <ul className="mt-6 space-y-2 text-left text-[13.5px] text-muted-foreground w-full">
          <li className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-primary shrink-0" />
            Works offline forever after this
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-primary shrink-0" />
            Records sync automatically when online
          </li>
          <li className="flex items-center gap-2">
            <Wifi size={16} className="text-primary shrink-0" />
            Takes about 10 seconds
          </li>
        </ul>
      </div>
      <button
        onClick={handleInstall}
        disabled={installing}
        className="btn-primary"
      >
        {installing ? "Setting up…" : "I have WiFi — set up now"}
      </button>
      <button
        onClick={() => {
          localStorage.setItem(FLAG, "true");
          setShow(false);
        }}
        className="mt-3 text-[12.5px] text-muted-foreground underline"
      >
        Skip for now
      </button>
    </div>
  );
}