import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { t as ConnectPanel } from "./connect-panel-qiiojY4U.mjs";
import { a as money, c as signedPct, f as useWallet, n as ago, s as short, t as Shell } from "./shell-2YTwhOF3.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as usePortfolio, i as quantumGauges, t as nftBook } from "./use-portfolio-qsZZ-tQZ.mjs";
import { a as splitWealth, i as WindowSwitch, t as HoldingRow } from "./wealth-hYcyzada.mjs";
import { t as Gauge } from "./gauge-D12kQUR6.mjs";
import { c as fetchTicker } from "./api-BzxNyMsW.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Is8cKfPz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function QuantumOverview({ report, phase, error, onRefresh, now, fetchedAt, preview }) {
	const [windowId, setWindowId] = (0, import_react.useState)("5m");
	if (phase === "loading" && !report) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker scan-dot",
			children: "Reading wallet"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: preview?.ok ? `${preview.discovered} assets found.` : "Waiting for this address."
		})]
	});
	if ((phase === "error" || report?.ok === false) && !report?.assets.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Wallet unread"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-amber",
				children: error ?? report?.error ?? "The chain or a price source failed."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-primary mt-4",
				onClick: onRefresh,
				children: "Try again"
			})
		]
	});
	if (!report) return null;
	const health = quantumGauges(report).find((gauge) => gauge.id === "health");
	const wealth = splitWealth(report.assets);
	const nfts = nftBook(report.assets);
	const critical = report.assets.reduce((sum, asset) => sum + asset.alerts.critical, 0);
	const review = report.assets.reduce((sum, asset) => sum + asset.alerts.high + asset.alerts.medium, 0);
	const issues = report.assets.filter((asset) => asset.alerts.critical + asset.alerts.high + asset.alerts.medium > 0).length;
	const clear = report.ok && health?.value != null && critical + review === 0;
	const riskTone = critical > 0 ? "text-ember" : review > 0 ? "text-amber" : clear ? "text-good" : "text-faint";
	const headline = wealth.confirmedUsd > 0 ? wealth.confirmedUsd : null;
	const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 6e4 - now) / 1e3));
	const age = report.timing.priceObservedAt ? now - new Date(report.timing.priceObservedAt).getTime() : null;
	const tape = report.timing.rpcStatus === "down" ? "OFFLINE" : age != null && age > 18e4 ? "STALE" : "DELAYED";
	const holdings = report.assets.filter((asset) => asset.kind !== "nft").slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kicker",
							children: headline == null ? "No cross-checked total" : "Market-supported"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: tape === "OFFLINE" ? "text-xs text-ember" : tape === "STALE" ? "text-xs text-amber" : "text-xs text-muted",
							children: tape
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 font-mono text-4xl font-semibold tracking-tight ${headline == null ? "text-amber" : "text-cyan"}`,
						children: headline == null ? "—" : money(headline)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 font-mono text-sm ${!wealth.changeReliable ? "text-faint" : (wealth.change24hPct ?? 0) < 0 ? "text-ember" : "text-good"}`,
						children: wealth.changeReliable ? `24h ${signedPct(wealth.change24hPct)}` : "24h —"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip$1, {
								label: "Single source",
								value: money(wealth.estimatedUsd)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip$1, {
								label: "Illiquid",
								value: money(wealth.illiquidUsd)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip$1, {
								label: "Disputed",
								value: money(wealth.disputedUsd)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip$1, {
								label: "Unpriced",
								value: String(wealth.unpriced)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip$1, {
								label: "Next",
								value: next == null ? "—" : `${next}s`
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "card flex flex-col items-center px-2 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: health?.value ?? null,
							label: "Health",
							compact: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-center text-xs text-muted",
							children: health?.value == null ? "Unknown" : health.category
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "card flex flex-col items-center justify-center px-2 py-3 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "kicker",
								children: "Risk"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `mt-2 font-mono text-3xl font-semibold ${riskTone}`,
								children: critical + review
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-faint",
								children: [critical, " critical"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/security",
						className: "card flex flex-col items-center justify-center px-2 py-3 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "kicker",
								children: "Action"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `mt-2 font-mono text-3xl font-semibold ${riskTone}`,
								children: issues
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-faint",
								children: "to review"
							})
						]
					})
				]
			}),
			report.coverage.remaining > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-amber",
				children: [report.coverage.remaining, " holdings were discovered and not fully analyzed. Their value is not in the total. See Portfolio for the reason."]
			}) : null,
			nfts.count ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/nft",
				search: { q: "" },
				className: "card flex items-center justify-between px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm",
					children: "NFTs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-faint",
							children: [nfts.none, " none"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-amber",
							children: [
								" · ",
								nfts.quote,
								" unverified"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-ember",
							children: [
								" · ",
								nfts.spam,
								" spam"
							]
						})
					]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WindowSwitch, {
					value: windowId,
					onChange: setWindowId
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost shrink-0",
					onClick: onRefresh,
					children: "Refresh"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3",
				children: holdings.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HoldingRow, {
					asset,
					windowId,
					now
				}, asset.mint))
			})
		]
	});
}
function Chip$1({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "rounded-lg border border-line bg-ink px-2 py-1 text-faint",
		children: [
			label,
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-fg",
				children: value
			})
		]
	});
}
function useTicker() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		let timer = 0;
		const load = async () => {
			try {
				const next = await fetchTicker();
				if (!cancel) {
					setRows(next);
					setError(null);
				}
			} catch (err) {
				if (!cancel) setError(err instanceof Error ? err.message : "Ticker unavailable");
			}
		};
		const arm = () => {
			window.clearTimeout(timer);
			if (document.visibilityState === "hidden") return;
			timer = window.setTimeout(() => {
				load().finally(arm);
			}, 6e4);
		};
		load().finally(arm);
		const onVisibility = () => {
			if (document.visibilityState === "hidden") window.clearTimeout(timer);
			else load().finally(arm);
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			cancel = true;
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);
	return {
		rows,
		error
	};
}
function Home() {
	const manual = useSession((s) => s.manualAddress);
	const setManual = useSession((s) => s.setManualAddress);
	const { wallet, walletName, disconnect } = useWallet();
	const address = manual ?? wallet;
	const scan = usePortfolio(address);
	const ticker = useTicker();
	const mode = manual ? "Read-only address" : walletName ? `Connected ${walletName}` : null;
	const [copied, setCopied] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold leading-tight",
				children: "Overview"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-faint",
				children: ticker.rows[0]?.status ?? "DELAYED"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tape, {
			rows: ticker.rows,
			assets: scan.report?.assets ?? [],
			now: scan.now,
			error: ticker.error
		}),
		address && mode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex items-center justify-between gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "min-w-0 text-sm text-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs uppercase tracking-wide text-cyan",
						children: mode
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block truncate font-mono",
						children: short(address, 6, 6)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost shrink-0",
					onClick: () => {
						navigator.clipboard.writeText(address).then(() => setCopied(true), () => setCopied(false));
					},
					children: copied ? "Copied" : "Copy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost shrink-0",
					onClick: () => {
						if (manual) setManual(null);
						else disconnect();
					},
					children: "Disconnect"
				})
			]
		}) : null,
		address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantumOverview, {
			report: scan.report,
			phase: scan.phase,
			error: scan.error,
			onRefresh: scan.refresh,
			now: scan.now,
			fetchedAt: scan.fetchedAt,
			preview: scan.preview
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectPanel, {})
	] });
}
function Tape({ rows, assets, now, error }) {
	const seen = new Set(rows.map((row) => row.symbol));
	const extras = assets.filter((asset) => asset.kind !== "nft" && asset.symbol && !seen.has(asset.symbol) && (asset.valueUsd != null || asset.price.change24h != null)).slice().sort((a, b) => Math.abs(b.price.change24h ?? 0) - Math.abs(a.price.change24h ?? 0)).slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "card mt-4 overflow-hidden p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-3 overflow-x-auto",
			children: [
				rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					symbol: row.symbol,
					usd: row.usd,
					change: row.change24h,
					status: row.status,
					when: row.observedAt ? ago(row.observedAt) : "—"
				}, row.mint)),
				extras.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					symbol: asset.symbol,
					usd: asset.price.usd,
					change: asset.price.change24h,
					status: holdingStatus(asset, now),
					when: asset.price.observedAt ? ago(asset.price.observedAt) : "—"
				}, asset.mint)),
				!rows.length && !extras.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: error ?? "Waiting for Jupiter…"
				}) : null
			]
		})
	});
}
function holdingStatus(asset, now) {
	if (asset.price.usd == null) return "OFFLINE";
	const age = now - new Date(asset.price.observedAt).getTime();
	if (asset.price.freshness === "stale" || age > 18e4) return "STALE";
	return "DELAYED";
}
function Chip({ symbol, usd, change, status, when }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-32 rounded-lg border border-line bg-ink px-3 py-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-faint",
					children: symbol
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: status === "OFFLINE" ? "text-xs text-ember" : status === "STALE" ? "text-xs text-amber" : "text-xs text-muted",
					children: status
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-mono text-lg text-cyan",
				children: usd == null ? "—" : money(usd)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					signedPct(change),
					" · ",
					when
				]
			})
		]
	});
}
export { Home as component };
