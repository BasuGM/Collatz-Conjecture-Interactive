# Collatz — The Infinite Mystery

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Collatz-Conjecture-Interactive/actions/workflows/nextjs.yml/badge.svg?branch=main&event=push)](https://github.com/BasuGM/Collatz-Conjecture-Interactive/actions/workflows/nextjs.yml)

**Two simple rules. Infinite numbers. One unsolved mystery.** Walk Collatz orbits in the browser with exact arithmetic.

![The Collatz home page: a dark title over real orbits, with 27 drawn in red](docs/images/hero.jpg)

- **Exact steps.** Every term is a `BigInt`. Halving and `3n + 1` never round.
- **The legendary 27.** 111 steps and a climb to 9,232. Its neighbors, 26 and 28, fall quickly.
- **A laboratory with a boundary.** A finished run is evidence about the numbers you tried. A limit stops the computation. It does not prove divergence, and a sample does not prove the conjecture.

## Quick start

Use npm and Node.js 22.

```sh
npm ci
npm run dev
```

Open [Collatz locally](http://localhost:3000) and choose **Start Exploring**, or go straight to [the orbit of 27](http://localhost:3000/studio?n=27). Playback runs at 0.5×, 1×, 2×, 4×, and 8×. Share keeps the start, the scale, and the speed in the URL.

## Screens

![Studio at the end of the orbit of 27: 111 steps and a peak of 9,232](docs/images/studio.jpg)

The studio, stopped on the last step of 27. The linear chart is the whole finished orbit. Red segments are the odd rule, `3n + 1`. Pale segments are the halvings. The rail is the exact tally: 111 steps, a maximum of 9,232, 41 odd transformations, and 70 even ones. The current value is 1.

![Log-scale race of 26 in red, 27 in blue, and 28 in amber](docs/images/compare.jpg)

26, 27, and 28 on a logarithmic scale. The red and amber orbits are the short neighbors. The blue orbit is 27, still climbing after the other two have already reached 1. One step in the race is one real transformation.

![Reverse tree grown eight steps from 1, with odd branches in red](docs/images/tree.jpg)

The tree, eight steps backward from 1. The pale spine is repeated doubling: 1, 2, 4, 8, 16, and on. The red nodes are odd inverses, including 5 above 16, then 3 and 21. The loop from 1 back to 4 is left out.

![Learn, episode 4, with the cycle 4 to 2 to 1](docs/images/learn.jpg)

Seven short episodes. This one is the cycle itself. 4 halves to 2, 2 halves to 1, and the odd rule sends 1 back to 4. Reaching that loop for one start is a finished journey. It is a fact about that start.

![Gallery shelves, opening with the shortest journeys](docs/images/gallery.jpg)

The gallery is a set of precomputed cards. The first shelf is the shortest descents among the first few hundred integers. Later shelves hold long climbs, record stopping times, high peaks, powers of two, and patterns. Every statistic comes from the same runner as the studio.

![Laboratory census of 1 through 48: scatter, histogram, and heatmap](docs/images/lab.jpg)

The laboratory, after a worker scan of 1 through 48. The scatter is stopping time against the start. The bars show how those times bunch together. The heatmap is the same block, brighter where the finished journey was longer. The picture describes that block alone.

## One step

Pick a positive integer. If it is even, halve it. If it is odd, send it to `3n + 1`. Repeat. The conjecture says every positive integer eventually reaches 1, and then the familiar loop `4 → 2 → 1`.

```mermaid
flowchart TD
    accTitle: One Collatz step
    accDescr: An even positive integer is halved. An odd one becomes 3n + 1. Reaching 1 ends the journey in the 4, 2, 1 cycle. A step limit or a size limit stops the program without claiming the orbit diverges.
    start["Positive integer n"] --> parity{"Even or odd?"}
    parity -->|Even| half["n / 2"]
    parity -->|Odd| linear["3n + 1"]
    half --> again["Read the new number"]
    linear --> again
    again --> one{"Reached 1?"}
    one -->|Yes| cycle["4 → 2 → 1"]
    one -->|No| parity
    again --> limit["Step limit or bit limit"]
```

Start at 6: `6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1`. Eight steps, and the highest term is 16. Start at 27 and the same two rules climb through 9,232 before they come home, 111 steps later. Nothing in the decimal writing of 26, 27, and 28 advertises that difference. [Race those three](http://localhost:3000/compare?n=26,27,28).

<details>
<summary>Stopping times, cycles, and when a run stops</summary>

- **Total stopping time.** The number of steps from the start until the value is 1. For 27 it is 111.
- **Stopping time.** The number of steps until the value first falls below the start. A short drop and a long journey are different facts.
- **Peak.** The largest term seen. For 27 it is 9,232.
- **Cycles.** The runner remembers values it has already visited. Landing on one again records the cycle start and length. Under the classic rule, reaching 1 is reported as `reached-1`, and the `4 → 2 → 1` loop is the end of that journey.
- **Limits.** The default budget is 100,000 steps and 16,384 bits. Crossing either budget records `step-limit` or `value-limit`. The orbit was not shown to diverge. The program stopped.
- **Other rules.** The simulator keeps the even step and replaces the odd step with `an + b`, where `a` is a positive odd integer. `5n + 1` and `7n + 1` are experiments. A cycle in a toy rule is an observation about that rule.

[Sequence runner](lib/collatz/sequence.ts) · [Limits](lib/collatz/limits.ts) · [Share links](lib/collatz/share.ts)

</details>

## Places

| Route | What you can do |
| --- | --- |
| [`/learn`](http://localhost:3000/learn) | Seven short episodes, from parity to the difference between a census and a proof. |
| [`/studio`](http://localhost:3000/studio?n=27) | Walk one orbit, switch linear and log scales, export the steps, and copy a share link. |
| [`/legendary-27`](http://localhost:3000/legendary-27) | The case study: 111 steps and a peak of 9,232. |
| [`/compare`](http://localhost:3000/compare?n=26,27,28) | Race up to six starts. One step in the race is one real transformation. |
| [`/tree`](http://localhost:3000/tree?depth=4) | Grow the tree backward from 1 and highlight the path of a chosen integer. |
| [`/lab`](http://localhost:3000/lab?from=1&to=256) | Census a finite block in a worker: scatter, distribution, and heatmap. |
| [`/simulator`](http://localhost:3000/simulator?n=27&a=5&b=1) | Change the odd step and overlay the classic `3n + 1` orbit. |
| [`/gallery`](http://localhost:3000/gallery) | Precomputed shelves: short journeys, long ones, surprises, records, peaks, powers of two, and patterns. |
| [`/challenges`](http://localhost:3000/challenges) | Predict a step. Correct guesses stay in this browser. |
| [`/mystery`](http://localhost:3000/mystery) | The open problem: its history, what has been proved, how far machines have checked, and what a counterexample would be. |

A power of two only divides by two. [1,024](http://localhost:3000/gallery/powers-1024) is a straight fall. The mystery lives in the integers that are not so tidy.

## Looking backward

Every integer that reaches a value `n` arrived by one of two doors. Doubling is always a parent: `2n` halves to `n`. An odd parent exists when `(n − 1)` is divisible by 3 and the result is a positive odd integer that the rule `3n + 1` sends here. The tree draws those edges and leaves out the cycle’s back-edge from 1 to 4.

```mermaid
flowchart BT
    accTitle: Parents of a Collatz value
    accDescr: Every value has a doubled parent. Some values also have an odd parent, the integer that 3n + 1 sends here. The loop from 1 back to 4 is omitted.
    parentEven["2n"] --> node["n"]
    parentOdd["Odd inverse, when it is an integer"] --> node
```

Depth is capped at 8, and a drawing stops around 400 nodes. [Open the tree](http://localhost:3000/tree). [Predecessor rules](lib/collatz/reverse.ts)

## Shareable views

Links carry the experiment, so a URL is the setup.

- Studio: `n`, `scale` (`linear` or `log`), `speed` (`0.5`, `1`, `2`, `4`, `8`)
- Compare: `n` as a comma-separated list, plus `scale`
- Tree: `n` for the highlighted path, `depth` from 1 to 8
- Lab: `from` and `to`
- Simulator: `n`, odd multiplier `a`, addend `b`, and `scale`

Invalid pieces fall back to a safe default. A start has to be a positive integer. The studio opens on 27 when `n` is missing.

## Interface

The home page is a full-viewport title over a canvas of real orbits — 6, 7, 9, 12, 19, 27, and 97 — then shelves of episodes that become a grid from 1024px up. The wordmark is a small red trajectory. Studio charts are D3. The reverse tree is a React Flow graph. Range charts are Recharts. Geist and Geist Mono carry the type.

Appearance follows the system, or you can force a reduced-motion preference. That preference and challenge progress stay in local storage on this browser.

## Developer notes

<details>
<summary>Commands</summary>

- `npm run dev` starts the development server. `npm run build` and `npm start` build and serve the production app.
- `npm run typecheck` runs `tsc --noEmit`. `npm run lint` runs ESLint.
- `npm test` runs the Vitest suite, including the anchors for 27 and cycle detection.
- `npm run test:e2e` runs Playwright against Chromium. The config starts the app on port 3100.
- `npm run precompute` rebuilds `content/gallery.json` from the same integer runner the studio uses.

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

</details>

<details>
<summary>Architecture</summary>

- **Routes.** `app/` is the App Router. Interactive islands read share links with `useSearchParams`, so the pages can be prerendered.
- **Arithmetic.** `lib/collatz/sequence.ts` is the exact runner. `lib/collatz/range.ts` scans a block. `lib/collatz/reverse.ts` builds parents. Long scans and oversized single orbits go to `lib/workers/collatz.worker.ts`.
- **State.** Zustand stores the appearance preference, recent studio history, and challenge progress in this browser.
- **Gallery.** Entries are computed ahead of time. `generateStaticParams` emits one page per slug.
- **Playback.** Speeds of 1× and above jump several steps on a steady beat, so 4× and 8× stay smooth on long orbits. The trajectory chart keeps its axis domain fixed for the whole series.

</details>

<details>
<summary>GitHub Actions and Pages</summary>

[Next.js CI](https://github.com/BasuGM/Collatz-Conjecture-Interactive/actions/workflows/nextjs.yml) runs typecheck, lint, unit tests, a production build, and Chromium tests on pushes and pull requests to `main`.

The [Pages workflow](https://github.com/BasuGM/Collatz-Conjecture-Interactive/actions/workflows/pages.yml) exports the site under the repository base path and deploys it through the `github-pages` environment. Set the Pages source to **GitHub Actions** before the first deployment. The published address is `https://basugm.github.io/Collatz-Conjecture-Interactive/`.

```sh
COLLATZ_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Collatz-Conjecture-Interactive npm run build
```

The static files land in `out/`. A normal `npm run build` leaves Cache Components on and does not export.

</details>
