import { writeFileSync } from "node:fs";
import { formatInteger } from "../lib/collatz/format";
import { iterate } from "../lib/collatz/sequence";

type Entry = {
  slug: string;
  n: string;
  title: string;
  blurb: string;
  totalStoppingTime: number | null;
  peak: string;
  status: string;
};

type Category = {
  id: string;
  title: string;
  description: string;
  entries: Entry[];
};

function isPowerOfTwo(value: bigint): boolean {
  return value > 0n && (value & (value - 1n)) === 0n;
}

function makeEntry(category: string, n: bigint, title: string, blurb: string): Entry {
  const result = iterate(n);
  return {
    slug: `${category}-${n.toString()}`,
    n: n.toString(),
    title,
    blurb,
    totalStoppingTime: result.totalStoppingTime,
    peak: result.peak,
    status: result.status,
  };
}

function scan(limit: number) {
  const rows = [];
  for (let n = 1n; n <= BigInt(limit); n += 1n) {
    const result = iterate(n);
    rows.push({
      n,
      steps: result.totalStoppingTime ?? -1,
      peak: BigInt(result.peak),
      status: result.status,
    });
  }
  return rows;
}

const throughTenThousand = scan(10_000);
const finished = throughTenThousand.filter((row) => row.status === "reached-1");

const shortest = [...finished]
  .sort((a, b) => a.steps - b.steps || Number(a.n - b.n))
  .slice(0, 8)
  .map((row) =>
    makeEntry(
      "shortest",
      row.n,
      formatInteger(row.n.toString()),
      `${formatInteger(row.n.toString())} reaches 1 in ${row.steps} step${row.steps === 1 ? "" : "s"}. Short orbits are real, and they do not explain the long ones.`,
    ),
  );

const longest = [...finished]
  .sort((a, b) => b.steps - a.steps || Number(a.n - b.n))
  .slice(0, 8)
  .map((row) =>
    makeEntry(
      "longest",
      row.n,
      `${formatInteger(row.n.toString())} takes ${row.steps}`,
      `Inside 1 through 10,000, this start takes ${row.steps} steps and peaks at ${formatInteger(row.peak.toString())}. The ranking is only a ranking of that range.`,
    ),
  );

const unexpectedPool = finished
  .filter((row) => row.steps > 30 && !isPowerOfTwo(row.n) && row.n <= 3000n)
  .map((row) => ({ ...row, ratio: Number(row.peak) / Number(row.n) }))
  .sort((a, b) => b.ratio - a.ratio);

if (!unexpectedPool.some((row) => row.n === 27n)) {
  const twentySeven = finished.find((row) => row.n === 27n);
  if (twentySeven) {
    unexpectedPool.unshift({ ...twentySeven, ratio: Number(twentySeven.peak) / 27 });
  }
}

const unexpectedRanked = unexpectedPool.slice(0, 8);
if (!unexpectedRanked.some((row) => row.n === 27n)) {
  const famous = unexpectedPool.find((row) => row.n === 27n);
  if (famous) unexpectedRanked.unshift(famous);
}
const unexpected = unexpectedRanked.slice(0, 8).map((row) =>
  makeEntry(
    "unexpected",
    row.n,
    formatInteger(row.n.toString()),
    `${formatInteger(row.n.toString())} climbs to ${formatInteger(row.peak.toString())} before it falls. The height is about ${Math.round(row.ratio)} times the start, which the first few steps do not advertise.`,
  ),
);

let bestSteps = -1;
const recordSetters: bigint[] = [];
for (const row of finished) {
  if (row.n > 20_000n) break;
  if (row.steps > bestSteps) {
    bestSteps = row.steps;
    recordSetters.push(row.n);
  }
}
const records = recordSetters.slice(-8).map((n) => {
  const result = iterate(n);
  return makeEntry(
    "records",
    n,
    `Record at ${formatInteger(n.toString())}`,
    `Counting upward, ${formatInteger(n.toString())} is the first start whose ${result.totalStoppingTime}-step journey is longer than every smaller positive integer. Later starts can break the record again.`,
  );
});

const peaks = [...finished]
  .sort((a, b) => (a.peak > b.peak ? -1 : a.peak < b.peak ? 1 : 0))
  .slice(0, 8)
  .map((row) =>
    makeEntry(
      "peaks",
      row.n,
      `Peak ${formatInteger(row.peak.toString())}`,
      `${formatInteger(row.n.toString())} reaches ${formatInteger(row.peak.toString())}, the high point of its orbit, on the way to 1. A high peak inside this range is not a claim about all integers.`,
    ),
  );

const powers = [1, 2, 4, 6, 8, 10, 12, 16, 20].map((exponent) => {
  const n = 2n ** BigInt(exponent);
  return makeEntry(
    "powers",
    n,
    `2^${exponent}`,
    `${formatInteger(n.toString())} is 2^${exponent}. Every step divides by 2, so it reaches 1 in exactly ${exponent} steps and never climbs.`,
  );
});

const patternStarts = [3n, 6n, 12n, 24n, 48n, 5n, 10n, 20n, 7n, 14n];
const patterns = patternStarts.map((n) => {
  const result = iterate(n);
  let blurb = `${formatInteger(n.toString())} reaches 1 in ${result.totalStoppingTime} steps and peaks at ${formatInteger(result.peak)}.`;
  if (n % 2n === 0n) {
    const half = iterate(n / 2n);
    if (half.totalStoppingTime != null && result.totalStoppingTime === half.totalStoppingTime + 1) {
      blurb = `${formatInteger(n.toString())} is even, so the first step is ${formatInteger((n / 2n).toString())}. The rest of the orbit is that smaller journey, and the total stopping time is exactly one step longer.`;
    }
  } else if (result.steps[1] && isPowerOfTwo(BigInt(result.steps[1].value))) {
    blurb = `${formatInteger(n.toString())} is odd, so the next term is ${formatInteger(result.steps[1].value)}, a power of two. After that single climb, the sequence only divides by 2.`;
  }
  return makeEntry("patterns", n, formatInteger(n.toString()), blurb);
});

const categories: Category[] = [
  {
    id: "shortest",
    title: "Shortest journeys",
    description: "The quickest descents to 1 among the first few hundred integers.",
    entries: shortest,
  },
  {
    id: "longest",
    title: "Longest in the tested range",
    description: "The longest total stopping times found from 1 through 10,000. This is a census of that interval.",
    entries: longest,
  },
  {
    id: "unexpected",
    title: "Unexpected trajectories",
    description: "Starts whose peak is enormous compared with the number you typed.",
    entries: unexpected,
  },
  {
    id: "records",
    title: "Record-breaking stopping times",
    description: "Starts that set a new length record against every smaller positive integer.",
    entries: records,
  },
  {
    id: "peaks",
    title: "Extraordinary peaks",
    description: "The highest values reached before 1, inside 1 through 10,000.",
    entries: peaks,
  },
  {
    id: "powers",
    title: "Powers of two",
    description: "The calm orbits: nothing but division by two.",
    entries: powers,
  },
  {
    id: "patterns",
    title: "Mathematical patterns",
    description: "Doubling a start adds one even step. A few odd starts fall straight into a power of two.",
    entries: patterns,
  },
];

writeFileSync(new URL("../content/gallery.json", import.meta.url), `${JSON.stringify({ categories }, null, 2)}\n`);
console.log(`Wrote ${categories.reduce((sum, category) => sum + category.entries.length, 0)} gallery entries.`);
