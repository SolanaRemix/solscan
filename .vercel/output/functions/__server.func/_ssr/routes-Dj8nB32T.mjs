import { s as __toESM } from "../_runtime.mjs";
import { t as ConnectPanel } from "./connect-panel-CHU58OoK.mjs";
import { a as money, d as useWallet, n as ago, o as short, s as signedPct, t as Shell } from "./shell-CdMYfjJi.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as usePortfolio, r as quantumGauges, t as nftStance } from "./use-portfolio-BdSb68dY.mjs";
import { n as splitWealth, t as TokenIcon } from "./wealth-Cu-tbo_w.mjs";
import { t as Gauge } from "./gauge-D12kQUR6.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { c as fetchTicker } from "./api-BzxNyMsW.mjs";
import { t as useSession } from "./store-BaUgc9zO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-Dj8nB32T.js
var import_jsx_runtime = require_jsx_runtime();
var import_react = /* @__PURE__ */ __toESM(require_react());
function QuantumOverview({ report, phase, error, onRefresh, now, fetchedAt, preview }) {
	if (phase === "loading" && !report) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker scan-dot",
				children: "Reading wallet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 text-xl font-semibold",
				children: "Previous wallet is hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: preview?.ok ? `${preview.discovered} assets found. Prices and security evidence are still loading. Nothing is signed.` : "This address has not returned yet. The last wallet’s balances stay off the screen."
			})
		]
	});
	if ((phase === "error" || report?.ok === false) && !report?.assets.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "This wallet could not be read"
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
	const gauges = quantumGauges(report);
	const wealth = splitWealth(report.assets);
	const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 6e4 - now) / 1e3));
	const actions = report.assets.flatMap((asset) => asset.findings.filter((finding) => finding.severity === "CRITICAL" || finding.severity === "HIGH" || finding.severity === "MEDIUM").map((finding) => ({
		asset,
		finding
	}))).slice(0, 4);
	const holdings = report.assets.filter((asset) => asset.kind !== "nft").slice(0, 5);
	const nfts = report.assets.filter((asset) => asset.kind === "nft");
	const movers = report.assets.filter((asset) => asset.kind !== "nft" && asset.price.change24h != null && asset.valueUsd != null).slice().sort((a, b) => Math.abs(b.price.change24h ?? 0) - Math.abs(a.price.change24h ?? 0)).slice(0, 3);
	const pricedBook = wealth.confirmedUsd + wealth.estimatedUsd || 0;
	const crossShare = pricedBook > 0 ? Math.round(wealth.confirmedUsd / pricedBook * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "Priced tokens"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-mono text-4xl font-semibold tracking-tight text-cyan",
						children: wealth.tokenUsd == null ? "—" : money(wealth.tokenUsd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-1 font-mono text-sm ${!wealth.changeReliable ? "text-muted" : (wealth.change24hPct ?? 0) < 0 ? "text-ember" : "text-good"}`,
						children: wealth.changeReliable ? `24h ${signedPct(wealth.change24hPct)} · ${money(wealth.change24hUsd)}` : "24h withheld"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm leading-relaxed text-muted",
						children: [
							"Cross-checked ",
							money(wealth.confirmedUsd),
							" across ",
							wealth.verifiedCount + wealth.crossCount,
							" assets. Low-confidence estimate ",
							money(wealth.estimatedUsd),
							". ",
							crossShare,
							"% of this token figure was checked against a second source."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Unpriced",
								value: String(wealth.unpriced)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "NFT quotes",
								value: wealth.nftCount ? `${wealth.nftCount} excluded` : "None"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Last refresh",
								value: new Date(report.checkedAt).toLocaleTimeString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Next",
								value: next == null ? "—" : `${next}s`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Network",
								value: report.timing.rpcStatus
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Slot",
								value: report.slot == null ? "—" : String(report.slot)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Score confidence",
								value: `${Math.round(report.portfolioScore.confidence * 100)}%`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Failed sources",
								value: String(report.coverage.failed.length)
							})
						]
					}),
					wealth.nftCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-xs text-amber",
						children: [
							"NFT quotes of ",
							money(wealth.nftQuotedUsd),
							" are not added to this total. A listing or a Jupiter quote is not a completed sale."
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "grid grid-cols-2 gap-3 lg:grid-cols-5",
				children: gauges.map((gauge) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/security",
					className: "card flex flex-col p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: gauge.value,
							label: gauge.label,
							compact: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-center text-xs text-muted",
							children: gauge.category
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-center text-xs text-faint",
							children: [
								"Confidence ",
								Math.round(gauge.confidence * 100),
								"%"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs leading-relaxed text-muted",
							children: gauge.factors[0]
						})
					]
				}, gauge.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Priority actions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/security",
						className: "text-xs text-cyan",
						children: "All evidence"
					})]
				}), actions.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-3",
					children: actions.map(({ asset, finding }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-t border-line pt-3 first:border-0 first:pt-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/asset",
							search: { mint: asset.mint },
							className: "block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: asset.symbol
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: finding.severity === "CRITICAL" ? "text-xs text-ember" : finding.severity === "HIGH" ? "text-xs text-amber" : "text-xs text-muted",
										children: [
											finding.severity,
											" · ",
											Math.round(finding.confidence * 100),
											"%"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-fg",
									children: finding.evidence
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [
										"Why it matters: ",
										finding.category,
										". Source: ",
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
					children: "No critical, high, or medium findings in the analyzed set. Unknown is not the same as safe."
				})]
			}),
			movers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Largest priced moves"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-2",
						children: movers.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: asset.symbol }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-cyan",
								children: signedPct(asset.price.change24h)
							})]
						}, asset.mint))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-faint",
						children: "From the Jupiter quote already on the holding. Not a live tape."
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Largest holdings"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/portfolio",
							className: "text-xs text-cyan",
							children: "Full book"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-3",
						children: holdings.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/asset",
							search: { mint: asset.mint },
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenIcon, {
									src: asset.icon,
									symbol: asset.symbol
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-sm font-medium",
										children: asset.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block truncate font-mono text-xs text-faint",
										children: [
											asset.symbol,
											" · ",
											asset.balanceUi ?? "—"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "shrink-0 text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-mono text-sm text-cyan",
										children: asset.valueUsd == null ? "Unpriced" : money(asset.valueUsd)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-faint",
										children: asset.priceCheck?.level ?? (asset.valueUsd == null ? "UNPRICED" : "LOW CONFIDENCE")
									})]
								})
							]
						}) }, asset.mint))
					}),
					report.remaining.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-xs text-amber",
						children: [
							report.remaining.length,
							" more mints were discovered and not scored. ",
							short(report.remaining[0]?.mint ?? "", 4, 4),
							" is one of them."
						]
					}) : null
				]
			}),
			nfts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "NFT exposure"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/nft",
							search: { q: "" },
							className: "text-xs text-cyan",
							children: "NFT desk"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-2 text-sm",
						children: nfts.slice(0, 4).map((asset) => {
							const stance = nftStance(asset);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/asset",
								search: { mint: asset.mint },
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: asset.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-amber",
									children: stance.label
								})]
							}) }, asset.mint);
						})
					}),
					nfts.length > 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-faint",
						children: [nfts.length - 4, " more collectibles stay on the NFT desk. No sale history was checked."]
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost",
					onClick: onRefresh,
					children: "Refresh"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/portfolio",
					className: "btn btn-primary",
					children: "Open holdings"
				})]
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-line bg-ink/70 px-2 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-faint",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 font-mono text-fg",
			children: value
		})]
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Solana intelligence"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold leading-tight",
				children: "Overview"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-40 text-right text-xs text-faint",
				children: "Polled Jupiter prices. Never marked live."
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "card mt-4 overflow-hidden p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3 overflow-x-auto",
				children: [ticker.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-36 rounded-lg border border-line bg-ink px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-faint",
								children: row.symbol
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: row.status === "OFFLINE" ? "text-xs text-ember" : row.status === "STALE" ? "text-xs text-amber" : "text-xs text-muted",
								children: row.status
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-mono text-lg text-cyan",
							children: row.usd == null ? "—" : money(row.usd)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								signedPct(row.change24h),
								" · ",
								row.observedAt ? ago(row.observedAt) : "no timestamp"
							]
						})
					]
				}, row.mint)), !ticker.rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: ticker.error ?? "Waiting for Jupiter…"
				}) : null]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-faint",
				children: "SOL, WBTC, and WETH on Solana. Status is delayed, stale, or offline. Cached quotes are not a live tape."
			})]
		}),
		address && mode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "min-w-0 text-sm text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs uppercase tracking-wide text-cyan",
					children: mode
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate font-mono",
					children: short(address, 6, 6)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-ghost shrink-0",
				onClick: () => {
					if (manual) setManual(null);
					else disconnect();
				},
				children: "Disconnect"
			})]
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
export { Home as component };
