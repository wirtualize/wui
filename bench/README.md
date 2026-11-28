# Benchmarks

The authoritative measurement protocol lives in `QUALITY.md`. This directory
contains the runnable harness and committed results.

## Run

```bash
pnpm build
pnpm --filter @wirtualize/docs exec vite preview --base /wui/ --port 4176
node bench/interaction-bench.mjs http://127.0.0.1:4176/wui bench/results/local.json
```

For the development server (React development build, not a performance sample):

```bash
pnpm dev
node bench/interaction-bench.mjs http://127.0.0.1:5173 bench/results/dev.json
```

Scenarios:

- Continuous 3-second pointer drag over the focused window header with
  1, 5 and 20 windows open.
- Launcher latency from `Control+K` keydown to the result combobox appearing,
  ten trials. This is input-to-first-actionable-render, not entrance animation
  completion.

## Provisional results (software-rendered, not a baseline)

Recorded 2026-11-28 on the executing Linux VM,
production build, Chromium 159.0.8154.6, 1440×900 @ DPR 1,
dark/comfortable, 3-second drags.

| Windows | Rich p95 (ms) | Rich p99 (ms) | Rich dropped | Performance p95 (ms) | Performance p99 (ms) | Performance dropped |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 16.8 | 16.8 | 28% | 16.7 | 16.8 | 23% |
| 5 | 33.3 | 33.4 | 29% | 16.8 | 50.1 | 21% |
| 20 | 50 | 66.64 | 64% | 50 | 149.95 | 58% |

| Profile | Launcher samples | Median (ms) | p95 (ms) |
| --- | ---: | ---: | ---: |
| Rich | 9 | 32.7 | 67.5 |
| Performance | 10 | 33.8 | 50.4 |

Interpretation: the 1-window p95 is at the 16.7 ms frame budget; 5 windows favors
the Performance profile strongly; 20 continuously rendered windows still exceed
the p95 target in software rendering. Dropped-frame proportions include headless
scheduler jitter and are not a hardware-accelerated result. The launcher median
is within the 50 ms target; p95 is at or above it. These results identify the
next optimization targets — window content virtualization and reduced work for
many-window workspaces — rather than constituting a release claim.

`bench/results/*.json` records hardware, browser, method and raw percentiles.
A reference machine has not been selected; hardware-accelerated claims require
following `QUALITY.md` on that machine.

## Targets (from DESIGN.md)

- Sustained 60 FPS and p95 frame interval ≤ 16.7 ms during drag/resize, with
  documented timer tolerance.
- p95 launcher input-to-first-actionable-render < 50 ms.
- Zero unexpected layout shifts during ordinary transitions.
- Track dropped frames and p99 alongside p95.
