export type Chapter = {
  id: string;
  episode: number;
  title: string;
  summary: string;
  paragraphs: string[];
};

export const chapters: Chapter[] = [
  {
    id: "parity",
    episode: 1,
    title: "Odd and even",
    summary: "Every positive integer is one or the other, and that single fact chooses the next move.",
    paragraphs: [
      "Pick any positive integer. If it divides by 2 with nothing left over, it is even. Otherwise it is odd.",
      "The Collatz conjecture does not ask you to learn a new kind of number. It asks what happens when this ordinary split is repeated.",
    ],
  },
  {
    id: "rules",
    episode: 2,
    title: "Two rules",
    summary: "Even numbers are halved. Odd numbers take the step 3n + 1.",
    paragraphs: [
      "There is no third case. An even number n becomes n / 2. An odd number n becomes 3n + 1, which is always even, so the next step will divide by 2.",
      "The conjecture says that if you keep going, every positive integer eventually reaches 1.",
    ],
  },
  {
    id: "sequence",
    episode: 3,
    title: "Building a sequence",
    summary: "Apply one rule, then read the new number and apply the rule again.",
    paragraphs: [
      "Start at 6. It is even, so halve it to 3. Then 3 is odd: 3 × 3 + 1 = 10. The list that follows is the orbit of 6.",
      "The total stopping time is the number of steps until 1. It is a property of that one start, computed exactly, not estimated.",
    ],
  },
  {
    id: "cycle",
    episode: 4,
    title: "The 4 → 2 → 1 cycle",
    summary: "Once the sequence reaches 1, the classic rules loop.",
    paragraphs: [
      "1 is odd, so the rule would send it to 4. Then 4 halves to 2, and 2 halves to 1. The same three numbers repeat forever.",
      "Reaching this loop is what “reaching 1” means. Finding the loop for one start does not show that every start finds it.",
    ],
  },
  {
    id: "unpredictable",
    episode: 5,
    title: "Unpredictable neighbors",
    summary: "Consecutive integers can live completely different lives.",
    paragraphs: [
      "26 falls quickly. 27 climbs to 9,232 and takes 111 steps. 28 is short again. Nothing in the decimal writing of these neighbors advertises that difference.",
      "Small changes in the start do not produce small changes in the orbit. That sensitivity is part of why a simple pattern has been so hard to prove.",
    ],
  },
  {
    id: "unproven",
    episode: 6,
    title: "Why it is still open",
    summary: "The rules are simple. A proof has to cover every positive integer, not a sample.",
    paragraphs: [
      "A proof would have to show that no other cycle exists and that no orbit grows forever. Checking more numbers can rule out small counterexamples. It cannot finish an infinite list.",
      "There are serious partial theorems, including results about almost every orbit. “Almost every” is not “every.” The conjecture remains unproved.",
    ],
  },
  {
    id: "evidence",
    episode: 7,
    title: "Evidence is not proof",
    summary: "A finished census of 1 through N is a fact about that range and only that range.",
    paragraphs: [
      "If every start you test reaches 1, you have learned something real about those starts. The computation can be exact. The logical jump to all integers is the part no computer has made.",
      "An unfinished run is even weaker. Hitting a step limit or a digit limit means the program stopped. It does not mean the orbit diverges.",
    ],
  },
];
