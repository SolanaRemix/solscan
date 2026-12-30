import { Link, createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/solscan/shell";
import { short } from "@/components/solscan/format";
import { useSession } from "@/components/solscan/store";

export const Route = createFileRoute("/watch")({ component: WatchPage });

function WatchPage() {
  const watch = useSession((state) => state.watch);
  const toggleWatch = useSession((state) => state.toggleWatch);
  return (
    <Shell>
      <p className="kicker">Watchlist</p>
      <h1 className="mt-2 text-2xl font-semibold">Mints saved on this device</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">This list lives in the browser. It does not alert you, and it is not an account.</p>
      {watch.length ? (
        <ul className="mt-4 grid gap-2">
          {watch.map((item) => (
            <li key={item.mint} className="card flex items-center justify-between gap-3 p-3">
              <Link to="/asset" search={{ mint: item.mint }} className="min-w-0">
                <span className="block truncate font-semibold">{item.symbol}</span>
                <span className="block truncate text-xs text-muted">{item.name} · {short(item.mint, 4, 4)}</span>
              </Link>
              <button type="button" className="btn btn-ghost shrink-0" onClick={() => toggleWatch(item)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted">No mints yet. Open a token and choose Watch mint.</p>
      )}
      <Link to="/scan" search={{ q: "" }} className="btn btn-primary mt-4">
        Scan a mint
      </Link>
    </Shell>
  );
}
