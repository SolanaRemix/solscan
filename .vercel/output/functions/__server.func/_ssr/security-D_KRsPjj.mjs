import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as ConnectPanel } from "./connect-panel-CC5i1k0Q.mjs";
import { t as Gauge } from "./gauge-D12kQUR6.mjs";
import { D as useWallet, t as Shell } from "./shell-DLDPZbzJ.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { a as usePortfolio, i as quantumGauges } from "./use-portfolio-B78Ff8DS.mjs";
// node_modules/.nitro/vite/services/ssr/assets/security-D_KRsPjj.js
var import_jsx_runtime = require_jsx_runtime();
function SecurityPage() {
	const wallet = useWallet().wallet;
	const address = useSession((s) => s.manualAddress) ?? wallet;
	const scan = usePortfolio(address);
	const report = scan.report;
	const gauges = report ? quantumGauges(report) : [];
	const findings = report ? report.assets.flatMap((asset) => asset.findings.map((finding) => ({
		asset,
		finding
	}))).sort((a, b) => rank(b.finding.severity) - rank(a.finding.severity)) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Security"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Evidence, not a promise"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Each gauge uses only what the scan actually returned. A missing warning is not proof of safety."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/scan",
			search: { q: "" },
			className: "mt-3 inline-flex text-sm text-cyan",
			children: "Investigate one mint"
		}),
		!address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectPanel, {}) : scan.phase === "loading" && !report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "glass mt-5 p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker scan-dot",
				children: "Reading wallet"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Security evidence is hidden until this address returns."
			})]
		}) : report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-5 grid gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
				children: gauges.map((gauge) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: gauge.value,
							label: gauge.label,
							compact: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: gauge.category
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-faint",
								children: [
									"Confidence ",
									Math.round(gauge.confidence * 100),
									"% · ",
									new Date(report.checkedAt).toLocaleTimeString()
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-1 text-sm text-muted",
						children: gauge.factors.map((factor) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: factor }, factor))
					})]
				}, gauge.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Findings"
					}),
					findings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-4",
						children: findings.slice(0, 24).map(({ asset, finding }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "border-t border-line pt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/asset",
								search: { mint: asset.mint },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium",
											children: asset.symbol
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: finding.severity === "CRITICAL" ? "text-xs text-ember" : finding.severity === "HIGH" ? "text-xs text-amber" : "text-xs text-muted",
											children: finding.severity
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm",
										children: finding.evidence
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted",
										children: [
											"Why it matters: ",
											finding.category,
											". Confidence ",
											Math.round(finding.confidence * 100),
											"%. Source: ",
											finding.source,
											"."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-faint",
										children: ["Next: ", finding.action]
									})
								]
							})
						}, `${asset.mint}-${finding.id}`))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "No findings were attached. That does not mean every asset is safe."
					}),
					findings.length > 24 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-xs text-faint",
						children: [findings.length - 24, " more findings stay on the individual asset pages."]
					}) : null
				]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-amber",
			children: scan.error ?? "No report yet."
		})
	] });
}
function rank(severity) {
	if (severity === "CRITICAL") return 5;
	if (severity === "HIGH") return 4;
	if (severity === "MEDIUM") return 3;
	if (severity === "LOW") return 2;
	return 1;
}
export { SecurityPage as component };
