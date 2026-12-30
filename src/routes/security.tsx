import { Link, createFileRoute } from "@tanstack/react-router";
import { ConnectPanel } from "@/components/solscan/connect-panel";
import { Gauge } from "@/components/solscan/gauge";
import { Shell } from "@/components/solscan/shell";
import { useSession } from "@/components/solscan/store";
import { usePortfolio } from "@/components/solscan/use-portfolio";
import { useWallet } from "@/components/solscan/use-wallet";
import { quantumGauges } from "@/engine/scoring/quantum";

export const Route = createFileRoute("/security")({ component: SecurityPage });

function SecurityPage() {
  const wallet = useWallet().wallet;
  const manual = useSession((s) => s.manualAddress);
  const address = manual ?? wallet;
  const scan = usePortfolio(address);
  const report = scan.report;
  const gauges = report ? quantumGauges(report) : [];
  const findings = report
    ? report.assets.flatMap((asset) => asset.findings.map((finding) => ({ asset, finding }))).sort((a, b) => rank(b.finding.severity) - rank(a.finding.severity))
    : [];

  return (
    <Shell>
      <p className="kicker">Security</p>
      <h1 className="mt-2 text-2xl font-semibold">Evidence, not a promise</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Each gauge uses only what the scan actually returned. A missing warning is not proof of safety.</p>
      <Link to="/scan" search={{ q: "" }} className="mt-3 inline-flex text-sm text-cyan">
        Investigate one mint
      </Link>
      {!address ? (
        <ConnectPanel />
      ) : scan.phase === "loading" && !report ? (
        <section className="glass mt-5 p-5">
          <p className="kicker scan-dot">Reading wallet</p>
          <p className="mt-2 text-sm text-muted">Security evidence is hidden until this address returns.</p>
        </section>
      ) : report ? (
        <div className="mt-5 grid gap-4">
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {gauges.map((gauge) => (
              <article key={gauge.id} className="card p-4">
                <div className="flex items-center gap-3">
                  <Gauge value={gauge.value} label={gauge.label} compact />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{gauge.category}</p>
                    <p className="text-xs text-faint">Confidence {Math.round(gauge.confidence * 100)}% · {new Date(report.checkedAt).toLocaleTimeString()}</p>
                  </div>
                </div>
                <ul className="mt-3 grid gap-1 text-sm text-muted">
                  {gauge.factors.map((factor) => (
                    <li key={factor}>{factor}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
          <section className="card p-4">
            <h2 className="text-base font-semibold">Findings</h2>
            {findings.length ? (
              <ul className="mt-3 grid gap-4">
                {findings.slice(0, 24).map(({ asset, finding }) => (
                  <li key={`${asset.mint}-${finding.id}`} className="border-t border-line pt-3">
                    <Link to="/asset" search={{ mint: asset.mint }}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">{asset.symbol}</span>
                        <span className={finding.severity === "CRITICAL" ? "text-xs text-ember" : finding.severity === "HIGH" ? "text-xs text-amber" : "text-xs text-muted"}>
                          {finding.severity}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{finding.evidence}</p>
                      <p className="mt-1 text-xs text-muted">Why it matters: {finding.category}. Confidence {Math.round(finding.confidence * 100)}%. Source: {finding.source}.</p>
                      <p className="mt-1 text-xs text-faint">Next: {finding.action}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No findings were attached. That does not mean every asset is safe.</p>
            )}
            {findings.length > 24 ? <p className="mt-3 text-xs text-faint">{findings.length - 24} more findings stay on the individual asset pages.</p> : null}
          </section>
        </div>
      ) : (
        <p className="mt-4 text-sm text-amber">{scan.error ?? "No report yet."}</p>
      )}
    </Shell>
  );
}

function rank(severity: string) {
  if (severity === "CRITICAL") return 5;
  if (severity === "HIGH") return 4;
  if (severity === "MEDIUM") return 3;
  if (severity === "LOW") return 2;
  return 1;
}
