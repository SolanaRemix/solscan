import { Link, createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/solscan/shell";

export const Route = createFileRoute("/desk")({ component: DeskPage });

const tools = [
  { to: "/", label: "Overview", detail: "Value, gauges, and the market tape." },
  { to: "/portfolio", label: "Portfolio", detail: "Every discovered holding and its buy/sell scale." },
  { to: "/security", label: "Security", detail: "Findings with evidence, not a promise of safety." },
  { to: "/scan", label: "Token scanner", detail: "Mint identity, authorities, and external notes." },
  { to: "/liquidity", label: "Liquidity", detail: "Reported depth versus position size. Locks are not assumed." },
  { to: "/nft", label: "NFTs", detail: "Collection stance. No invented sale price." },
  { to: "/wallet", label: "Accounts", detail: "Balance, empty accounts, and a short signature window." },
  { to: "/radar", label: "Market intelligence", detail: "Public program radar. Not a price forecast." },
  { to: "/watch", label: "Watchlist", detail: "Mints you save in this browser." },
  { to: "/sources", label: "Data sources", detail: "Which providers answered, and which are not configured." },
  { to: "/settings", label: "Settings", detail: "Read-only rules, fees, and install notes." },
  { to: "/admin", label: "System health", detail: "Operator page is read-only. No accounts are wired." },
] as const;

function DeskPage() {
  return (
    <Shell>
      <p className="kicker">Command</p>
      <h1 className="mt-2 text-2xl font-semibold">Every working desk</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Each item opens a real screen. Missing providers stay marked not configured.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {tools.map((tool) => (
          <li key={tool.to}>
            <ToolLink to={tool.to} label={tool.label} detail={tool.detail} />
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function ToolLink({ to, label, detail }: { to: (typeof tools)[number]["to"]; label: string; detail: string }) {
  if (to === "/nft") {
    return (
      <Link to="/nft" search={{ q: "" }} className="card block min-h-20 p-3">
        <span className="font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-muted">{detail}</span>
      </Link>
    );
  }
  if (to === "/wallet") {
    return (
      <Link to="/wallet" search={{ address: "" }} className="card block min-h-20 p-3">
        <span className="font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-muted">{detail}</span>
      </Link>
    );
  }
  if (to === "/scan") {
    return (
      <Link to="/scan" search={{ q: "" }} className="card block min-h-20 p-3">
        <span className="font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-muted">{detail}</span>
      </Link>
    );
  }
  return (
    <Link to={to} className="card block min-h-20 p-3">
      <span className="font-semibold">{label}</span>
      <span className="mt-1 block text-sm text-muted">{detail}</span>
    </Link>
  );
}
