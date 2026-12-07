export const mysterySections = [
  {
    id: "history",
    title: "A problem from the 1930s",
    paragraphs: [
      "Lothar Collatz studied iterative problems on the integers in the 1930s. The map now called the Collatz function — halve the evens, send an odd n to 3n + 1 — is often dated to 1937. It later picked up other names: the 3n + 1 problem, Ulam’s conjecture, Kakutani’s problem, the Syracuse problem, and the hailstone problem, because the numbers bounce up and down like hail before they fall.",
      "A remark often attributed to Paul Erdős is that mathematics may not yet be ready for such problems. Whether or not the wording is exact, the reputation fits: the statement is short enough to explain in a minute, and a proof is still missing.",
    ],
  },
  {
    id: "difficulty",
    title: "Why the rules are hard to master",
    paragraphs: [
      "Each individual step is arithmetic a child can do. The difficulty is the mixture. Division by 2 shrinks a number. The odd step 3n + 1 usually makes it larger, and then a run of halvings may or may not erase that growth.",
      "The parity of the next term depends on the whole history of multiplications and divisions, not on a simple closed form. Consecutive starts can have totally different lengths. A proof has to control every positive integer at once, including numbers nobody will ever write down.",
    ],
  },
  {
    id: "results",
    title: "What has actually been proved",
    paragraphs: [
      "The conjecture itself is open. That does not mean nothing is known. Jeffrey Lagarias surveyed the problem and described it as extraordinarily difficult, beyond the reach of the methods then available. His annotated bibliographies are still the standard map of the literature.",
      "In 2019 Terence Tao proved a theorem about almost all orbits in the sense of logarithmic density: almost every Collatz orbit eventually becomes smaller than any prescribed function that tends to infinity. It is a deep result about typical behavior. It does not say that every orbit reaches 1, and Tao did not claim that it does.",
    ],
  },
  {
    id: "verification",
    title: "How far computers have looked",
    paragraphs: [
      "Computers can test every start below a bound. David Barina’s 2025 paper in The Journal of Supercomputing reports that every positive integer below 2^71 reaches the cycle through 1. His public project has kept extending that computational frontier.",
      "A bound, however large, is still a finite bound. Verification below 2^71 is a tremendous experiment. It is not a proof about the integer that sits just past the bound, or about the integers no machine will reach.",
    ],
  },
  {
    id: "counterexample",
    title: "What a counterexample would be",
    paragraphs: [
      "A counterexample would be a positive integer whose orbit never reaches 1. There are two ways that could happen. The orbit could fall into a cycle other than 4 → 2 → 1, or it could grow without bound and never cycle at all.",
      "Neither kind of counterexample is known. Not finding one below a large bound is evidence against small counterexamples. It does not show that both kinds are impossible.",
    ],
  },
  {
    id: "evidence",
    title: "Evidence is not a proof",
    paragraphs: [
      "This site computes with exact integers. When a run reaches 1, that orbit really does reach 1. When a modified rule repeats a value, that cycle is real for the rule you typed. When a range scan finishes, its statistics describe that range.",
      "None of those outcomes promotes itself into a theorem. An unfinished run — a step limit, a digit limit, or a cancelled batch — is weaker still. Stopping the program is not a discovery that the sequence diverges.",
    ],
  },
] as const;

export const furtherReading = [
  {
    title: "Terence Tao, Almost all orbits of the Collatz map attain almost bounded values (2019)",
    href: "https://arxiv.org/abs/1909.03562",
  },
  {
    title: "David Barina, Improved verification limit for the convergence of the Collatz conjecture (2025)",
    href: "https://doi.org/10.1007/s11227-025-07337-0",
  },
  {
    title: "Barina’s ongoing convergence-verification project",
    href: "https://pcbarina.fit.vut.cz/",
  },
  {
    title: "OEIS A006577, total stopping times",
    href: "https://oeis.org/A006577",
  },
  {
    title: "MathWorld: Collatz conjecture",
    href: "https://mathworld.wolfram.com/CollatzConjecture.html",
  },
  {
    title: "Encyclopedia article: Collatz conjecture",
    href: "https://en.wikipedia.org/wiki/Collatz_conjecture",
  },
] as const;
