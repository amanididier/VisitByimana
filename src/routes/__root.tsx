import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { PWASetup } from "@/components/PWASetup";
import { I18nProvider } from "@/lib/i18n";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Visit Byimana — School E-Gate" },
      { name: "description", content: "Digital visitor logbook for school security guards. Mobile-first, offline-capable e-gate management for Ecole Des Sciences Byimana." },
      { name: "author", content: "Visit Byimana" },
      { name: "theme-color", content: "#1A6B4A" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "ByimanaGate" },
      { name: "mobile-web-app-capable", content: "yes" },
      { property: "og:title", content: "Visit Byimana — School E-Gate" },
      { property: "og:description", content: "Digital visitor logbook for school security guards. Mobile-first, offline-capable e-gate management for Ecole Des Sciences Byimana." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "Visit Byimana — School E-Gate" },
      { name: "twitter:description", content: "Digital visitor logbook for school security guards. Mobile-first, offline-capable e-gate management for Ecole Des Sciences Byimana." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0d671f8c-4ddd-46c4-9d56-ac547d7b5403/id-preview-1cb6a1a6--420ac4fd-dc35-4951-be05-7ad5641b03c3.lovable.app-1777357210022.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0d671f8c-4ddd-46c4-9d56-ac547d7b5403/id-preview-1cb6a1a6--420ac4fd-dc35-4951-be05-7ad5641b03c3.lovable.app-1777357210022.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <I18nProvider>
      <Outlet />
      <PWASetup />
      <Toaster position="bottom-center" />
    </I18nProvider>
  );
}
