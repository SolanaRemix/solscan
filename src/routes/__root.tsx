import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { WalletKit } from "@/components/solscan/wallet-kit";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const APP_NAME = "SOLSCAN Quantum";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: APP_NAME },
      {
        name: "description",
        content: "Solana portfolio intelligence. Real balances, source-backed prices, and explainable security scores.",
      },
      { name: "theme-color", content: "#07060C" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <WalletKit>
            <Outlet />
          </WalletKit>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
